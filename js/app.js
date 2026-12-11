/* =====================================================================
   Epilepsia — moteur de simulation
   ===================================================================== */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const S = {
  active: new Map(),      // "L:hippocampus" -> { order, at }
  view: "L",              // hémisphère affiché
  dominance: "L",
  mode: "idle",           // idle | focal | gen | gtc | post
  genType: null,
  phase: null,            // pour gtc : tonic | clonic
  phaseTimer: null,
  propTimer: null,
  propStep: 0,
  fromFocal: false,
  only: null, extra: [],  // filtres de scénario
  toggles: new Map(),     // clé symptôme -> bool (choix utilisateur)
  post: [],               // signes post-critiques calculés
  t0: 0,
  log: [],
  order: 0
};

const HEMI_LABEL = { L: "gauche", R: "droit", M: "" };
const SIDE_F = { L: "gauche", R: "droite" };
const SIDE_M = { L: "gauche", R: "droit" };
const contra = (h) => (h === "L" ? "R" : h === "R" ? "L" : null);

const key = (zone, hemi) => (ZONES[zone].midline ? "M:" + zone : hemi + ":" + zone);
const parseKey = (k) => { const [hemi, zone] = k.split(":"); return { hemi, zone }; };
const zoneLabel = (k) => { const { hemi, zone } = parseKey(k); return ZONES[zone].short + (hemi === "M" ? "" : " " + (hemi === "L" ? "G" : "D")); };
const zoneLabelLong = (k) => { const { hemi, zone } = parseKey(k); return ZONES[zone].name.replace(" (en profondeur)", "") + (hemi === "M" ? "" : " " + HEMI_LABEL[hemi]); };

function fill(text, hemi) {
  const c = contra(hemi), i = hemi === "M" ? null : hemi;
  return text
    .replace(/\{Cm\}/g, c ? SIDE_M[c] : "opposé")
    .replace(/\{C\}/g, c ? SIDE_F[c] : "opposée")
    .replace(/\{I\}/g, i ? SIDE_F[i] : "");
}
const elapsed = () => Math.round((performance.now() - S.t0) / 100) / 10;

/* ---------------------------------------------------------------- symptômes */
function sideOk(sym, hemi) {
  if (sym.side === "any") return true;
  if (hemi === "M") return false;
  return sym.side === "dom" ? hemi === S.dominance : hemi !== S.dominance;
}

function focalSymptoms() {
  const out = [];
  const keys = [...S.active.keys()].sort((a, b) => S.active.get(a).order - S.active.get(b).order);
  for (const k of keys) {
    const { hemi, zone } = parseKey(k);
    for (const sym of SYMPTOMS) {
      if (sym.zone !== zone || !sideOk(sym, hemi)) continue;
      const sk = sym.id + "@" + hemi;
      let def = sym.freq === "typique";
      if (S.only && S.active.get(k).order === 0) def = S.only.includes(sym.id);
      if (S.extra.includes(sym.id)) def = true;
      const on = S.toggles.has(sk) ? S.toggles.get(sk) : def;
      out.push({ sym, hemi, zoneKey: k, sk, on });
    }
  }
  return out;
}

function currentSymptoms() {
  if (S.mode === "focal") return focalSymptoms();
  if (S.mode === "gen" || S.mode === "gtc") {
    const g = GENERALIZED[S.mode === "gtc" ? "gtc" : S.genType];
    return g.symptoms.map((sym) => ({ sym: { ...sym, freq: "typique" }, hemi: "M", on: true, fixed: true, tag: "Les deux hémisphères" }));
  }
  if (S.mode === "post") return S.post.map((p) => ({ sym: { ...p, kind: "obj", freq: "typique" }, hemi: p.hemi, on: true, fixed: true, tag: "Post-critique" }));
  return [];
}

