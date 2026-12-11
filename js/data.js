/* =====================================================================
   Epilepsia — base de données sémiologique
   Chaque symptôme est relié à une zone, une latéralité, une fréquence
   et des références (voir REFS en bas et LITTERATURE.md).
   side : "any" | "dom" (hémisphère dominant pour le langage) | "nondom"
   kind : "subj" (ressenti par la personne) | "obj" (vu par l'entourage)
   freq : "typique" | "possible" | "rare"
   {C} / {I} dans les textes = côté controlatéral / ipsilatéral (remplacé).
   ===================================================================== */

const ZONES = {
  prefrontal: {
    name: "Cortex préfrontal", short: "Préfrontal", lobe: "frontal",
    fn: "Planifier, décider, freiner les impulsions, réguler les émotions : c'est le « chef d'orchestre » du comportement.",
    crisis: "Crises souvent brèves (moins d'une minute), nocturnes, en salves, avec des comportements moteurs spectaculaires. La conscience peut rester étonnamment préservée.",
    fact: "Les crises frontales sont souvent confondues avec des troubles du sommeil ou des crises psychogènes, tant elles paraissent « théâtrales »."
  },
  premotor: {
    name: "Cortex prémoteur & champ oculomoteur", short: "Prémoteur", lobe: "frontal",
    fn: "Préparer les mouvements et orienter volontairement le regard et la tête.",
    crisis: "La décharge « tire » les yeux puis la tête vers le côté opposé : c'est la version.",
    fact: "Une version forcée juste avant la généralisation indique de façon fiable que la crise vient de l'hémisphère opposé (Wyllie et al., 1986)."
  },
  sma: {
    name: "Aire motrice supplémentaire (AMS)", short: "AMS", lobe: "frontal",
    fn: "Programmer les séquences de mouvements des deux côtés du corps et initier la parole. Située sur la face interne du lobe frontal.",
    crisis: "Postures toniques brutales et asymétriques (la « posture de l'escrimeur »), souvent avec une conscience préservée.",
    fact: "En 1998, la stimulation de l'AMS gauche d'une patiente déclenchait un fou rire… qu'elle justifiait aussitôt (« ce cheval est drôle ») — Fried et al., Nature."
  },
  motor: {
    name: "Cortex moteur primaire", short: "Moteur", lobe: "frontal",
    fn: "Commander les mouvements volontaires de l'autre moitié du corps. Chaque partie du corps y a son territoire : l'homoncule de Penfield.",
    crisis: "Secousses (clonies) de l'autre côté du corps, qui peuvent « marcher » de la main au bras puis au visage, en suivant la carte de l'homoncule.",
    fact: "C'est en observant ces « marches » que John Hughlings Jackson a compris, vers 1870, que le cortex contient une carte du corps."
  },
  broca: {
    name: "Opercule frontal (aire de Broca)", short: "Broca / opercule", lobe: "frontal",
    fn: "Côté dominant : produire le langage. Des deux côtés : commander la bouche, la langue, la gorge et la déglutition.",
    crisis: "Arrêt de la parole (côté dominant), salivation, mâchonnement, secousses de la face.",
    fact: "Le côté dominant pour le langage est le gauche chez environ 95 % des droitiers et 70 % des gauchers."
  },
  somato: {
    name: "Cortex somatosensoriel", short: "Sensitif", lobe: "parietal",
    fn: "Percevoir le toucher, la température et la position du corps — pour l'autre moitié du corps.",
    crisis: "Fourmillements, décharges électriques ou engourdissement de l'autre côté, sans perte de conscience.",
    fact: "Comme le cortex moteur juste devant, il est organisé en carte du corps : la main et le visage y occupent une place démesurée."
  },
  parietal: {
    name: "Cortex pariétal postérieur", short: "Pariétal", lobe: "parietal",
    fn: "Construire l'image de son corps et de l'espace qui l'entoure, diriger l'attention.",
    crisis: "Illusions sur son propre corps, vertiges, déformation des objets.",
    fact: "Les crises pariétales sont dites « silencieuses » : leurs symptômes sont purement subjectifs et difficiles à mettre en mots."
  },
  tpj: {
    name: "Jonction temporo-pariétale", short: "Jonction T-P", lobe: "parietal",
    fn: "Fusionner vision, équilibre et toucher pour produire la sensation d'un « moi » situé dans son corps.",
    crisis: "Expériences de sortie du corps, vision de son double, sensations de flottement.",
    fact: "En 2002, Blanke et coll. ont déclenché une sortie du corps en stimulant le gyrus angulaire droit d'une patiente : « je me vois allongée sur le lit, d'en haut » (Nature)."
  },
  auditory: {
    name: "Cortex auditif (gyrus de Heschl, temporal supérieur)", short: "Auditif", lobe: "temporal",
    fn: "Analyser les sons ; les régions autour reconnaissent la musique et les voix.",
    crisis: "Bourdonnements ou sifflements (cortex primaire), musique ou voix (régions associatives).",
    fact: "Certaines épilepsies familiales (liées au gène LGI1) débutent typiquement par une aura auditive."
  },
  temporal: {
    name: "Néocortex temporal latéral", short: "Temporal latéral", lobe: "temporal",
    fn: "Mémoire des connaissances, reconnaissance des objets et des visages ; côté dominant : compréhension du langage (aire de Wernicke).",
    crisis: "Souvenirs revécus, hallucinations complexes, troubles du langage (côté dominant), chant (côté non dominant, rare).",
    fact: "Penfield a recueilli des centaines de témoignages de patients revivant des scènes de leur passé lors de stimulations temporales (Penfield & Perot, 1963)."
  },
  occipital: {
    name: "Cortex occipital (visuel)", short: "Occipital", lobe: "occipital",
    fn: "Traiter la vision : formes, couleurs, mouvements — pour le champ visuel opposé.",
    crisis: "Taches lumineuses colorées, flashs, perte de la vue dans le champ visuel opposé.",
    fact: "Les hallucinations occipitales sont plutôt des cercles colorés, celles de la migraine plutôt des zigzags noir et blanc (Panayiotopoulos, 1999)."
  },
  insula: {
    name: "Insula (en profondeur)", short: "Insula", lobe: "limbic",
    fn: "Percevoir l'intérieur du corps (cœur, ventre, respiration), le goût, la douleur ; participe à la conscience de soi et aux émotions.",
    crisis: "Goût bizarre, gorge serrée, sensation d'étouffement, chaleur ou douleur ; très rarement, extase.",
    fact: "Cachée sous les replis du cortex, l'insula est longtemps restée la « grande oubliée » de l'épilepsie, car difficile à enregistrer sans électrodes profondes."
  },
  cingulate: {
    name: "Cortex cingulaire", short: "Cingulaire", lobe: "limbic",
    fn: "Émotions, motivation, détection des conflits, composante affective de la douleur.",
    crisis: "Agitation intense, mimique de peur, parfois rire sans joie.",
    fact: "Il entoure le corps calleux, le « pont » de fibres qui relie les deux hémisphères."
  },
  hippocampus: {
    name: "Hippocampe & cortex rhinal", short: "Hippocampe", lobe: "limbic",
    fn: "Fabriquer de nouveaux souvenirs et produire le sentiment de familiarité.",
    crisis: "Déjà-vu, sensation qui monte du ventre, puis rupture de contact avec mâchonnements. La personne ne s'en souviendra pas.",
    fact: "L'épilepsie temporale mésiale (souvent due à une sclérose de l'hippocampe) est la forme la plus fréquente d'épilepsie focale résistante aux médicaments chez l'adulte — et l'une de celles que la chirurgie guérit le mieux."
  },
  amygdala: {
    name: "Amygdale", short: "Amygdale", lobe: "limbic",
    fn: "Détecter le danger et déclencher la peur ; reçoit directement les informations olfactives.",
    crisis: "Peur soudaine sans raison, odeur désagréable, palpitations, pâleur.",
    fact: "La stimulation électrique de l'amygdale reproduit chez les patients la peur de leurs crises (Gloor et al., 1982)."
  },
  hypothalamus: {
    name: "Hypothalamus", short: "Hypothalamus", lobe: "deep", midline: true,
    fn: "Réguler les fonctions vitales : faim, température, hormones, veille et sommeil.",
    crisis: "Accès de rire immotivé et sans joie (crises gélastiques), typiquement chez l'enfant porteur d'un hamartome hypothalamique.",
    fact: "Les électrodes placées dans l'hamartome lui-même ont montré que c'est cette petite malformation qui génère les crises."
  }
};

