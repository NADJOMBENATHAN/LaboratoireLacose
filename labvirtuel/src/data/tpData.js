/**
 * Données partagées pour les simulations et les TP de chimie.
 * Centralise les réactifs, les groupes de TP, les variantes et les mappings.
 */

export const REAGENTS = {
  // Acides forts : teinte bleutée claire mais suffisamment saturée pour être visible
  hcl:          { name: "Solution d'acide chlorhydrique",          formula: "HCl (aq)",              color: 0xaad4f5, role: "Solution acide à doser" },
  h2so4:        { name: "Solution d'acide sulfurique",             formula: "H₂SO₄ (aq)",            color: 0x90c4ee, role: "Solution acide à doser" },
  h3po4:        { name: "Solution d'acide phosphorique",           formula: "H₃PO₄ (aq)",            color: 0x78b8e8, role: "Solution acide à doser" },
  // Acide acétique : vert d'eau clair
  ch3cooh:      { name: "Solution d'acide acétique",               formula: "CH₃COOH (aq)",          color: 0x90ddc0, role: "Solution acide à doser" },
  // Soude NaOH : bleu-gris perceptible
  naoh:         { name: "Solution de soude",                       formula: "NaOH · 0,1 N",          color: 0x7ab8e0, role: "Solution basique titrante" },
  // Ammoniac : jaune-verdâtre pâle bien visible
  nh3:          { name: "Solution d'ammoniac",                     formula: "NH₃ (aq)",              color: 0xb8e870, role: "Solution basique à doser" },
  // KMnO₄ : violet-pourpre intense (très caractéristique)
  kmno4:        { name: "Solution de permanganate",                formula: "KMnO₄ · 0,1 N",        color: 0x8800cc, role: "Solution oxydante titrante" },
  // Sel de Mohr Fe²⁺ : vert clair saturé
  fe2:          { name: "Solution de sel de Mohr",                 formula: "Fe²⁺ (aq)",             color: 0x50c878, role: "Solution réductrice à doser" },
  // Bichromate K₂Cr₂O₇ : orange vif
  k2cr2o7:      { name: "Solution de bichromate",                  formula: "K₂Cr₂O₇ (aq)",         color: 0xff5500, role: "Solution oxydante à doser" },
  // Iode I₂ : brun-acajou foncé bien visible
  i2:           { name: "Solution d'iode",                         formula: "I₂ (aq)",               color: 0x7a3000, role: "Solution oxydante à doser" },
  // Thiosulfate : bleu très pâle mais perceptible
  na2s2o3:      { name: "Solution de thiosulfate",                 formula: "Na₂S₂O₃ · 0,1 N",      color: 0x90c8e8, role: "Solution réductrice titrante" },
  // Eau de Javel NaOCl : jaune-vert bien visible
  naocl:        { name: "Solution d'eau de Javel",                 formula: "ClO⁻ (aq)",             color: 0xaadc50, role: "Solution oxydante à doser" },
  // Sulfure de sodium Na₂S : jaune-verdâtre trouble
  na2s:         { name: "Solution de sulfure de sodium",           formula: "Na₂S (aq)",             color: 0xb8d840, role: "Solution réductrice à doser (méthode indirecte)" },
  // Iodure de potassium KI : blanc-bleuté translucide
  ki:           { name: "Solution d'iodure de potassium",          formula: "KI · 100 g/L",          color: 0xc0d8f0, role: "Solution réductrice (excès)" },
  // Acide benzoïque : légèrement bleuté
  acideBenzoique:{ name: "Solution d'acide benzoïque",             formula: "C₆H₅COOH (aq)",        color: 0xb8d8f0, role: "Solution aqueuse à extraire" },
  // Éther : bleu pâle distinctif
  ether:        { name: "Éther diéthylique",                       formula: "(C₂H₅)₂O (liquide)",   color: 0xa0ccee, role: "Solvant organique" },
  // Phénolphtaléine : rosé très pâle (incolore en acide, repérable en flacon)
  phe:          { name: "Phénolphtaléine",                         formula: "Indicateur (8,2–9,8)",  color: 0xffb8d8, role: "Indicateur coloré" },
  // Bleu de bromothymol BBT : jaune-vert vif en flacon
  bbt:          { name: "Bleu de bromothymol",                     formula: "BBT (6,0–7,7)",         color: 0xccda00, role: "Indicateur coloré" },
  // Héliantine (méthylorange) : orange-rouge vif
  hel:          { name: "Héliantine",                              formula: "Méthylorange (3–4,5)",  color: 0xff7700, role: "Indicateur coloré" },
  // Empois d'amidon : blanc laiteux bleuté
  amidon:       { name: "Empois d'amidon",                         formula: "Indicateur redox",      color: 0x9ab8d8, role: "Indicateur coloré (iode)" },
  // Diphénylamine : jaune-crème perceptible
  diphenylamine:{ name: "Diphénylamine sulfonate de baryum",       formula: "Indicateur redox",      color: 0xddd890, role: "Indicateur coloré (bichromate)" },
};