/* Fusionne les animations des symptômes affichés (priorité la plus haute gagne). */
function resolveAnim(list) {
  const ch = {}, pr = {};
  const bubbles = [], says = [], fx = new Set();
  const set = (c, v, p) => { if (v && (pr[c] === undefined || p > pr[c])) { ch[c] = v; pr[c] = p; } };
  for (const it of list) {
    if (!it.on) continue;
    const a = it.sym.anim || {}, p = it.sym.prio || 1, h = it.hemi;
    const C = contra(h) || "R", I = h === "M" ? "L" : h;
    const sideV = (v) => (typeof v === "string" ? v.replace(/C$/, C).replace(/I$/, I) : v);
    set("body", a.body, p); set("legs", a.legs, p); set("mouth", a.mouth, p);
    set("eyes", sideV(a.eyes), p); set("head", sideV(a.head), p); set("skin", a.skin, p);
    if (a.arms) { set("armR", a.arms, p); set("armL", a.arms, p); }
    if (a.armC) set("arm" + C, a.armC, p);
    if (a.armI) set("arm" + I, a.armI, p + 0.1);
    if (a.legC) set("leg" + C, a.legC, p);
    if (a.face) set("face", "twitch", p);
    if (a.drool) fx.add("drool");
    if (a.tears) fx.add("tears");
    if (a.fx) fx.add(a.fx === "sound" || a.fx === "music" ? a.fx + C : a.fx);
    if (a.fxC) fx.add("tingle" + C);
    if (a.bubble) bubbles.push({ icon: it.sym.icon, text: fill(a.bubble, h), p });
    if (a.says) says.push({ text: a.says, p });
  }
  bubbles.sort((x, y) => y.p - x.p);
  says.sort((x, y) => y.p - x.p);
  return { ch, bubbles, says, fx };
}

function awareness(list) {
  if (S.mode === "gtc") return "lost";
  if (S.mode === "gen") return S.genType === "absence" ? "lost" : "preserved";
  if (S.mode === "post") return S.post.some((p) => p.id === "post_sleep" || p.id === "post_conf") ? "impaired" : "preserved";
  if (S.mode !== "focal") return "preserved";
  const hemis = new Set([...S.active.keys()].map((k) => parseKey(k).hemi).filter((h) => h !== "M"));
  if (hemis.size === 2 || S.active.size >= 7) return "impaired";
  if (list.some((it) => it.on && it.sym.aware === "impaired")) return "impaired";
  return "preserved";
}

/* ---------------------------------------------------------------- actions */
function clearTimers() {
  clearInterval(S.propTimer); S.propTimer = null;
  clearTimeout(S.phaseTimer); S.phaseTimer = null;
}

function reset(keepLog) {
  clearTimers();
  S.active.clear(); S.mode = "idle"; S.genType = null; S.phase = null;
  S.only = null; S.extra = []; S.toggles.clear(); S.post = []; S.fromFocal = false;
  S.propStep = 0; S.order = 0;
  if (!keepLog) S.log = [];
  render();
}

function addLog(text, cls = "") { S.log.push({ t: elapsed(), text, cls }); }

function activate(k, why) {
  if (S.active.has(k)) return false;
  if (S.mode !== "focal") { S.t0 = performance.now(); S.log = []; }
  S.mode = "focal";
  S.active.set(k, { order: S.order++, at: performance.now() });
  const { hemi, zone } = parseKey(k);
  const first = SYMPTOMS.find((s) => s.zone === zone && s.freq === "typique" && sideOk(s, hemi));
  addLog(`${why || "Décharge"} · <b>${zoneLabelLong(k)}</b>${first ? " → " + fill(first.name, hemi) : ""}`, why ? "spread" : "");
  return true;
}

function toggleZone(zone) {
  if (S.mode === "gen" || S.mode === "gtc" || S.mode === "post") reset();
  const k = key(zone, S.view);
  if (S.active.has(k)) {
    S.active.delete(k);
    if (!S.active.size) return reset();
  } else activate(k);
  render();
}

function runPreset(p) {
  reset();
  S.only = p.only || null; S.extra = p.extra || [];
  S.t0 = performance.now();
  for (const f of p.foci) activate(f);
  const h = parseKey(p.foci[0]).hemi;
  if (h !== "M") S.view = h;
  addLog("ℹ️ " + p.blurb, "info");
  render();
}