/* Voisinage anatomique / connexions privilégiées (pour la propagation). */
const NEIGHBORS = {
  prefrontal: ["cingulate", "premotor", "amygdala", "broca", "insula", "sma"],
  premotor: ["sma", "motor", "prefrontal", "broca"],
  sma: ["premotor", "motor", "cingulate", "prefrontal"],
  motor: ["somato", "premotor", "sma", "broca"],
  broca: ["insula", "premotor", "motor", "prefrontal"],
  somato: ["motor", "parietal", "insula"],
  parietal: ["somato", "tpj", "occipital", "cingulate"],
  tpj: ["auditory", "parietal", "temporal", "occipital"],
  auditory: ["temporal", "insula", "tpj"],
  temporal: ["hippocampus", "auditory", "tpj", "occipital", "amygdala"],
  occipital: ["temporal", "parietal", "tpj"],
  insula: ["broca", "amygdala", "auditory", "somato", "prefrontal"],
  cingulate: ["sma", "prefrontal", "hippocampus", "parietal"],
  hippocampus: ["amygdala", "temporal", "cingulate"],
  amygdala: ["hippocampus", "insula", "hypothalamus", "temporal", "prefrontal"],
  hypothalamus: ["amygdala"]
};

const SYMPTOMS = [
  /* ---------------- Préfrontal ---------------- */
  { id: "pf_hyper", zone: "prefrontal", side: "any", kind: "obj", freq: "typique", icon: "🌀",
    name: "Agitation hypermotrice",
    desc: "Mouvements amples et désordonnés : pédalage, balancement du bassin, coups, parfois cris. Souvent pendant le sommeil, moins d'une minute.",
    anim: { body: "hypermotor", legs: "pedal", mouth: "scream", says: "Aaah !" }, prio: 6,
    refs: ["bonini2014", "rheims2008"] },
  { id: "pf_forced", zone: "prefrontal", side: "any", kind: "subj", freq: "rare", icon: "💭",
    name: "Pensée forcée",
    desc: "Une idée, un mot ou une envie d'agir s'impose de façon répétitive, impossible à chasser.",
    anim: { bubble: "Toujours la même pensée…" }, prio: 2, refs: ["penfield1954"] },
  { id: "pf_fear", zone: "prefrontal", side: "any", kind: "obj", freq: "possible", icon: "😱",
    name: "Mimique de terreur",
    desc: "Visage figé dans l'effroi, cris, gestes de défense — surtout dans les crises préfrontales ventro-médianes.",
    anim: { mouth: "scream", eyes: "wide" }, prio: 3, refs: ["bonini2014"] },

  /* ---------------- Prémoteur ---------------- */
  { id: "pm_version", zone: "premotor", side: "any", kind: "obj", freq: "typique", icon: "↪️",
    name: "Version de la tête et des yeux",
    desc: "Les yeux puis la tête tournent de force vers le côté opposé à la crise ({C}). Un signe de latéralisation fiable.",
    anim: { head: "turnC", eyes: "devC" }, prio: 5, refs: ["wyllie1986", "loddenkemper2005"] },
  { id: "pm_tonic", zone: "premotor", side: "any", kind: "obj", freq: "possible", icon: "💪",
    name: "Raidissement du bras opposé",
    desc: "Le bras {Cm} se raidit et s'élève (contraction tonique).",
    anim: { armC: "tonic" }, prio: 4, refs: ["bonini2014"] },

  /* ---------------- AMS ---------------- */
  { id: "sma_fencing", zone: "sma", side: "any", kind: "obj", freq: "typique", icon: "🤺",
    name: "Posture de l'« escrimeur »",
    desc: "Brusquement le bras {Cm} se tend et s'élève, la tête tourne vers lui, l'autre bras se plie : la personne semble regarder sa main. 10 à 30 s.",
    anim: { armC: "fencingExt", armI: "fencingFlex", head: "turnC", eyes: "devC" }, prio: 7,
    refs: ["morris1988", "loddenkemper2005"] },
  { id: "sma_aware", zone: "sma", side: "any", kind: "subj", freq: "typique", icon: "👁️", aware: "preserved",
    name: "Conscience préservée",
    desc: "Malgré une posture impressionnante des deux côtés du corps, la personne reste souvent consciente et se souvient de tout.",
    anim: { bubble: "Je suis consciente… mais mon bras ne m'obéit plus" }, prio: 2, refs: ["morris1988"] },
  { id: "sma_vocal", zone: "sma", side: "any", kind: "obj", freq: "possible", icon: "🗣️",
    name: "Vocalisation ou arrêt de la parole",
    desc: "Son prolongé (« hmmmm ») ou impossibilité de parler.",
    anim: { mouth: "open", says: "Hmmmmm…" }, prio: 3, refs: ["morris1988"] },
  { id: "sma_laugh", zone: "sma", side: "any", kind: "obj", freq: "rare", icon: "😄",
    name: "Rire déclenché",
    desc: "La stimulation de l'AMS gauche déclenchait un rire, avec une justification après coup.",
    anim: { mouth: "laugh", says: "Hahaha !" }, prio: 2, refs: ["fried1998"] },

  /* ---------------- Moteur ---------------- */
  { id: "m_clonic", zone: "motor", side: "any", kind: "obj", freq: "typique", icon: "⚡",
    name: "Secousses (clonies) du côté {Cm}",
    desc: "Secousses rythmiques du visage, de la main ou du bras {Cm}, conscience préservée. Main et visage sont les plus touchés car ils occupent le plus de place dans le cortex moteur.",
    anim: { armC: "clonic", face: "twitchC" }, prio: 8, refs: ["jackson1870", "penfield1950"] },
  { id: "m_march", zone: "motor", side: "any", kind: "obj", freq: "possible", icon: "👣",
    name: "Marche jacksonienne",
    desc: "Les secousses s'étendent de proche en proche (pouce → main → bras → visage, ou → jambe) : la décharge se propage sur la carte du corps.",
    anim: { legC: "clonic" }, prio: 3, refs: ["jackson1870"] },

  /* ---------------- Opercule frontal / Broca ---------------- */
  { id: "br_arrest", zone: "broca", side: "dom", kind: "obj", freq: "typique", icon: "🤐",
    name: "Arrêt de la parole (aphasie)",
    desc: "La personne veut parler mais ne trouve plus ses mots ou ne peut plus rien dire, tout en comprenant.",
    anim: { mouth: "flat", says: "… … …" }, prio: 5, refs: ["gabr1989", "glossary2022"] },
  { id: "br_oral", zone: "broca", side: "any", kind: "obj", freq: "possible", icon: "💧",
    name: "Salivation, mâchonnement",
    desc: "Hypersalivation, mouvements de langue et de lèvres, gêne pour avaler : la région commande la bouche.",
    anim: { mouth: "chew", drool: true }, prio: 4, refs: ["isnard2004"] },

  /* ---------------- Somatosensoriel ---------------- */
  { id: "ss_paresth", zone: "somato", side: "any", kind: "subj", freq: "typique", icon: "✨",
    name: "Fourmillements du côté {Cm}",
    desc: "Picotements, décharges électriques ou engourdissement de la main, du visage ou de la jambe {C}, pouvant s'étendre progressivement.",
    anim: { fxC: "tingle", bubble: "Ça fourmille dans ma main {C}…" }, prio: 5, refs: ["salanova1995"] },

  /* ---------------- Pariétal ---------------- */
  { id: "pa_body", zone: "parietal", side: "any", kind: "subj", freq: "possible", icon: "✋",
    name: "Distorsion de l'image du corps",
    desc: "Un membre semble grossir, rapetisser, bouger ou disparaître. Côté non dominant, le bras peut sembler ne plus appartenir à la personne (asomatognosie).",
    anim: { bubble: "Ce bras… est-ce bien le mien ?" }, prio: 3, refs: ["salanova1995"] },
  { id: "pa_vertigo", zone: "parietal", side: "any", kind: "subj", freq: "possible", icon: "💫",
    name: "Vertige",
    desc: "Sensation de rotation ou de basculement, sans aucun problème d'oreille.",
    anim: { bubble: "Tout tourne…" }, prio: 3, refs: ["salanova1995"] },
  { id: "pa_metamorph", zone: "parietal", side: "any", kind: "subj", freq: "rare", icon: "🔍",
    name: "Objets déformés",
    desc: "Les objets paraissent plus grands, plus petits ou plus lointains (« syndrome d'Alice au pays des merveilles »).",
    anim: { bubble: "Les objets rapetissent…" }, prio: 2, refs: ["salanova1995"] },

  /* ---------------- Jonction temporo-pariétale ---------------- */
  { id: "tpj_obe", zone: "tpj", side: "any", kind: "subj", freq: "typique", icon: "👻",
    name: "Sortie du corps / autoscopie",
    desc: "Sensation de flotter au-dessus de son corps et de se voir d'en haut, ou de voir son double. Surtout lors de crises de la jonction temporo-pariétale droite.",
    anim: { bubble: "Je me vois d'en haut…", fx: "ghost" }, prio: 5, refs: ["blanke2002", "blanke2004"] },
  { id: "tpj_vest", zone: "tpj", side: "any", kind: "subj", freq: "possible", icon: "🎈",
    name: "Flottement, sensation de chute",
    desc: "Impression d'être soulevé, de flotter ou de tomber (illusion vestibulaire).",
    anim: { bubble: "Je flotte…" }, prio: 2, refs: ["blanke2004"] },

  /* ---------------- Auditif ---------------- */
  { id: "au_elem", zone: "auditory", side: "any", kind: "subj", freq: "typique", icon: "🔔",
    name: "Bourdonnement, sifflement",
    desc: "Bruit simple (sifflement, cloche, moteur), souvent perçu du côté {Cm}. Origine : cortex auditif primaire (gyrus de Heschl).",
    anim: { bubble: "Un sifflement à {C}…", fx: "sound" }, prio: 5, refs: ["penfield1963", "florindo2006"] },
  { id: "au_complex", zone: "auditory", side: "any", kind: "subj", freq: "possible", icon: "🎵",
    name: "Musique ou voix entendues",
    desc: "Une mélodie, une chanson connue ou des voix : les régions auditives associatives fabriquent des perceptions élaborées.",
    anim: { bubble: "J'entends une chanson…", fx: "music" }, prio: 4, refs: ["penfield1963"] },
  { id: "au_illus", zone: "auditory", side: "any", kind: "subj", freq: "rare", icon: "🔊",
    name: "Illusions auditives",
    desc: "Les sons paraissent plus forts, plus lointains, déformés ou répétés en écho.",
    anim: { bubble: "Les sons sont bizarres…" }, prio: 2, refs: ["florindo2006"] },

  /* ---------------- Temporal latéral ---------------- */
  { id: "tl_exper", zone: "temporal", side: "any", kind: "subj", freq: "possible", icon: "🎞️",
    name: "Souvenir revécu",
    desc: "Une scène du passé est revécue avec une vivacité de rêve : un lieu, une musique, une conversation (phénomène « expérientiel »).",
    anim: { bubble: "Je revois la maison de mon enfance…" }, prio: 3, refs: ["penfield1963", "gloor1982"] },
  { id: "tl_visual", zone: "temporal", side: "any", kind: "subj", freq: "rare", icon: "👥",
    name: "Hallucinations visuelles complexes",
    desc: "Personnages, visages ou scènes entières (jonction temporo-occipitale).",
    anim: { bubble: "Il y a quelqu'un là…" }, prio: 2, refs: ["penfield1963"] },
  { id: "tl_aphasia", zone: "temporal", side: "dom", kind: "obj", freq: "typique", icon: "❓",
    name: "Aphasie ictale",
    desc: "La personne ne comprend plus ce qu'on lui dit ou produit des mots déformés. Une aphasie pendant ou juste après la crise oriente vers l'hémisphère dominant.",
    anim: { mouth: "talk", says: "Le… la… chapotin ?" }, prio: 5, refs: ["gabr1989", "loddenkemper2005"] },
  { id: "tl_speech", zone: "temporal", side: "nondom", kind: "obj", freq: "possible", icon: "💬",
    name: "Parole préservée",
    desc: "La personne continue à parler de façon compréhensible pendant la crise : argument pour une origine dans l'hémisphère non dominant.",
    anim: { mouth: "talk", says: "Attends… ça recommence…" }, prio: 2, refs: ["gabr1989"] },
  { id: "tl_sing", zone: "temporal", side: "nondom", kind: "obj", freq: "rare", icon: "🎤",
    name: "Se met à chanter (chant ictal)",
    desc: "La personne chante ou fredonne une mélodie, parfois en tapant des mains. Rare, décrit surtout dans des crises temporales droites (non dominantes), parfois frontales.",
    anim: { mouth: "sing", says: "♪ La la laaa ♪", arms: "clap" }, prio: 6, refs: ["doherty2002", "meierkord1991"] },
  { id: "tl_spit", zone: "temporal", side: "nondom", kind: "obj", freq: "rare", icon: "🤢",
    name: "Crachats, vomissements",
    desc: "Signes digestifs pendant la crise, plutôt rapportés dans les crises temporales non dominantes.",
    anim: { skin: "pale" }, prio: 1, refs: ["kramer1988", "loddenkemper2005"] },

  /* ---------------- Occipital ---------------- */
  { id: "oc_elem", zone: "occipital", side: "any", kind: "subj", freq: "typique", icon: "🔴",
    name: "Ronds lumineux colorés",
    desc: "Cercles ou taches colorés qui clignotent ou se déplacent dans le champ visuel {Cm}, de quelques secondes à 1-2 minutes.",
    anim: { bubble: "Des ronds colorés à {C}…", fx: "visual" }, prio: 6, refs: ["panayiotopoulos1999", "taylor2003"] },
  { id: "oc_blind", zone: "occipital", side: "any", kind: "subj", freq: "possible", icon: "⬛",
    name: "Cécité transitoire",
    desc: "Perte de la vision dans le champ visuel {Cm}, ou complète si les deux côtés sont pris.",
    anim: { bubble: "Je ne vois plus rien à {C}" }, prio: 3, refs: ["taylor2003"] },
  { id: "oc_eyes", zone: "occipital", side: "any", kind: "obj", freq: "possible", icon: "👀",
    name: "Clignements, déviation des yeux",
    desc: "Battements rapides des paupières, yeux qui dévient vers la {C}, nystagmus.",
    anim: { eyes: "devC" }, prio: 3, refs: ["taylor2003"] },
  { id: "oc_headache", zone: "occipital", side: "any", kind: "subj", freq: "possible", icon: "🤕",
    name: "Céphalée, nausées",
    desc: "Maux de tête pendant ou après la crise : d'où les confusions fréquentes avec la migraine.",
    anim: {}, prio: 1, refs: ["panayiotopoulos1999"] },

  /* ---------------- Insula ---------------- */
  { id: "in_taste", zone: "insula", side: "any", kind: "subj", freq: "typique", icon: "👅",
    name: "Goût anormal",
    desc: "Goût métallique, amer ou acide, souvent désagréable. Très évocateur d'une origine insulo-operculaire.",
    anim: { bubble: "Un goût métallique…", mouth: "grimace" }, prio: 5, refs: ["isnard2004"] },
  { id: "in_throat", zone: "insula", side: "any", kind: "subj", freq: "typique", icon: "😣",
    name: "Gorge serrée, étouffement",
    desc: "Constriction de la gorge, impression de manquer d'air, alors que la respiration est en réalité normale.",
    anim: { bubble: "J'étouffe…", armI: "throat" }, prio: 4, refs: ["isnard2004"] },
  { id: "in_pain", zone: "insula", side: "any", kind: "subj", freq: "possible", icon: "🔥",
    name: "Chaleur, picotements, douleur",
    desc: "Sensations désagréables voire douloureuses, du côté {Cm} ou sur une large surface (insula postérieure).",
    anim: { fxC: "tingle" }, prio: 2, refs: ["isnard2004"] },
  { id: "in_ecstasy", zone: "insula", side: "any", kind: "subj", freq: "rare", icon: "🌟",
    name: "Extase",
    desc: "Bien-être intense, sentiment de clarté absolue et d'harmonie avec le monde. Attribuée à l'insula antérieure dorsale. Dostoïevski a décrit de telles crises.",
    anim: { bubble: "Une plénitude absolue…", mouth: "smile", fx: "glow" }, prio: 4, refs: ["picard2014", "gschwind2016"] },
  { id: "in_auto", zone: "insula", side: "any", kind: "obj", freq: "possible", icon: "❤️",
    name: "Signes végétatifs",
    desc: "Rougeur, cœur qui s'accélère, salivation, nausées.",
    anim: { skin: "flush" }, prio: 2, refs: ["isnard2004"] },

  /* ---------------- Cingulaire ---------------- */
  { id: "cg_hyper", zone: "cingulate", side: "any", kind: "obj", freq: "typique", icon: "🌀",
    name: "Agitation avec mimique de peur",
    desc: "Comportements moteurs intenses avec expression de frayeur (cingulaire antérieur), proches des crises préfrontales.",
    anim: { body: "hypermotor", mouth: "scream", eyes: "wide" }, prio: 5, refs: ["bonini2014"] },
  { id: "cg_laugh", zone: "cingulate", side: "any", kind: "obj", freq: "rare", icon: "😐",
    name: "Rire sans joie",
    desc: "Rire mécanique, sans émotion, décrit dans des crises cingulaires antérieures.",
    anim: { mouth: "laugh", says: "Ha. Ha. Ha." }, prio: 2, refs: ["glossary2022"] },

  /* ---------------- Hippocampe ---------------- */
  { id: "hc_deja", zone: "hippocampus", side: "any", kind: "subj", freq: "typique", icon: "🔁",
    name: "Déjà-vu / jamais-vu",
    desc: "Impression intense d'avoir déjà vécu l'instant présent, ou au contraire que tout est étranger. La stimulation du cortex rhinal le reproduit.",
    anim: { bubble: "J'ai déjà vécu ce moment…" }, prio: 5, refs: ["bartolomei2004", "gloor1982"] },
  { id: "hc_epig", zone: "hippocampus", side: "any", kind: "subj", freq: "typique", icon: "⬆️",
    name: "Sensation qui monte du ventre",
    desc: "Gêne, chaleur ou « boule » qui part de l'estomac et remonte vers la gorge : l'aura la plus fréquente de l'épilepsie temporale mésiale.",
    anim: { bubble: "Ça monte du ventre…" }, prio: 4, refs: ["henkel2002", "blair2012"] },
  { id: "hc_stare", zone: "hippocampus", side: "any", kind: "obj", freq: "typique", icon: "😶", aware: "impaired",
    name: "Rupture de contact, regard fixe",
    desc: "La personne s'arrête, le regard dans le vide, ne répond plus. Elle ne s'en souviendra pas.",
    anim: { eyes: "blank", body: "still" }, prio: 6, refs: ["blair2012", "blumenfeld2012"] },
  { id: "hc_oral", zone: "hippocampus", side: "any", kind: "obj", freq: "typique", icon: "👄",
    name: "Mâchonnement (automatismes oraux)",
    desc: "Mâchonnement, claquement des lèvres, déglutitions répétées.",
    anim: { mouth: "chew" }, prio: 6, refs: ["blair2012"] },
  { id: "hc_manual", zone: "hippocampus", side: "any", kind: "obj", freq: "typique", icon: "🖐️",
    name: "Une main tripote, l'autre se fige",
    desc: "La main {I} tripote les vêtements (automatismes) tandis que la main {C} se fige dans une posture tordue (dystonie) : un signe de latéralisation fiable.",
    anim: { armI: "fumble", armC: "dystonic" }, prio: 5, refs: ["kotagal1989", "loddenkemper2005"] },

  /* ---------------- Amygdale ---------------- */
  { id: "am_fear", zone: "amygdala", side: "any", kind: "subj", freq: "typique", icon: "😨",
    name: "Peur soudaine",
    desc: "Angoisse intense, sans objet, qui surgit de nulle part.",
    anim: { bubble: "Une peur terrible, sans raison…", mouth: "fear", eyes: "wide" }, prio: 5, refs: ["biraben2001", "gloor1982"] },
  { id: "am_smell", zone: "amygdala", side: "any", kind: "subj", freq: "possible", icon: "👃",
    name: "Odeur désagréable",
    desc: "Odeur de brûlé, de caoutchouc, de pourri, que personne d'autre ne sent (crises dites « uncinées »).",
    anim: { bubble: "Ça sent le brûlé…" }, prio: 3, refs: ["chen2003"] },
  { id: "am_auto", zone: "amygdala", side: "any", kind: "obj", freq: "typique", icon: "💓",
    name: "Pâleur, palpitations",
    desc: "Pâleur ou rougeur, cœur qui s'accélère, pupilles dilatées, chair de poule.",
    anim: { skin: "pale" }, prio: 2, refs: ["blair2012", "biraben2001"] },

  /* ---------------- Hypothalamus ---------------- */
  { id: "hy_gelastic", zone: "hypothalamus", side: "any", kind: "obj", freq: "typique", icon: "😆",
    name: "Rire immotivé (crise gélastique)",
    desc: "Accès de rire bref, mécanique, sans gaieté, souvent plusieurs fois par jour, débutant dans la petite enfance. Cause classique : hamartome hypothalamique.",
    anim: { mouth: "laugh", says: "Hihihi !" }, prio: 7, refs: ["kerrigan2005", "berkovic2003"] },
  { id: "hy_dacrystic", zone: "hypothalamus", side: "any", kind: "obj", freq: "rare", icon: "😢",
    name: "Pleurs immotivés (crise dacrystique)",
    desc: "Pleurs sans tristesse. Associés au rire, ils orientent vers un hamartome hypothalamique.",
    anim: { mouth: "cry", tears: true, says: "Snif…" }, prio: 2, refs: ["luciano1993"] }
];

