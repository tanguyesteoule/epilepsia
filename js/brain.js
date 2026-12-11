/* Schéma du cerveau. Coordonnées dessinées pour l'hémisphère GAUCHE, avant à gauche.
   L'hémisphère droit est obtenu par symétrie (avant à droite).
   Les zones sont dessinées dans l'ordre : chaque forme recouvre les précédentes,
   le tout étant découpé par le contour du cerveau. */

const OUTLINE = "M 75,255 C 45,215 50,150 95,105 C 140,60 220,32 300,30 C 390,28 470,60 525,120 C 565,165 580,225 560,265 C 545,295 510,305 480,305 C 440,318 380,335 320,338 C 265,340 215,330 195,305 C 185,290 188,272 198,262 C 170,268 120,272 75,255 Z";
const CEREBELLUM = "M432,300 C470,288 540,284 556,300 C572,330 542,372 490,374 C452,374 426,346 432,300 Z";
const BRAINSTEM = "M382,318 L416,312 L428,412 L396,414 Z";

const BRAIN_VIEWS = {
  lat: {
    shapes: [
      { z: "occipital", poly: "485,0 600,0 600,420 490,420 505,240" },
      { z: "parietal", poly: "380,0 487,0 505,245 340,225" },
      { z: "somato", poly: "338,0 392,0 345,215 285,232" },
      { z: "motor", poly: "290,0 342,0 287,232 250,245" },
      { z: "premotor", poly: "230,0 293,0 253,244 205,250" },
      { z: "prefrontal", poly: "0,0 233,0 206,252 0,320" },
      { z: "temporal", poly: "185,265 198,262 300,230 400,195 505,245 495,420 150,420 170,280" },
      { z: "tpj", poly: "390,190 470,175 508,250 455,300 395,262" },
      { z: "auditory", poly: "230,252 300,230 392,197 395,225 310,258 240,275" },
      { z: "broca", poly: "207,203 258,198 253,243 202,256" }
    ],
    deep: [{ z: "insula", ellipse: [282, 214, 48, 18, -17] }],
    sulci: [
      "M198,262 C240,250 300,232 400,195",               // scissure de Sylvius
      "M340,32 C325,90 300,170 287,232",                 // sillon central
      "M120,120 C150,110 180,118 205,112", "M100,190 C140,180 170,190 200,182",
      "M260,280 C300,275 360,262 420,250", "M240,310 C300,305 360,298 430,280",
      "M420,90 C440,110 450,140 470,150", "M520,170 C530,200 525,230 540,250"
    ],
    labels: {
      prefrontal: [118, 175, 0], premotor: [252, 118, -76], motor: [304, 118, -76], somato: [354, 112, -76],
      parietal: [440, 112, 0], tpj: [450, 238, 0], occipital: [545, 212, -80], temporal: [335, 300, 0],
      auditory: [366, 224, -20], broca: [229, 229, 0], insula: [272, 212, -17]
    }
  },
  med: {
    shapes: [
      { z: "occipital", poly: "487,0 600,0 600,420 490,420 500,240" },
      { z: "parietal", poly: "355,0 490,0 500,240 430,206 350,112" },
      { z: "motor", poly: "300,0 365,0 352,112 300,108" },
      { z: "sma", poly: "225,0 302,0 302,110 238,124" },
      { z: "prefrontal", poly: "0,0 228,0 245,128 178,200 205,262 0,320" }
    ],
    extra: [
      { cls: "neutral", path: "M178,200 C175,240 190,262 205,262 L440,286 L470,240 C460,215 450,210 430,206 Z" },
      { z: "cingulate", path: "M172,206 C166,128 248,104 320,106 C412,108 470,146 468,206 L430,206 C432,160 392,138 320,138 C262,136 204,150 202,206 Z" },
      { cls: "callosum", path: "M202,206 C202,152 262,138 320,140 C390,142 430,162 430,198 C430,214 410,218 400,204 C390,180 360,168 320,168 C272,168 238,178 230,204 C226,218 204,222 202,206 Z" },
      { cls: "thalamus", ellipse: [338, 224, 42, 20, 0] },
      { z: "hypothalamus", ellipse: [278, 250, 19, 12, 0] },
      { z: "amygdala", ellipse: [238, 290, 20, 14, -10] },
      { z: "hippocampus", path: "M260,290 C290,276 340,272 395,284 C412,288 414,302 398,306 C350,300 300,302 268,314 C252,318 248,298 260,290 Z" }
    ],
    sulci: ["M120,120 C150,110 180,118 210,112", "M100,200 C130,190 160,200 175,190", "M520,170 C530,200 525,230 540,250"],
    labels: {
      prefrontal: [112, 168, 0], sma: [262, 64, 0], motor: [330, 64, -90], parietal: [432, 92, 0],
      occipital: [545, 212, -80], cingulate: [320, 124, 0], hippocampus: [334, 297, 0],
      amygdala: [236, 294, 0], hypothalamus: [278, 254, 0]
    },
    staticLabels: [["Corps calleux", 320, 158], ["Thalamus", 338, 228]]
  }
};