function runGeneralized(type) {
  reset();
  S.t0 = performance.now();
  if (type === "gtc") return startGTC(false);
  S.mode = "gen"; S.genType = type;
  const g = GENERALIZED[type];
  addLog(`Décharge d'emblée <b>bilatérale</b> : ${g.name}. ${g.who}`);
  S.phaseTimer = setTimeout(() => { addLog("Fin de la crise : reprise immédiate.", "info"); S.mode = "idle"; render(); }, g.duration * 1000);
  render();
}

function startGTC(fromFocal) {
  clearTimers();
  S.fromFocal = fromFocal; S.mode = "gtc"; S.phase = "tonic";
  addLog(fromFocal ? "⚠️ La décharge envahit les deux hémisphères : <b>généralisation</b>. Phase tonique." : "Décharge bilatérale d'emblée : <b>phase tonique</b> — cri, chute, raidissement.", "alert");
  render();
  S.phaseTimer = setTimeout(() => {
    S.phase = "clonic"; addLog("<b>Phase clonique</b> : secousses rythmiques des 4 membres.", "alert"); render();
    S.phaseTimer = setTimeout(() => endSeizure(true), 7000);
  }, 4000);
}

function propagateStep() {
  S.propStep++;
  const keys = [...S.active.keys()].sort((a, b) => S.active.get(a).order - S.active.get(b).order);
  const added = [];
  for (const k of keys) {
    const { hemi, zone } = parseKey(k);
    for (const n of NEIGHBORS[zone]) {
      const h = ZONES[n].midline ? "M" : hemi === "M" ? (keys.find((x) => !x.startsWith("M")) || "L:x")[0] : hemi;
      const nk = key(n, h);
      if (!S.active.has(nk) && !added.includes(nk)) { added.push(nk); break; }
    }
    if (added.length >= 2) break;
  }
  added.forEach((k) => activate(k, "Propagation"));

  // passage à l'autre hémisphère par les commissures (corps calleux)
  const hemis = new Set([...S.active.keys()].map((k) => parseKey(k).hemi));
  if (S.propStep >= 3 && !(hemis.has("L") && hemis.has("R"))) {
    const src = keys.find((k) => !k.startsWith("M"));
    if (src) { const { hemi, zone } = parseKey(src); activate(key(zone, contra(hemi)), "Via le corps calleux"); }
    else { activate("L:amygdala", "Propagation"); }
  }
  const count = (h) => [...S.active.keys()].filter((k) => k.startsWith(h)).length;
  const bothMotor = S.active.has("L:motor") && S.active.has("R:motor");
  if (bothMotor || (count("L") >= 3 && count("R") >= 3) || S.active.size >= 14 || S.propStep >= 8) startGTC(true);
  else render();
}

function togglePropagation() {
  if (S.mode !== "focal") { if (S.mode === "idle") runPreset(PRESETS[0]); else return; }
  if (S.propTimer) { clearInterval(S.propTimer); S.propTimer = null; addLog("Propagation en pause.", "info"); }
  else { addLog("La décharge commence à recruter les zones voisines…", "info"); S.propTimer = setInterval(propagateStep, 2600); }
  render();
}

function endSeizure(afterGTC) {
  if (S.mode === "idle" || S.mode === "post") return;
  if (S.mode === "gen") { reset(); return; }
  clearTimers();
  const zones = [...S.active.keys()].map(parseKey);
  const post = [];
  for (const p of POSTICTAL) {
    if (p.when === "gtc") { if (afterGTC) post.push({ ...p, hemi: "M" }); continue; }
    const zs = [].concat(p.zone);
    const hit = zones.find(({ hemi, zone }) => zs.includes(zone) && (!p.side || (p.side === "dom" && hemi === S.dominance)));
    if (hit) post.push({ ...p, hemi: hit.hemi, desc: fill(p.desc, hit.hemi) });
  }
  if (!post.length) post.push({ id: "post_none", icon: "🙂", name: "Retour rapide à la normale", desc: "Après une petite crise focale, la récupération est souvent immédiate.", anim: {}, prio: 1, refs: ["glossary2022"], hemi: "M" });
  S.post = post; S.mode = "post";
  addLog("<b>Phase post-critique</b> : " + post.map((p) => p.name.toLowerCase()).join(", ") + ".", "post");
  render();
  S.phaseTimer = setTimeout(() => { addLog("Récupération.", "info"); const log = S.log; reset(true); S.log = log; render(); }, 9000);
}