/* Crises généralisées : d'emblée dans les deux hémisphères. */
const GENERALIZED = {
  absence: {
    name: "Absence typique", icon: "⏸️", duration: 10,
    ilae: "Crise généralisée · absence",
    who: "Surtout l'enfant (4-10 ans), jusqu'à des dizaines par jour.",
    anim: { eyes: "blankBlink", body: "still", head: "tilt" },
    eeg: "absence",
    symptoms: [
      { kind: "obj", icon: "⏸️", name: "Arrêt brutal de l'activité", desc: "L'enfant s'interrompt au milieu d'une phrase ou d'un geste, 5 à 15 secondes.", refs: ["ilae2025", "glossary2022"] },
      { kind: "obj", icon: "😶", name: "Regard vide, paupières qui battent", desc: "Fixité du regard, clignements rythmiques discrets.", refs: ["glossary2022"] },
      { kind: "obj", icon: "▶️", name: "Reprise immédiate", desc: "Reprise de l'activité comme si rien ne s'était passé, sans confusion. Souvent prise pour de la rêverie.", refs: ["blumenfeld2005"] },
      { kind: "subj", icon: "🕳️", name: "Trou noir", desc: "Aucun souvenir de l'épisode : la conscience est suspendue. Le réseau thalamo-cortical oscille à ~3 Hz (pointes-ondes).", refs: ["blumenfeld2005", "blumenfeld2012"] }
    ]
  },
  gtc: {
    name: "Tonico-clonique généralisée", icon: "⚡", duration: 14,
    ilae: "Crise généralisée · tonico-clonique",
    who: "La « grande crise », la plus connue du public.",
    eeg: "gtc",
    symptoms: [
      { kind: "obj", icon: "🌑", name: "Perte de conscience immédiate", desc: "Sans aura : la décharge envahit d'emblée les deux hémisphères.", refs: ["ilae2025", "blumenfeld2012"] },
      { kind: "obj", icon: "📢", name: "Cri initial et chute", desc: "L'air chassé par la contraction du thorax produit un cri ; la personne tombe.", refs: ["glossary2022"] },
      { kind: "obj", icon: "🧱", name: "Phase tonique (10-20 s)", desc: "Raidissement de tout le corps, respiration bloquée, lèvres qui bleuissent.", refs: ["glossary2022"] },
      { kind: "obj", icon: "⚡", name: "Phase clonique (~1 min)", desc: "Secousses rythmiques des quatre membres qui ralentissent puis s'arrêtent. Morsure du bord de la langue, perte d'urine possibles.", refs: ["glossary2022"] },
      { kind: "subj", icon: "🕳️", name: "Aucun souvenir", desc: "La personne ne garde aucun souvenir de la crise.", refs: ["blumenfeld2012"] }
    ]
  },
  myoclonic: {
    name: "Myoclonique", icon: "💥", duration: 7,
    ilae: "Crise généralisée · myoclonique",
    who: "Typique de l'épilepsie myoclonique juvénile (adolescent, au réveil).",
    anim: { body: "myoclonic" },
    eeg: "myoclonic",
    symptoms: [
      { kind: "obj", icon: "💥", name: "Secousses brèves des deux bras", desc: "Sursauts très brefs, comme une décharge électrique : la personne lâche sa tasse ou sa brosse à dents.", refs: ["ilae2025", "glossary2022"] },
      { kind: "subj", icon: "👁️", name: "Conscience préservée", desc: "Les secousses sont si brèves que la conscience n'a pas le temps d'être interrompue.", refs: ["glossary2022"] }
    ]
  },
  atonic: {
    name: "Atonique", icon: "⬇️", duration: 6,
    ilae: "Crise généralisée · atonique",
    who: "Surtout dans des épilepsies sévères de l'enfant (ex. syndrome de Lennox-Gastaut).",
    anim: { body: "atonic" },
    eeg: "myoclonic",
    symptoms: [
      { kind: "obj", icon: "⬇️", name: "Perte brutale du tonus", desc: "La tête tombe ou tout le corps s'effondre d'un coup (« drop attack »), avec un risque de blessure.", refs: ["ilae2025", "glossary2022"] },
      { kind: "obj", icon: "↩️", name: "Récupération rapide", desc: "La personne se relève en quelques secondes.", refs: ["glossary2022"] }
    ]
  }
};