export const SHELF_ORDER = [
  "hcl", "h2so4", "h3po4", "ch3cooh", "naoh", "nh3", "kmno4", "k2cr2o7",
  "fe2", "i2", "na2s2o3", "na2s", "naocl", "ki", "acideBenzoique", "ether",
  "phe", "bbt", "hel", "amidon", "diphenylamine",
];

export const TP_GROUPS = {
  tp1: {
    label: "TP1 · Dosages acido-basiques simples",
    badge: "TP1",
    variants: {
      tp1_hcl: {
        label: "Acide fort — HCl / NaOH",
        analyte: "hcl", titrant: "naoh",
        indicator: "phe", extra: [], container: "erlenmeyer", NB: 0.1, VA: 10, z: 1,
        molarMass: 36.46, nominalEq: 12.4,
        // HCl + phénolphtaléine : incolore → rose framboise vif à l'équivalence
        before: 0xf5f5f5, after: 0xff69b4,
        tStart: 0.97, tEnd: 1.01,
        desc: "Dosage colorimétrique d'un acide fort (HCl) par la soude, en présence de phénolphtaléine. Le virage incolore → rose signale l'équivalence.",
        selfIndicating: false,
      },
      tp1_h2so4: {
        label: "Acide fort — H₂SO₄ / NaOH",
        analyte: "h2so4", titrant: "naoh",
        indicator: "bbt", extra: [], container: "erlenmeyer", NB: 0.1, VA: 10, z: 2,
        molarMass: 98.08, nominalEq: 15.8,
        // H₂SO₄ + BBT : jaune vif (milieu acide) → bleu franc (milieu basique)
        before: 0xe8d800, after: 0x1a7fc4,
        tStart: 0.94, tEnd: 1.02,
        desc: "Dosage de l'acide sulfurique par la soude en présence de bleu de bromothymol (BBT). Virage jaune (milieu acide) → bleu (milieu basique).",
        selfIndicating: false,
      },
      tp1_ch3cooh: {
        label: "Acide faible — CH₃COOH / NaOH",
        analyte: "ch3cooh", titrant: "naoh",
        indicator: "phe", extra: [], container: "erlenmeyer", NB: 0.1, VA: 10, z: 1,
        molarMass: 60.05, nominalEq: 9.6,
        // CH₃COOH + phénolphtaléine : incolore → rose persistant
        before: 0xf5f5f5, after: 0xff69b4,
        tStart: 0.94, tEnd: 1.03,
        desc: "Dosage d'un acide faible par une base forte. Le sel formé est basique (8 ≤ pH ≤ 12) : la phénolphtaléine est l'indicateur adapté.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp1_hcl",
  },
  tp2: {
    label: "TP2 · Mélange d'acides",
    badge: "TP2",
    variants: {
      tp2_melange: {
        label: "H₂SO₄/H₃PO₄ / NaOH",
        analyte: "h2so4", titrant: "naoh",
        indicator: null, indicators: ["hel", "phe"],
        extra: [{ key: "h3po4", label: "Ajouter H₃PO₄ au mélange" }],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 2, molarMass: 98.08, nominalEq: 18.5,
        // Héliantine : orange-rouge → jaune (V1), puis phénolphtaléine jaune → rose (V2)
        // Le gradient global simule la transition héliantine puis phénolphtaléine
        before: 0xff6600, after: 0xff80c0,
        tStart: 0.48, tEnd: 1.02,
        desc: "Dosage d'un mélange H₂SO₄/H₃PO₄ avec les deux indicateurs colorés requis, ajoutés successivement : l'héliantine repère V₁ (neutralisation des acidités fortes : H₂SO₄ + la 1ʳᵉ acidité de H₃PO₄), puis la phénolphtaléine repère V₂ (2ᵉ acidité, faible, de H₃PO₄). Le simulateur affiche un virage global continu ; notez V₁ au premier changement de teinte et V₂ au second pour le calcul séparé des deux titres.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp2_melange",
  },
  tp3: {
    label: "TP3 · Solution étalon",
    badge: "TP3",
    variants: {
      tp3_etalon: {
        label: "HCl centinormale",
        analyte: "hcl", titrant: "naoh",
        indicator: "hel", extra: [], container: "erlenmeyer", NB: 0.008, VA: 10, z: 1,
        molarMass: 36.46, nominalEq: 12.5,
        // HCl + héliantine : rouge-orangé (milieu acide) → jaune-citron (milieu basique)
        before: 0xff4500, after: 0xffdd00,
        tStart: 0.93, tEnd: 1.01,
        desc: "Préparation d'une solution centinormale S3 (N/125) d'HCl à partir de l'acide commercial S0 (≈ 37 %, d = 1,18), via une solution S1 (N/10) puis une solution intermédiaire S2 (N/100) obtenues par dilutions successives en fiole jaugée. Le dosage simulé ici est le dosage de contrôle final permettant de vérifier le titre exact de S3.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp3_etalon",
  },
  tp4: {
    label: "TP4 · Dosage en retour",
    badge: "TP4",
    variants: {
      tp4_retour: {
        label: "NH₃ / H₂SO₄",
        analyte: "nh3", titrant: "naoh",
        indicator: "phe", extra: [{ key: "h2so4", label: "Ajouter rapidement 20 cm³ de H₂SO₄ 0,2 N en excès" }],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 1, molarMass: 17.03, nominalEq: 14.2,
        // NH₃ en excès acide + phénolphtaléine : incolore → rose à l'équivalence en retour
        before: 0xf5f5f5, after: 0xff69b4,
        tStart: 0.93, tEnd: 1.02,
        desc: "Dosage en retour d'une base volatile : l'ammoniac est d'abord neutralisé par un excès connu (20 cm³, 0,2 N) d'acide sulfurique, puis l'excès d'acide restant est dosé par la soude 0,1 N. La différence entre la quantité d'acide initiale et celle dosée en retour donne le titre de NH₃.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp4_retour",
  },
  tp5: {
    label: "TP5 · Dosages d'oxydo-réduction",
    badge: "TP5",
    variants: {
      tp5_perm: {
        label: "Fe²⁺ / KMnO₄",
        analyte: "fe2", titrant: "kmno4",
        indicator: null, extra: [{ key: "h2so4", label: "Acidifier avec H₂SO₄" }],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 1, molarMass: 55.85, nominalEq: 11.0,
        // Fe²⁺ vert clair → se décolore pendant la réaction (Fe³⁺ jaune pâle) → violet KMnO₄ en excès
        before: 0x8ad4a0, after: 0x9b30c8,
        tStart: 0.97, tEnd: 1.01,
        desc: "Dosage du fer(II) en milieu sulfurique par le permanganate. La réaction est auto-indicatrice : la teinte violet pâle persistante du permanganate en excès marque l'équivalence.",
        selfIndicating: true,
      },
      tp5_bichromate: {
        label: "K₂Cr₂O₇ / Fe²⁺",
        analyte: "k2cr2o7", titrant: "fe2",
        indicator: "diphenylamine", extra: [{ key: "h3po4", label: "Ajouter 1 cm³ d'acide phosphorique concentré" }],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 6, molarMass: 294.18, nominalEq: 9.8,
        // K₂Cr₂O₇ orange vif + diphénylamine (bleu-violet foncé avant eq) → vert Cr³⁺ franc à l'équivalence
        before: 0x5535a8, after: 0x3a8a35,
        tStart: 0.94, tEnd: 1.02,
        desc: "Dosage du bichromate à l'aide de la solution de Fe²⁺ précédemment titrée (partie 1). En milieu phosphorique et en présence de diphénylamine sulfonate de baryum, la teinte passe de l'incolore/orangé au vert lorsque tout le Cr(VI) est réduit en Cr(III), ce qui signale l'équivalence.",
        selfIndicating: false,
      },
      tp5_iodo: {
        label: "Iodométrie directe — I₂ / Thiosulfate",
        analyte: "i2", titrant: "na2s2o3",
        indicator: "amidon", extra: [], container: "erlenmeyer", NB: 0.1, VA: 10, z: 2,
        molarMass: 253.8, nominalEq: 13.5,
        // I₂ brun-foncé → avec amidon : bleu-noir intense → incolore/paille à l'équivalence
        before: 0x1a1a6e, after: 0xf5e8c0,
        tStart: 0.93, tEnd: 1.00,
        desc: "Dosage direct de l'iode par le thiosulfate (I₂ + 2 S₂O₃²⁻ → 2 I⁻ + S₄O₆²⁻). Ajouter l'empois d'amidon quand la solution devient jaune pâle : le complexe bleu disparaît exactement à l'équivalence.",
        selfIndicating: false,
      },
      tp5_sulfure: {
        label: "Iodométrie en retour — Na₂S / I₂ / Thiosulfate",
        analyte: "na2s", titrant: "na2s2o3",
        indicator: "amidon", extra: [{ key: "i2", label: "Ajouter 20 cm³ de solution d'iode titrée, en excès" }],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 2, molarMass: 78.04, nominalEq: 14.6,
        // I₂ en excès + amidon : bleu-noir intense → incolore/crème à l'équivalence
        before: 0x1a1a6e, after: 0xf0e8c8,
        tStart: 0.93, tEnd: 1.00,
        desc: "Dosage en retour du sulfure de sodium : l'échantillon réagit avec un excès connu (20 cm³) de solution d'iode titrée, puis l'iode restant en excès est dosé par le thiosulfate 0,1 N. Ajouter l'empois d'amidon quand la solution vire au jaune pâle ; le complexe bleu disparaît exactement à l'équivalence.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp5_perm",
  },
  tp7: {
    label: "TP7 · Hypochlorite",
    badge: "TP7",
    variants: {
      tp7_hypo: {
        label: "Eau de Javel (Bunsen)",
        analyte: "naocl", titrant: "na2s2o3",
        indicator: "amidon",
        extra: [
          { key: "ki", label: "Ajouter 20 cm³ de solution d'iodure (100 g/L), en excès" },
          { key: "ch3cooh", label: "Ajouter quelques gouttes d'acide acétique concentré" },
        ],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 2, molarMass: 74.44, nominalEq: 10.8,
        // NaOCl + KI + acide → I₂ libéré brun → + amidon : bleu-noir → incolore/crème à l'équivalence
        before: 0x182060, after: 0xf0ead8,
        tStart: 0.93, tEnd: 1.00,
        desc: "Méthode de Bunsen : l'hypochlorite libère l'iode à partir de l'iodure ajouté en excès, en milieu acidifié par l'acide acétique concentré. L'iode formé est ensuite dosé par le thiosulfate 0,1 N en présence d'empois d'amidon (ajouté quand la solution devient jaune pâle). Rappel : 1° chlorimétrique correspond à 3,17 g de chlore actif par litre d'eau de Javel.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp7_hypo",
  },
  tp8: {
    label: "TP8 · Extraction",
    badge: "TP8",
    variants: {
      tp8_extraction: {
        label: "Acide benzoïque",
        analyte: "acideBenzoique", titrant: "naoh",
        indicator: "phe", extra: [{ key: "ether", label: "Ajouter l'éther comme solvant" }],
        container: "erlenmeyer", NB: 0.1, VA: 10, z: 1, molarMass: 122.12, nominalEq: 8.2,
        // Phase aqueuse après extraction + phénolphtaléine : incolore → rose framboise
        before: 0xf0f8f0, after: 0xff69b4,
        tStart: 0.95, tEnd: 1.02,
        desc: "Extraction liquide/liquide de l'acide benzoïque entre l'eau et l'éther (ampoule à décanter). Après extraction (1×10 mL puis 2×5 mL de solvant), on dose la phase aqueuse restante par la soude (phénolphtaléine) pour en déduire, par différence avec la masse initiale, la masse extraite puis le coefficient de partage KD = (m₁/V_organique)/(m₂/V_aqueuse). Le simulateur reproduit ici le dosage final de la phase aqueuse par la soude.",
        selfIndicating: false,
      },
    },
    defaultVariant: "tp8_extraction",
  },
};

/**
 * Sélection spécifique de réactifs et d'équipements pour chaque variante de TP.
 * Utilisée par le simulateur 3D pour n'afficher que ce qui est nécessaire à ce TP.
 * reagentKeys : clés de REAGENTS à afficher sur la paillasse
 * equipmentKeys : identifiants des équipements 3D à afficher
 *   'burette' | 'stand' | 'erlenmeyer' | 'pipette' | 'balance' | 'cylinder' | 'funnel'
 */
export const TP_REAGENT_SELECTION = {
  // TP1 — Dosages acido-basiques simples
  tp1_hcl: {
    reagentKeys:   ['hcl', 'naoh', 'phe'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  tp1_h2so4: {
    reagentKeys:   ['h2so4', 'naoh', 'bbt'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  tp1_ch3cooh: {
    reagentKeys:   ['ch3cooh', 'naoh', 'phe'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  // TP2 — Mélange d'acides
  tp2_melange: {
    reagentKeys:   ['h2so4', 'h3po4', 'naoh', 'hel', 'phe'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  // TP3 — Solution étalon
  tp3_etalon: {
    reagentKeys:   ['hcl', 'naoh', 'hel'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette', 'cylinder'],
  },
  // TP4 — Dosage en retour
  tp4_retour: {
    reagentKeys:   ['nh3', 'h2so4', 'naoh', 'phe'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  // TP5 — Dosages d'oxydo-réduction
  tp5_perm: {
    reagentKeys:   ['fe2', 'kmno4', 'h2so4'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  tp5_bichromate: {
    reagentKeys:   ['k2cr2o7', 'fe2', 'h3po4', 'diphenylamine'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  tp5_iodo: {
    reagentKeys:   ['i2', 'na2s2o3', 'amidon'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  tp5_sulfure: {
    reagentKeys:   ['na2s', 'i2', 'na2s2o3', 'amidon'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  // TP7 — Hypochlorite (méthode de Bunsen)
  tp7_hypo: {
    reagentKeys:   ['naocl', 'ki', 'ch3cooh', 'na2s2o3', 'amidon'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette'],
  },
  // TP8 — Extraction liquide/liquide
  tp8_extraction: {
    reagentKeys:   ['acideBenzoique', 'ether', 'naoh', 'phe'],
    equipmentKeys: ['burette', 'stand', 'erlenmeyer', 'pipette', 'funnel'],
  },
};

// Dictionnaire plat de tous les TP et variantes
export const TPS = {};
Object.keys(TP_GROUPS).forEach((groupKey) => {
  const group = TP_GROUPS[groupKey];
  Object.keys(group.variants).forEach((variantKey) => {
    TPS[variantKey] = {
      ...group.variants[variantKey],
      label: `${group.label} — ${group.variants[variantKey].label}`,
      badge: group.badge,
    };
  });
});

// Mapping des libellés de TP de la base de données vers les clés de groupes de TP
export const TP_GROUP_MAPPING = {
  "TP N°1 - Dosages acido-basiques simples": "tp1",
  "TP N°2 - Dosage d'un mélange d'acides (H2SO4 et H3PO4)": "tp2",
  "TP N°3 - Préparation d'une solution étalon (HCl centinormale)": "tp3",
  "TP N°4 - Dosage en retour d'une solution d'ammoniac": "tp4",
  "TP N°5 - Dosages d'oxydo-réduction (fer II, bichromate, iode, sulfure)": "tp5",
  "TP N°7 - Dosage de l'hypochlorite par la méthode de Bunsen": "tp7",
  "TP N°8 - Extraction liquide/liquide de l'acide benzoïque": "tp8",
};

/**
 * Récupère la clé de groupe (ex: 'tp1') pour un titre donné de TP en base de données.
 * Tolérant aux variations de libellé ou aux modifications par les enseignants.
 */
export function getChemLabGroupKey(tpTitre) {
  if (!tpTitre) return "tp1";
  if (TP_GROUP_MAPPING[tpTitre]) return TP_GROUP_MAPPING[tpTitre];

  const lower = tpTitre.toLowerCase();
  if (lower.includes("tp n°1") || lower.includes("tp 1") || lower.includes("tp1") || lower.includes("acido-basique")) return "tp1";
  if (lower.includes("tp n°2") || lower.includes("tp 2") || lower.includes("tp2") || lower.includes("mélange") || lower.includes("melange")) return "tp2";
  if (lower.includes("tp n°3") || lower.includes("tp 3") || lower.includes("tp3") || lower.includes("étalon") || lower.includes("etalon")) return "tp3";
  if (lower.includes("tp n°4") || lower.includes("tp 4") || lower.includes("tp4") || lower.includes("ammoniac") || lower.includes("retour")) return "tp4";
  if (lower.includes("tp n°5") || lower.includes("tp 5") || lower.includes("tp5") || lower.includes("oxydo") || lower.includes("redox")) return "tp5";
  if (lower.includes("tp n°7") || lower.includes("tp 7") || lower.includes("tp7") || lower.includes("hypochlorite") || lower.includes("javel") || lower.includes("bunsen")) return "tp7";
  if (lower.includes("tp n°8") || lower.includes("tp 8") || lower.includes("tp8") || lower.includes("extraction") || lower.includes("benzoïque") || lower.includes("benzoique")) return "tp8";

  return "tp1";
}

/**
 * Retourne la variante par défaut pour un groupe donné.
 */
export function getDefaultVariant(groupKey) {
  return TP_GROUPS[groupKey]?.defaultVariant || "tp1_hcl";
}

/**
 * Retourne la liste des variantes pour un groupe donné sous format { key, label }.
 */
export function getGroupVariants(groupKey) {
  const group = TP_GROUPS[groupKey];
  if (!group || !group.variants) return [];
  return Object.entries(group.variants).map(([key, v]) => ({
    key,
    label: v.label,
  }));
}