/* ---------------------------------------------------------------- rendu */
let latItems = [], medItems = [];

function drawBrains() {
  latItems = drawBrain($("#brainLat"), "lat", S.view);
  medItems = drawBrain($("#brainMed"), "med", S.view);
  for (const n of [...latItems, ...medItems]) {
    n.addEventListener("click", () => toggleZone(n.dataset.zone));
    // souris : infobulle au survol · tactile : panneau en bas d'écran au toucher
    n.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { showZoneInfo(n.dataset.zone); $("#zoneInfo").classList.remove("sheet"); $("#zoneInfo").classList.add("on"); } });
    n.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") moveZoneInfo(e); });
    n.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") $("#zoneInfo").classList.remove("on"); });
    n.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") { showZoneInfo(n.dataset.zone); $("#zoneInfo").classList.add("on", "sheet"); } });
  }
  const arrow = S.view === "L" ? "← avant" : "avant →";
  $("#frontLat").textContent = arrow; $("#frontMed").textContent = arrow;
}

function moveZoneInfo(e) {
  const box = $("#zoneInfo"), w = box.offsetWidth, h = box.offsetHeight;
  let x = e.clientX + 18, y = e.clientY + 18;
  if (x + w > innerWidth - 10) x = e.clientX - w - 18;
  if (y + h > innerHeight - 10) y = Math.max(10, e.clientY - h - 18);
  box.style.left = x + "px"; box.style.top = y + "px";
}

function showZoneInfo(zone) {
  const z = ZONES[zone];
  const syms = SYMPTOMS.filter((s) => s.zone === zone && sideOk(s, z.midline ? "M" : S.view));
  $("#zoneInfo").innerHTML = `
    <button class="zi-close" aria-label="Fermer">✕</button>
    <div class="zi-title"><span class="swatch lobe-${z.lobe}"></span>${z.name}${z.midline ? "" : ` <em>· ${S.view === "L" ? "gauche" : "droit"}${S.view === S.dominance ? " (dominant)" : ""}</em>`}</div>
    <div class="zi-row"><b>Normalement</b> ${z.fn}</div>
    <div class="zi-row"><b>En crise</b> ${z.crisis}</div>
    <div class="zi-syms">${syms.map((s) => `<span class="pill ${s.freq}">${s.icon} ${fill(s.name, z.midline ? "M" : S.view)}</span>`).join("")}</div>
    ${z.fact ? `<div class="zi-fact">💡 ${z.fact}</div>` : ""}`;
}

function renderBrain() {
  const all = S.mode === "gtc" || (S.mode === "gen");
  const post = S.mode === "post";
  for (const n of [...latItems, ...medItems]) {
    const k = key(n.dataset.zone, S.view);
    const on = S.active.has(k);
    n.classList.toggle("active", on && !post);
    n.classList.toggle("onset", on && S.active.get(k).order === 0 && S.mode === "focal");
    n.classList.toggle("fresh", on && performance.now() - S.active.get(k).at < 1500);
    n.classList.toggle("gen", all);
    n.classList.toggle("absence", S.mode === "gen" && S.genType === "absence");
    n.classList.toggle("exhausted", post && S.lastActive && S.lastActive.has(k));
  }
  for (const svg of [$("#brainLat"), $("#brainMed")]) svg.classList.toggle("seizing", S.mode !== "idle" && S.mode !== "post");
  const count = (h) => [...S.active.keys()].filter((k) => k.startsWith(h + ":") || (k.startsWith("M:"))).length;
  for (const h of ["L", "R"]) {
    const c = all ? "∞" : count(h);
    $("#badge" + h).textContent = c ? c : "";
    $(`.tab[data-hemi="${h}"]`).classList.toggle("on", S.view === h);
  }
}