/* Signes post-critiques, déclenchés en fin de crise selon les zones touchées. */
const POSTICTAL = [
  { id: "post_sleep", when: "gtc", icon: "😴", name: "Sommeil, confusion, courbatures",
    desc: "Après une crise tonico-clonique : respiration bruyante, sommeil profond, puis confusion, maux de tête et courbatures pendant des heures.",
    anim: { eyes: "closed", says: "Zzz…" }, prio: 9, refs: ["glossary2022"] },
  { id: "post_todd", zone: "motor", icon: "🦾", name: "Paralysie de Todd",
    desc: "Faiblesse transitoire du côté {Cm} (minutes à heures) : la zone motrice est « épuisée » après la décharge.",
    anim: { armC: "limp" }, prio: 6, refs: ["gallmetzer2004"] },
  { id: "post_aphasia", zone: ["temporal", "broca"], side: "dom", icon: "❓", name: "Aphasie post-critique",
    desc: "Difficulté à trouver ses mots ou à comprendre pendant quelques minutes : signe en faveur de l'hémisphère dominant.",
    anim: { says: "Je… euh… le… truc…" }, prio: 5, refs: ["gabr1989", "loddenkemper2005"] },
  { id: "post_nose", zone: ["hippocampus", "amygdala", "temporal"], icon: "👃", name: "Se frotte le nez",
    desc: "Juste après une crise temporale, la personne s'essuie souvent le nez avec la main {I} — un petit signe de latéralisation connu.",
    anim: { armI: "nose" }, prio: 3, refs: ["loddenkemper2005"] },
  { id: "post_conf", zone: ["hippocampus", "amygdala"], icon: "😵‍💫", name: "Confusion et amnésie",
    desc: "Désorientation de quelques minutes ; aucun souvenir de la phase de rupture de contact.",
    anim: { eyes: "blank", says: "Où suis-je ?" }, prio: 4, refs: ["blair2012"] },
  { id: "post_head", zone: "occipital", icon: "🤕", name: "Mal de tête",
    desc: "Céphalée post-critique fréquente après les crises occipitales.",
    anim: { says: "J'ai mal à la tête…" }, prio: 2, refs: ["panayiotopoulos1999"] }
];