const LOBE_OF = (z) => ZONES[z].lobe;
const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function ellipseAttrs([cx, cy, rx, ry, rot]) {
  return { cx, cy, rx, ry, transform: `rotate(${rot} ${cx} ${cy})` };
}

/* Dessine une vue. hemi = "L" | "R". Retourne la liste des éléments zone. */
function drawBrain(svg, viewName, hemi) {
  const view = BRAIN_VIEWS[viewName];
  svg.innerHTML = "";
  const mirror = hemi === "R";
  const uid = viewName + hemi;

  const defs = el("defs", {}, svg);
  const clip = el("clipPath", { id: "clip-" + uid }, defs);
  el("path", { d: OUTLINE }, clip);
  const f = el("filter", { id: "glow-" + uid, x: "-30%", y: "-30%", width: "160%", height: "160%" }, defs);
  el("feGaussianBlur", { stdDeviation: "6", result: "b" }, f);
  const m = el("feMerge", {}, f);
  el("feMergeNode", { in: "b" }, m);
  el("feMergeNode", { in: "SourceGraphic" }, m);

  const root = el("g", { transform: mirror ? "translate(600,0) scale(-1,1)" : "" }, svg);

  el("path", { d: CEREBELLUM, class: "cerebellum" }, root);
  for (let i = 0; i < 6; i++) el("path", { d: `M${445 + i * 3},${305 + i * 11} C${480},${298 + i * 12} ${525},${296 + i * 12} ${552 - i * 4},${306 + i * 11}`, class: "cereb-line" }, root);
  el("path", { d: BRAINSTEM, class: "brainstem" }, root);
  el("path", { d: OUTLINE, class: "brain-base" }, root);

  const zonesG = el("g", { "clip-path": `url(#clip-${uid})` }, root);
  const items = [];
  const addZone = (shape) => {
    let node;
    const attrs = { class: shape.z ? `zone lobe-${LOBE_OF(shape.z)}` : `struct ${shape.cls}` };
    if (shape.poly) node = el("polygon", { ...attrs, points: shape.poly }, zonesG);
    else if (shape.path) node = el("path", { ...attrs, d: shape.path }, zonesG);
    else node = el("ellipse", { ...attrs, ...ellipseAttrs(shape.ellipse) }, zonesG);
    if (shape.z) { node.dataset.zone = shape.z; items.push(node); }
  };
  view.shapes.forEach(addZone);
  (view.extra || []).forEach(addZone);
  for (const d of view.sulci) el("path", { d, class: "sulcus" }, zonesG);

  for (const shape of view.deep || []) {
    const node = el("ellipse", { class: `zone deep lobe-${LOBE_OF(shape.z)}`, ...ellipseAttrs(shape.ellipse) }, root);
    node.dataset.zone = shape.z;
    items.push(node);
  }
  el("path", { d: OUTLINE, class: "brain-outline" }, root);

  // Étiquettes (jamais en miroir pour rester lisibles)
  const lab = el("g", { class: "labels" }, svg);
  const X = (x) => (mirror ? 600 - x : x);
  for (const z in view.labels) {
    const [x, y, r] = view.labels[z];
    const rot = mirror ? -r : r;
    const t = el("text", { x: X(x), y, transform: `rotate(${rot} ${X(x)} ${y})`, class: "zlabel" + (z === "insula" ? " deep-label" : ""), "data-zone": z }, lab);
    t.textContent = ZONES[z].short;
  }
  for (const [txt, x, y] of view.staticLabels || []) {
    const t = el("text", { x: X(x), y, class: "slabel" }, lab);
    t.textContent = txt;
  }
  const c = el("text", { x: X(viewName === "lat" ? 500 : 495), y: 395, class: "slabel" }, lab);
  c.textContent = "Cervelet";
  return items;
}