const ARM_STATES = ["clonic", "tonic", "fencingExt", "fencingFlex", "dystonic", "fumble", "throat", "nose", "clap", "limp", "gtcTonic", "gtcClonic"];
function setState(elm, prefix, value) {
  elm.className.baseVal = elm.className.baseVal.split(" ").filter((c) => !c.startsWith(prefix)).join(" ");
  if (value) elm.classList.add(prefix + value);
}

function renderHuman(list) {
  let { ch, bubbles, says, fx } = resolveAnim(list);
  const svg = $("#human");

  if (S.mode === "gen") {
    const g = GENERALIZED[S.genType];
    ch = { ...g.anim };
    if (S.genType === "myoclonic") { ch.armR = ch.armL = "myo"; }
    bubbles = S.genType === "myoclonic" ? [{ icon: "💥", text: "Encore ces secousses…" }] : [];
    says = [];
  }
  if (S.mode === "gtc") {
    const tonic = S.phase === "tonic";
    ch = { body: tonic ? "gtcTonic" : "gtcClonic", armR: tonic ? "gtcTonic" : "gtcClonic", armL: tonic ? "gtcTonic" : "gtcClonic",
           legs: tonic ? "tonic" : "clonic", eyes: "rolled", mouth: tonic ? "scream" : "chew", skin: tonic ? "cyan" : "" };
    fx = new Set(tonic ? [] : ["drool"]);
    bubbles = []; says = tonic ? [{ text: "Aaaaah !" }] : [];
  }
  if (S.mode === "post" && S.post.some((p) => p.id === "post_sleep")) ch.body = "lying";

  const aw = awareness(list);
  svg.dataset.aw = aw;
  setState($("#personPos"), "b-", ch.body === "gtcTonic" || ch.body === "gtcClonic" || ch.body === "lying" ? "fallen" : "");
  setState($("#personAnim"), "b-", ch.body || (S.mode === "idle" ? "idle" : ""));
  setState($("#head"), "h-", ch.head);
  setState($("#eyes"), "e-", ch.eyes);
  setState($("#mouths"), "m-", ch.mouth || "neutral");
  setState($("#mouths"), "f-", ch.face);
  setState(svg, "s-", ch.skin);
  for (const side of ["R", "L"]) {
    setState($("#arm" + side), "a-", ch["arm" + side]);
    setState($("#leg" + side), "l-", ch["leg" + side] || ch.legs);
  }
  $("#drool").classList.toggle("on", fx.has("drool"));
  $("#tears").classList.toggle("on", fx.has("tears"));
  $("#fxR").classList.toggle("on", fx.has("tingleR"));
  $("#fxL").classList.toggle("on", fx.has("tingleL"));
  $("#ghost").classList.toggle("on", fx.has("ghost"));
  $("#glow").classList.toggle("on", fx.has("glow"));

  // notes de musique / sons près de l'oreille concernée
  const notes = [...fx].filter((f) => /^(sound|music)/.test(f));
  $("#notes").innerHTML = notes.map((n) => {
    const side = n.slice(-1), music = n.startsWith("music");
    return [0, 1, 2].map((i) => `<span class="note ${side === "R" ? "left" : "right"}" style="animation-delay:${i * 0.6}s">${music ? "♪" : "〰"}</span>`).join("");
  }).join("");

  // bulle de pensée (cycle sur les ressentis)
  S.bubbles = bubbles; S.says = says;
  $("#visFx").classList.toggle("on", fx.has("visual"));
  updateBubbles(true);

  $$("#awMeter span").forEach((s) => s.classList.toggle("on", s.dataset.aw === aw));
}