/* Scénarios guidés. */
const PRESETS = [
  { id: "mtle", name: "Épilepsie temporale mésiale", icon: "🧠", foci: ["L:hippocampus"],
    blurb: "La plus fréquente des épilepsies focales de l'adulte. Aura (déjà-vu, sensation montant du ventre), puis rupture de contact avec mâchonnements. Lancez la propagation pour voir l'évolution." },
  { id: "jackson", name: "Marche jacksonienne", icon: "⚡", foci: ["L:motor"], extra: ["m_march"],
    blurb: "Cortex moteur gauche → secousses à DROITE, conscience préservée. Puis paralysie de Todd en fin de crise." },
  { id: "fencing", name: "Posture de l'escrimeur", icon: "🤺", foci: ["R:sma"],
    blurb: "Aire motrice supplémentaire droite : le bras gauche se tend, la tête le suit. La personne reste consciente." },
  { id: "sing", name: "Se met à chanter", icon: "🎤", foci: ["R:temporal"], only: ["tl_sing", "tl_speech"],
    blurb: "Rare : chant ictal dans une crise temporale non dominante (droite chez la plupart des gens)." },
  { id: "obe", name: "Sortie du corps", icon: "👻", foci: ["R:tpj"],
    blurb: "Jonction temporo-pariétale droite : la personne se voit d'en haut." },
  { id: "visual", name: "Hallucinations visuelles", icon: "🔴", foci: ["L:occipital"],
    blurb: "Cortex occipital gauche → ronds colorés dans le champ visuel DROIT." },
  { id: "taste", name: "Goût étrange & étouffement", icon: "👅", foci: ["L:insula"],
    blurb: "Insula : goût métallique, gorge serrée, conscience préservée." },
  { id: "ecstasy", name: "Crise extatique", icon: "🌟", foci: ["R:insula"], only: ["in_ecstasy"],
    blurb: "Très rare : plénitude et clarté absolue. Attribuée à l'insula antérieure dorsale." },
  { id: "fear", name: "Peur & odeur de brûlé", icon: "😨", foci: ["R:amygdala"], extra: ["am_smell"],
    blurb: "Amygdale : peur sans objet, odeur désagréable, pâleur." },
  { id: "gelastic", name: "Rire immotivé", icon: "😆", foci: ["M:hypothalamus"],
    blurb: "Crise gélastique : rire sans joie, typique de l'hamartome hypothalamique de l'enfant." },
  { id: "frontal", name: "Crise frontale nocturne", icon: "🌀", foci: ["R:prefrontal"],
    blurb: "Agitation hypermotrice spectaculaire, brève, souvent la nuit." }
];