let bubbleIdx = 0;
function updateBubbles(immediate) {
  if (!immediate) bubbleIdx++;
  const th = $("#thought"), sp = $("#speech");
  const b = S.bubbles || [], s = S.says || [];
  if (b.length) { const x = b[bubbleIdx % b.length]; $("#thoughtText").innerHTML = `<span class="bi">${x.icon}</span>${x.text}`; }
  th.classList.toggle("on", b.length > 0);
  th.classList.toggle("dim", $("#human").dataset.aw !== "preserved");
  if (s.length) $("#speechText").textContent = s[bubbleIdx % s.length].text;
  sp.classList.toggle("on", s.length > 0);
}
setInterval(() => updateBubbles(false), 2600);

function classification(list, aw) {
  const motor = list.some((it) => it.on && it.sym.kind === "obj" && it.sym.anim && (it.sym.anim.body || it.sym.anim.armC || it.sym.anim.arms || it.sym.anim.head || it.sym.anim.mouth === "chew"));
  switch (S.mode) {
    case "idle": return ["Pas de crise", "Activité cérébrale normale : les neurones déchargent de façon désynchronisée.", ""];
    case "focal": {
      const first = [...S.active.keys()].sort((a, b) => S.active.get(a).order - S.active.get(b).order)[0];
      return [
        `Crise focale ${aw === "preserved" ? "avec conscience préservée" : "avec altération de la conscience"}`,
        `Début ${motor ? "moteur" : "non moteur"} · origine : ${zoneLabelLong(first)}${S.active.size > 1 ? ` · ${S.active.size} zones impliquées` : ""}`,
        aw === "preserved" ? "focal-aware" : "focal-impaired"
      ];
    }
    case "gen": return [GENERALIZED[S.genType].ilae, GENERALIZED[S.genType].who, "gen"];
    case "gtc": return [S.fromFocal ? "Crise focale évoluant vers une crise tonico-clonique bilatérale" : "Crise généralisée tonico-clonique",
      S.phase === "tonic" ? "Phase tonique : tout le corps se raidit." : "Phase clonique : secousses rythmiques des quatre membres.", "gen"];
    case "post": return ["Phase post-critique", "Le cerveau récupère : les zones qui ont déchargé sont temporairement « épuisées ».", "post"];
  }
}

function refLinks(refs) {
  return refs.map((r) => { const i = REF_ORDER.indexOf(r) + 1; return `<a href="#ref-${r}" title="${REFS[r].full.replace(/"/g, "&quot;")}">${i}</a>`; }).join("");
}

function renderCards(list) {
  const by = { subj: [], obj: [] };
  for (const it of list) by[it.sym.kind].push(it);
  for (const kind of ["subj", "obj"]) {
    const box = $(kind === "subj" ? "#subjList" : "#objList");
    const items = by[kind];
    if (!items.length) {
      box.innerHTML = `<div class="empty">${S.mode === "idle" ? "Déclenchez une crise pour voir apparaître les symptômes." : "Rien de particulier ici."}</div>`;
      continue;
    }
    box.innerHTML = items.map((it) => {
      const s = it.sym, tag = it.tag || zoneLabel(it.zoneKey);
      return `<div class="card ${it.on ? "on" : ""} ${it.fixed ? "fixed" : ""}" data-sk="${it.sk || ""}">
        <div class="card-icon">${s.icon}</div>
        <div class="card-body">
          <div class="card-top"><span class="card-name">${fill(s.name, it.hemi)}</span><span class="freq ${s.freq}">${s.freq}</span></div>
          <div class="card-desc">${fill(s.desc, it.hemi)}</div>
          <div class="card-meta"><span class="ztag">${tag}</span>${s.aware === "impaired" ? '<span class="ztag warn">altère la conscience</span>' : ""}<span class="refs">${refLinks(s.refs || [])}</span></div>
        </div></div>`;
    }).join("");
  }
  $$(".card[data-sk]").forEach((c) => {
    if (!c.dataset.sk) return;
    c.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      const it = list.find((x) => x.sk === c.dataset.sk);
      S.toggles.set(it.sk, !it.on);
      render();
    });
  });
}