/* Références (détails et discussion dans LITTERATURE.md). */
const pm = (q) => "https://pubmed.ncbi.nlm.nih.gov/?term=" + encodeURIComponent(q);
const REFS = {
  ilae2017: { short: "Fisher et al., 2017", full: "Fisher RS, Cross JH, French JA, et al. Operational classification of seizure types by the International League Against Epilepsy. Epilepsia 2017;58(4):522-530.", url: pm("Operational classification of seizure types by the International League Against Epilepsy Fisher 2017") },
  ilae2025: { short: "Beniczky et al., 2025 (ILAE)", full: "Beniczky S, Trinka E, Wirrell E, et al. Updated classification of epileptic seizures: Position paper of the International League Against Epilepsy. Epilepsia 2025;66(6):1804-1823.", url: "https://pubmed.ncbi.nlm.nih.gov/40264351/" },
  glossary2022: { short: "Beniczky et al., 2022 (glossaire ILAE)", full: "Beniczky S, Tatum WO, Blumenfeld H, et al. Seizure semiology: ILAE glossary of terms and their significance. Epileptic Disord 2022;24(3):447-495.", url: pm("Seizure semiology: ILAE glossary of terms and their significance") },
  tufenkjian2012: { short: "Tufenkjian & Lüders, 2012", full: "Tufenkjian K, Lüders HO. Seizure semiology: its value and limitations in localizing the epileptogenic zone. J Clin Neurol 2012;8(4):243-250.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3540282/" },
  blair2012: { short: "Blair, 2012", full: "Blair RDG. Temporal lobe epilepsy semiology. Epilepsy Res Treat 2012;2012:751510.", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3420439/" },
  loddenkemper2005: { short: "Loddenkemper & Kotagal, 2005", full: "Loddenkemper T, Kotagal P. Lateralizing signs during seizures in focal epilepsy. Epilepsy Behav 2005;7(1):1-17.", url: pm("Lateralizing signs during seizures in focal epilepsy Loddenkemper Kotagal") },
  penfield1950: { short: "Penfield & Rasmussen, 1950", full: "Penfield W, Rasmussen T. The Cerebral Cortex of Man: A Clinical Study of Localization of Function. New York: Macmillan, 1950.", url: "https://en.wikipedia.org/wiki/Cortical_homunculus" },
  penfield1954: { short: "Penfield & Jasper, 1954", full: "Penfield W, Jasper H. Epilepsy and the Functional Anatomy of the Human Brain. Boston: Little, Brown, 1954.", url: "https://en.wikipedia.org/wiki/Wilder_Penfield" },
  penfield1963: { short: "Penfield & Perot, 1963", full: "Penfield W, Perot P. The brain's record of auditory and visual experience: a final summary and discussion. Brain 1963;86:595-696.", url: pm("The brain's record of auditory and visual experience Penfield Perot") },
  jackson1870: { short: "Jackson, 1870", full: "Jackson JH. A study of convulsions. Trans St Andrews Med Grad Assoc 1870;3:162-204.", url: "https://en.wikipedia.org/wiki/Jacksonian_seizure" },
  wyllie1986: { short: "Wyllie et al., 1986", full: "Wyllie E, Lüders H, Morris HH, et al. The lateralizing significance of versive head and eye movements during epileptic seizures. Neurology 1986;36(5):606-611.", url: pm("lateralizing significance of versive head and eye movements during epileptic seizures") },
  morris1988: { short: "Morris et al., 1988", full: "Morris HH, Dinner DS, Lüders H, et al. Supplementary motor seizures: clinical and electroencephalographic findings. Neurology 1988;38(7):1075-1082.", url: pm("Supplementary motor seizures: clinical and electroencephalographic findings") },
  fried1998: { short: "Fried et al., 1998", full: "Fried I, Wilson CL, MacDonald KA, Behnke EJ. Electric current stimulates laughter. Nature 1998;391:650.", url: pm("Electric current stimulates laughter Fried") },
  bonini2014: { short: "Bonini et al., 2014", full: "Bonini F, McGonigal A, Trébuchon A, et al. Frontal lobe seizures: from clinical semiology to localization. Epilepsia 2014;55(2):264-277.", url: pm("Frontal lobe seizures: from clinical semiology to localization") },
  rheims2008: { short: "Rheims et al., 2008", full: "Rheims S, Ryvlin P, Scherer C, et al. Analysis of clinical patterns and underlying epileptogenic zones of hypermotor seizures. Epilepsia 2008;49(12):2030-2040.", url: pm("Analysis of clinical patterns and underlying epileptogenic zones of hypermotor seizures") },
  salanova1995: { short: "Salanova et al., 1995", full: "Salanova V, Andermann F, Rasmussen T, et al. Parietal lobe epilepsy. Clinical manifestations and outcome in 82 patients treated surgically between 1929 and 1988. Brain 1995;118:607-627.", url: pm("Parietal lobe epilepsy clinical manifestations and outcome in 82 patients") },
  blanke2002: { short: "Blanke et al., 2002", full: "Blanke O, Ortigue S, Landis T, Seeck M. Stimulating illusory own-body perceptions. Nature 2002;419:269-270.", url: pm("Stimulating illusory own-body perceptions") },
  blanke2004: { short: "Blanke et al., 2004", full: "Blanke O, Landis T, Spinelli L, Seeck M. Out-of-body experience and autoscopy of neurological origin. Brain 2004;127:243-258.", url: "https://pubmed.ncbi.nlm.nih.gov/14662516/" },
  florindo2006: { short: "Florindo et al., 2006", full: "Florindo I, Bisulli F, Pittau F, et al. Lateralizing value of the auditory aura in partial seizures. Epilepsia 2006;47(Suppl 5):68-72.", url: pm("Lateralizing value of the auditory aura in partial seizures") },
  gloor1982: { short: "Gloor et al., 1982", full: "Gloor P, Olivier A, Quesney LF, et al. The role of the limbic system in experiential phenomena of temporal lobe epilepsy. Ann Neurol 1982;12(2):129-144.", url: pm("role of the limbic system in experiential phenomena of temporal lobe epilepsy") },
  bartolomei2004: { short: "Bartolomei et al., 2004", full: "Bartolomei F, Barbeau E, Gavaret M, et al. Cortical stimulation study of the role of rhinal cortex in déjà vu and reminiscence of memories. Neurology 2004;63(5):858-864.", url: pm("Cortical stimulation study of the role of rhinal cortex in deja vu") },
  henkel2002: { short: "Henkel et al., 2002", full: "Henkel A, Noachtar S, Pfänder M, Lüders HO. The localizing value of the abdominal aura and its evolution. Neurology 2002;58(2):271-276.", url: pm("localizing value of the abdominal aura and its evolution") },
  kotagal1989: { short: "Kotagal et al., 1989", full: "Kotagal P, Lüders H, Morris HH, et al. Dystonic posturing in complex partial seizures of temporal lobe onset: a new lateralizing sign. Neurology 1989;39(2):196-201.", url: pm("Dystonic posturing in complex partial seizures of temporal lobe onset") },
  gabr1989: { short: "Gabr et al., 1989", full: "Gabr M, Lüders H, Dinner D, Morris H, Wyllie E. Speech manifestations in lateralization of temporal lobe seizures. Ann Neurol 1989;25(1):82-87.", url: pm("Speech manifestations in lateralization of temporal lobe seizures") },
  doherty2002: { short: "Doherty et al., 2002", full: "Doherty MJ, Wilensky AJ, Holmes MD, et al. Singing seizures. Neurology 2002;59(9):1435-1438.", url: pm("Singing seizures Doherty Neurology 2002") },
  meierkord1991: { short: "Meierkord & Shorvon, 1991", full: "Meierkord H, Shorvon S. Cas clinique de chant ictal dans une épilepsie temporale droite. J Neurol Neurosurg Psychiatry, 1991 (voir lien PMC).", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1014693/" },
  kramer1988: { short: "Kramer et al., 1988", full: "Kramer RE, Lüders H, Goldstick LP, et al. Ictus emeticus: an electroclinical analysis. Neurology 1988;38(7):1048-1052.", url: pm("Ictus emeticus: an electroclinical analysis") },
  panayiotopoulos1999: { short: "Panayiotopoulos, 1999", full: "Panayiotopoulos CP. Elementary visual hallucinations, blindness, and headache in idiopathic occipital epilepsy: differentiation from migraine. J Neurol Neurosurg Psychiatry 1999;66(4):536-540.", url: pm("Elementary visual hallucinations, blindness, and headache in idiopathic occipital epilepsy") },
  taylor2003: { short: "Taylor et al., 2003", full: "Taylor I, Scheffer IE, Berkovic SF. Occipital epilepsies: identification of specific and newly recognized syndromes. Brain 2003;126:753-769.", url: pm("Occipital epilepsies: identification of specific and newly recognized syndromes") },
  isnard2004: { short: "Isnard et al., 2004", full: "Isnard J, Guénot M, Sindou M, Mauguière F. Clinical manifestations of insular lobe seizures: a stereo-electroencephalographic study. Epilepsia 2004;45(9):1079-1090.", url: pm("Clinical manifestations of insular lobe seizures: a stereo-electroencephalographic study") },
  picard2014: { short: "Picard & Kurth, 2014", full: "Picard F, Kurth F. Ictal alterations of consciousness during ecstatic seizures. Epilepsy Behav 2014;30:58-61.", url: pm("Ictal alterations of consciousness during ecstatic seizures") },
  gschwind2016: { short: "Gschwind & Picard, 2016", full: "Gschwind M, Picard F. Ecstatic epileptic seizures: a glimpse into the multiple roles of the insula. Front Behav Neurosci 2016;10:21.", url: "https://www.frontiersin.org/articles/10.3389/fnbeh.2016.00021/full" },
  biraben2001: { short: "Biraben et al., 2001", full: "Biraben A, Taussig D, Thomas P, et al. Fear as the main feature of epileptic seizures. J Neurol Neurosurg Psychiatry 2001;70(2):186-191.", url: pm("Fear as the main feature of epileptic seizures") },
  chen2003: { short: "Chen et al., 2003", full: "Chen C, Shih YH, Yen DJ, et al. Olfactory auras in patients with temporal lobe epilepsy. Epilepsia 2003;44(2):257-260.", url: pm("Olfactory auras in patients with temporal lobe epilepsy") },
  kerrigan2005: { short: "Kerrigan et al., 2005", full: "Kerrigan JF, Ng YT, Chung S, Rekate HL. The hypothalamic hamartoma: a model of subcortical epileptogenesis and encephalopathy. Semin Pediatr Neurol 2005;12(2):119-131.", url: pm("hypothalamic hamartoma: a model of subcortical epileptogenesis and encephalopathy") },
  berkovic2003: { short: "Berkovic et al., 2003", full: "Berkovic SF, Arzimanoglou A, Kuzniecky R, et al. Hypothalamic hamartoma and seizures: a treatable epileptic encephalopathy. Epilepsia 2003;44(7):969-973.", url: pm("Hypothalamic hamartoma and seizures: a treatable epileptic encephalopathy") },
  luciano1993: { short: "Luciano et al., 1993", full: "Luciano D, Devinsky O, Perrine K. Crying seizures. Neurology 1993;43(10):2113-2117.", url: pm("Crying seizures Luciano Devinsky") },
  blumenfeld2005: { short: "Blumenfeld, 2005", full: "Blumenfeld H. Cellular and network mechanisms of spike-wave seizures. Epilepsia 2005;46(Suppl 9):21-33.", url: pm("Cellular and network mechanisms of spike-wave seizures") },
  blumenfeld2012: { short: "Blumenfeld, 2012", full: "Blumenfeld H. Impaired consciousness in epilepsy. Lancet Neurol 2012;11(9):814-826.", url: pm("Impaired consciousness in epilepsy Blumenfeld Lancet Neurol") },
  gallmetzer2004: { short: "Gallmetzer et al., 2004", full: "Gallmetzer P, Leutmezer F, Serles W, et al. Postictal paresis in focal epilepsies — incidence, duration, and causes. Neurology 2004;62(12):2160-2164.", url: pm("Postictal paresis in focal epilepsies incidence, duration, and causes") }
};