function renderTimeline() {
  $("#timeline").innerHTML = S.log.slice(-7).map((l) => `<li class="${l.cls}"><span class="t">${l.t.toFixed(1)} s</span><span>${l.text}</span></li>`).join("")
    || `<li class="info"><span class="t">—</span><span>Choisissez une zone ou un scénario. Le déroulé de la crise s'affichera ici.</span></li>`;
}

function renderControls() {
  const btn = $("#btnPropagate");
  btn.textContent = S.propTimer ? "❚❚ Pause propagation" : "▶ Laisser se propager";
  btn.disabled = !(S.mode === "focal" || S.mode === "idle");
  $("#btnEnd").disabled = !(S.mode === "focal" || S.mode === "gtc");
  $$("#domSeg button").forEach((b) => b.classList.toggle("on", b.dataset.dom === S.dominance));
}

function render() {
  if (S.mode !== "post") S.lastActive = new Set(S.active.keys());
  const list = currentSymptoms();
  const aw = awareness(list);
  renderBrain();
  renderHuman(list);
  const [t, sub, cls] = classification(list, aw);
  $("#classifTitle").textContent = t; $("#classifSub").textContent = sub;
  $("#classif").className = "classif " + cls;
  renderCards(list);
  renderTimeline();
  renderControls();
}

/* ---------------------------------------------------------------- EEG */
const eeg = { buf: { L: [], R: [] }, t: 0 };
function eegState(h) {
  if (S.mode === "gtc") return S.phase === "tonic" ? "tonic" : "clonic";
  if (S.mode === "gen") return GENERALIZED[S.genType].eeg;
  if (S.mode === "post") return "post";
  if (S.mode === "focal") {
    const n = [...S.active.keys()].filter((k) => k.startsWith(h + ":") || k.startsWith("M:")).length;
    return n ? "focal" + Math.min(n, 4) : "normal";
  }
  return "normal";
}
const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
function eegSample(st, t, ph) {
  const noise = (Math.random() - 0.5) * 0.08;
  const bg = 0.12 * Math.sin(2 * Math.PI * 10 * t + ph) + 0.07 * Math.sin(2 * Math.PI * 6.3 * t + ph * 2) + noise;
  if (st === "normal") return bg;
  if (st.startsWith("focal")) {
    const n = +st.slice(5), p = (t * 5) % 1;
    return bg + (0.25 + 0.18 * n) * (-gauss(p - 0.1, 0.03) * 1.4 + 0.5 * gauss(p - 0.3, 0.12));
  }
  if (st === "tonic") return (0.25 + 0.35 * Math.min(1, (t % 4) / 2)) * Math.sin(2 * Math.PI * 18 * t) + noise * 3;
  if (st === "clonic") { const p = (t * 2.8) % 1; return -gauss(p - 0.1, 0.03) * 1.1 - gauss(p - 0.18, 0.03) * 0.9 + 0.5 * gauss(p - 0.45, 0.12) + noise; }
  if (st === "absence") { const p = (t * 3) % 1; return -gauss(p - 0.1, 0.035) * 1.2 + 0.65 * Math.sin(Math.PI * Math.min(1, Math.max(0, (p - 0.2) / 0.75))) + noise; }
  if (st === "myoclonic") { const p = (t * 0.7) % 1; return bg + (p < 0.12 ? -gauss((p % 0.04) - 0.02, 0.008) * 1.2 : 0); }
  if (st === "post") return 0.25 * Math.sin(2 * Math.PI * 1.2 * t + ph) + noise * 0.5;
  return bg;
}
function drawEEG(ts) {
  const c = $("#eeg"), ctx = c.getContext("2d");
  const w = c.clientWidth, h = 110, dpr = window.devicePixelRatio || 1;
  if (c.width !== w * dpr) { c.width = w * dpr; c.height = h * dpr; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const pxPerS = 110, step = 1.5;
  const dt = Math.min(0.05, (ts - (eeg.last || ts)) / 1000); eeg.last = ts;
  const n = Math.round((dt * pxPerS) / step);
  for (let i = 0; i < n; i++) {
    eeg.t += step / pxPerS;
    eeg.buf.L.push(eegSample(eegState("L"), eeg.t, 0));
    eeg.buf.R.push(eegSample(eegState("R"), eeg.t, 1.7));
  }
  const max = Math.ceil(w / step);
  for (const k of ["L", "R"]) if (eeg.buf[k].length > max) eeg.buf[k].splice(0, eeg.buf[k].length - max);
  ctx.clearRect(0, 0, w, h);
  const styles = getComputedStyle(document.documentElement);
  [["L", 30, styles.getPropertyValue("--eegL")], ["R", 80, styles.getPropertyValue("--eegR")]].forEach(([k, y0, col]) => {
    ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(w, y0); ctx.stroke();
    ctx.strokeStyle = col.trim(); ctx.lineWidth = 1.4; ctx.beginPath();
    const b = eeg.buf[k], off = max - b.length;
    b.forEach((v, i) => { const x = (i + off) * step, y = y0 - v * 22; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke();
  });
  requestAnimationFrame(drawEEG);
}

/* ---------------------------------------------------------------- init */
const REF_ORDER = Object.keys(REFS);
function init() {
  $("#presets").innerHTML = PRESETS.map((p) => `<button class="chip" data-p="${p.id}" title="${p.blurb}">${p.icon} ${p.name}</button>`).join("");
  $$("#presets .chip").forEach((b) => b.addEventListener("click", () => runPreset(PRESETS.find((p) => p.id === b.dataset.p))));
  $("#genButtons").innerHTML = Object.entries(GENERALIZED).map(([k, g]) => `<button class="chip gen" data-g="${k}" title="${g.who}">${g.icon} ${g.name}</button>`).join("");
  $$("#genButtons .chip").forEach((b) => b.addEventListener("click", () => runGeneralized(b.dataset.g)));

  $$(".tab").forEach((t) => t.addEventListener("click", () => { S.view = t.dataset.hemi; drawBrains(); render(); }));
  $$("#domSeg button").forEach((b) => b.addEventListener("click", () => { S.dominance = b.dataset.dom; render(); }));
  $("#btnPropagate").addEventListener("click", togglePropagation);
  $("#btnEnd").addEventListener("click", () => endSeizure(S.mode === "gtc"));
  $("#btnReset").addEventListener("click", () => reset());
  $("#zoneInfo").addEventListener("click", (e) => { if (e.target.closest(".zi-close")) $("#zoneInfo").classList.remove("on"); });

  $("#legend").innerHTML = [["frontal", "Frontal"], ["parietal", "Pariétal"], ["temporal", "Temporal"], ["occipital", "Occipital"], ["limbic", "Limbique / profond"], ["deep", "Hypothalamus"]]
    .map(([l, n]) => `<span><i class="swatch lobe-${l}"></i>${n}</span>`).join("") + `<span><i class="swatch hot"></i>En crise</span>`;

  $("#refList").innerHTML = REF_ORDER.map((r) => `<li id="ref-${r}">${REFS[r].full} <a href="${REFS[r].url}" target="_blank" rel="noopener">↗</a></li>`).join("");

  drawBrains();
  render();
  setInterval(() => { if (S.mode !== "idle") renderBrain(); }, 500);
  requestAnimationFrame(drawEEG);
  applyHash();
}

/* Liens partageables : #scenario=mtle · #gen=gtc · #zones=L:motor,R:sma (+ &spread) */
function applyHash() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.get("scenario")) { const p = PRESETS.find((x) => x.id === h.get("scenario")); if (p) runPreset(p); }
  else if (h.get("gen") && GENERALIZED[h.get("gen")]) runGeneralized(h.get("gen"));
  else if (h.get("zones")) {
    reset();
    h.get("zones").split(",").filter((k) => ZONES[k.split(":")[1]]).forEach((k) => activate(k));
    if (S.active.size) { const f = [...S.active.keys()][0][0]; if (f !== "M") S.view = f; }
    drawBrains(); render();
  }
  if (h.has("spread") && S.mode === "focal") togglePropagation();
  if (S.mode !== "idle") { drawBrains(); render(); }
}
window.addEventListener("hashchange", applyHash);
init();
