const {
  Equipement,
  Reactif,
  Reaction,
  TP,
  EtapeAttendue,
} = require("../prisma/DBInit");

const findOrCreateEquipement = async (nom, type, modele3D) => {
  const existant = await Equipement.findFirst({ where: { nom } });
  if (existant) return existant;
  return await Equipement.create({ data: { nom, type, modele3D } });
};

const findOrCreateReactif = async (nom, formule, etat, couleur) => {
  const existant = await Reactif.findFirst({ where: { formule } });
  if (existant) return existant;
  return await Reactif.create({ data: { nom, formule, etat, couleur } });
};

const findOrCreateReaction = async (
  equation,
  typeReaction,
  effetVisuel,
  reactifIds = [],
) => {
  const existante = await Reaction.findFirst({ where: { equation } });
  if (existante) return existante;
  return await Reaction.create({
    data: {
      equation,
      typeReaction,
      effetVisuel,
      reactifs: { connect: reactifIds.map((id) => ({ id })) },
    },
  });
};

const findOrCreateTP = async (
  titre,
  description,
  equipementIds = [],
  reactifIds = [],
  reactionIds = [],
) => {
  const existant = await TP.findFirst({ where: { titre } });
  if (existant) return existant;
  return await TP.create({
    data: {
      titre,
      description,
      equipements: { connect: equipementIds.map((id) => ({ id })) },
      reactifs: { connect: reactifIds.map((id) => ({ id })) },
      reactions: { connect: reactionIds.map((id) => ({ id })) },
    },
  });
};

// Définit la procédure de référence (étapes attendues, ordonnées) d'un TP,
const definirEtapesAttendues = async (tpId, etapes) => {
  const existantes = await EtapeAttendue.count({ where: { tpId } });
  if (existantes > 0) return;
  await EtapeAttendue.createMany({
    data: etapes.map((typeAction, index) => ({
      tpId,
      ordre: index + 1,
      typeAction,
    })),
  });
};

async function main() {
  console.log("Seed : équipements...");
  const eq = {};
  eq.buretteMohr = await findOrCreateEquipement(
    "Burette de Mohr (25 cm3)",
    "Verrerie de mesure jaugée à volume variable",
    "/models/equipements/burette-mohr.glb",
  );
  eq.pipetteGraduee = await findOrCreateEquipement(
    "Pipette graduée (10 cm3)",
    "Verrerie de mesure jaugée à volume variable",
    "/models/equipements/pipette-graduee.glb",
  );
  eq.pipetteJaugee = await findOrCreateEquipement(
    "Pipette jaugée (10 cm3)",
    "Verrerie de mesure jaugée à volume constant",
    "/models/equipements/pipette-jaugee.glb",
  );
  eq.fioleJaugee = await findOrCreateEquipement(
    "Fiole jaugée (100 cm3)",
    "Verrerie de mesure jaugée à volume constant",
    "/models/equipements/fiole-jaugee.glb",
  );
  eq.eprouvetteGraduee = await findOrCreateEquipement(
    "Éprouvette graduée",
    "Verrerie de mesure non jaugée",
    "/models/equipements/eprouvette-graduee.glb",
  );
  eq.becher = await findOrCreateEquipement(
    "Bécher",
    "Verrerie non jaugée",
    "/models/equipements/becher.glb",
  );
  eq.erlenmeyer = await findOrCreateEquipement(
    "Erlenmeyer",
    "Verrerie non jaugée",
    "/models/equipements/erlenmeyer.glb",
  );
  eq.statifPince = await findOrCreateEquipement(
    "Statif et pince",
    "Support de laboratoire",
    "/models/equipements/statif-pince.glb",
  );
  eq.entonnoir = await findOrCreateEquipement(
    "Entonnoir",
    "Accessoire de transvasement",
    "/models/equipements/entonnoir.glb",
  );
  eq.propipette = await findOrCreateEquipement(
    "Propipette",
    "Accessoire de prélèvement",
    "/models/equipements/propipette.glb",
  );
  eq.spatule = await findOrCreateEquipement(
    "Spatule",
    "Accessoire de prélèvement de solide",
    "/models/equipements/spatule.glb",
  );
  eq.balancePrecision = await findOrCreateEquipement(
    "Balance de précision (1/10000)",
    "Instrument de mesure",
    "/models/equipements/balance-precision.glb",
  );
  eq.ampouleDecanter = await findOrCreateEquipement(
    "Ampoule à décanter",
    "Verrerie d'extraction liquide/liquide",
    "/models/equipements/ampoule-decanter.glb",
  );
  eq.phMetre = await findOrCreateEquipement(
    "pH-mètre",
    "Instrument de mesure",
    "/models/equipements/ph-metre.glb",
  );

  console.log("Seed : réactifs...");
  const re = {};
  re.hcl = await findOrCreateReactif(
    "Acide chlorhydrique",
    "HCl",
    "AQUEUX",
    "Incolore",
  );
  re.h2so4 = await findOrCreateReactif(
    "Acide sulfurique",
    "H2SO4",
    "AQUEUX",
    "Incolore",
  );
  re.naoh = await findOrCreateReactif(
    "Hydroxyde de sodium (soude)",
    "NaOH",
    "AQUEUX",
    "Incolore",
  );
  re.ch3cooh = await findOrCreateReactif(
    "Acide acétique",
    "CH3COOH",
    "AQUEUX",
    "Incolore",
  );
  re.h3po4 = await findOrCreateReactif(
    "Acide phosphorique",
    "H3PO4",
    "AQUEUX",
    "Incolore",
  );
  re.nh3 = await findOrCreateReactif("Ammoniac", "NH3", "AQUEUX", "Incolore");
  re.kmno4 = await findOrCreateReactif(
    "Permanganate de potassium",
    "KMnO4",
    "AQUEUX",
    "Violet",
  );
  re.k2cr2o7 = await findOrCreateReactif(
    "Bichromate de potassium",
    "K2Cr2O7",
    "AQUEUX",
    "Orange",
  );
  re.feso4 = await findOrCreateReactif(
    "Sulfate de fer II heptahydraté (sel de Mohr)",
    "FeSO4.7H2O",
    "SOLIDE",
    "Vert pâle",
  );
  re.i2 = await findOrCreateReactif("Diiode", "I2", "AQUEUX", "Brun-jaune");
  re.na2s2o3 = await findOrCreateReactif(
    "Thiosulfate de sodium",
    "Na2S2O3",
    "AQUEUX",
    "Incolore",
  );
  re.naclo = await findOrCreateReactif(
    "Hypochlorite de sodium (eau de Javel)",
    "NaClO",
    "AQUEUX",
    "Incolore à légèrement jaune",
  );
  re.ki = await findOrCreateReactif(
    "Iodure de potassium",
    "KI",
    "AQUEUX",
    "Incolore",
  );
  re.acideBenzoique = await findOrCreateReactif(
    "Acide benzoïque",
    "C6H5COOH",
    "SOLIDE",
    "Blanc",
  );
  re.empoisAmidon = await findOrCreateReactif(
    "Empois d'amidon (indicateur)",
    "(C6H10O5)n",
    "AQUEUX",
    "Incolore",
  );
  re.phenolphtaleine = await findOrCreateReactif(
    "Phénolphtaléine (indicateur)",
    "C20H14O4",
    "AQUEUX",
    "Incolore (rose en milieu basique)",
  );
  re.bbt = await findOrCreateReactif(
    "Bleu de bromothymol (indicateur)",
    "C27H28Br2O5S",
    "AQUEUX",
    "Jaune (bleu en milieu basique)",
  );
  re.heliantine = await findOrCreateReactif(
    "Hélianthine (indicateur)",
    "C14H14N3NaO3S",
    "AQUEUX",
    "Rouge (jaune en milieu basique)",
  );
  re.diphenylamine = await findOrCreateReactif(
    "Diphénylamine sulfonate de baryum (indicateur)",
    "Ba(C12H10NSO3)2",
    "AQUEUX",
    "Incolore (violet à l'oxydation)",
  );

  console.log("Seed : réactions...");
  const ra = {};
  ra.acideBase = await findOrCreateReaction(
    "H+ + OH- -> H2O",
    "Acido-basique",
    "Virage de couleur de l'indicateur coloré au point d'équivalence",
    [re.hcl.id, re.h2so4.id, re.naoh.id, re.ch3cooh.id],
  );
  ra.permanganateFer = await findOrCreateReaction(
    "MnO4- + 8H+ + 5e- -> Mn2+ + 4H2O",
    "Oxydoréduction",
    "Apparition de la teinte violette persistante du permanganate en excès",
    [re.kmno4.id, re.feso4.id],
  );
  ra.bichromateFer = await findOrCreateReaction(
    "Cr2O7(2-) + 14H+ + 6e- -> 2Cr3+ + 7H2O",
    "Oxydoréduction",
    "Apparition de la teinte verte de l'ion Cr3+",
    [re.k2cr2o7.id, re.feso4.id, re.diphenylamine.id],
  );
  ra.iodeThiosulfate = await findOrCreateReaction(
    "I2 + 2S2O3(2-) -> 2I- + S4O6(2-)",
    "Oxydoréduction (iodométrie)",
    "Disparition de la coloration bleue formée par le complexe iode-amidon",
    [re.i2.id, re.na2s2o3.id, re.empoisAmidon.id],
  );
  ra.bunsenEtape1 = await findOrCreateReaction(
    "ClO- + 2H+ + 2I- -> Cl- + I2 + H2O",
    "Oxydoréduction (méthode Bunsen)",
    "Apparition de l'iode libre (coloration jaune-brune)",
    [re.naclo.id, re.ki.id, re.i2.id],
  );
  ra.retourAmmoniac = await findOrCreateReaction(
    "NH3 + H3O+ -> NH4+ + H2O",
    "Acido-basique (dosage en retour)",
    "Virage de couleur de l'indicateur coloré au point d'équivalence",
    [re.nh3.id, re.h2so4.id, re.naoh.id],
  );

  console.log("Seed : TP...");
  const tp1 = await findOrCreateTP(
    "TP N°1 - Dosages acido-basiques simples",
    "Détermination des titres (normalité, molarité et concentration massique) de solutions inconnues d'acides forts (HCl, H2SO4) et d'un acide faible (CH3COOH) par dosage avec une base forte (NaOH), à l'aide d'indicateurs colorés.",
    [
      eq.buretteMohr.id,
      eq.pipetteGraduee.id,
      eq.becher.id,
      eq.erlenmeyer.id,
      eq.statifPince.id,
    ],
    [
      re.hcl.id,
      re.h2so4.id,
      re.ch3cooh.id,
      re.naoh.id,
      re.phenolphtaleine.id,
      re.bbt.id,
      re.heliantine.id,
    ],
    [ra.acideBase.id],
  );
  // Procédure de référence du TP 1, utilisée pour la notation automatique des tentatives
  // (exemple démontrant le mécanisme ; à ajuster/compléter via PATCH /tp/:id/etapes)
  await definirEtapesAttendues(tp1.id, [
    "Prélever la solution d'acide inconnu à la pipette",
    "Transvaser la solution dans l'erlenmeyer",
    "Ajouter l'indicateur coloré",
    "Remplir la burette avec la solution de soude",
    "Faire le zéro de la burette",
    "Verser la soude jusqu'au changement de couleur",
    "Noter le volume de soude versé",
  ]);

  await findOrCreateTP(
    "TP N°2 - Dosage d'un mélange d'acides (H2SO4 et H3PO4)",
    "Détermination des titres de chaque acide d'un mélange H2SO4/H3PO4 par le choix convenable de deux indicateurs colorés.",
    [
      eq.buretteMohr.id,
      eq.pipetteGraduee.id,
      eq.becher.id,
      eq.erlenmeyer.id,
      eq.statifPince.id,
    ],
    [
      re.h2so4.id,
      re.h3po4.id,
      re.naoh.id,
      re.phenolphtaleine.id,
      re.heliantine.id,
    ],
    [ra.acideBase.id],
  );

  await findOrCreateTP(
    "TP N°3 - Préparation d'une solution étalon (solution centinormale d'acide chlorhydrique)",
    "Préparation par dilutions successives d'une solution centinormale S3 (N/125) d'acide chlorhydrique à partir d'une solution S1 (N/10), avec détermination du titre exact par dosage.",
    [
      eq.pipetteJaugee.id,
      eq.propipette.id,
      eq.fioleJaugee.id,
      eq.balancePrecision.id,
      eq.buretteMohr.id,
      eq.becher.id,
      eq.erlenmeyer.id,
    ],
    [re.hcl.id, re.naoh.id, re.phenolphtaleine.id],
    [ra.acideBase.id],
  );

  await findOrCreateTP(
    "TP N°4 - Dosage en retour d'une solution d'ammoniac",
    "Détermination du titre d'une solution volatile d'ammoniac par dosage en retour : ajout d'un excès d'acide sulfurique de titre connu, puis dosage de l'excès par la soude.",
    [
      eq.buretteMohr.id,
      eq.pipetteGraduee.id,
      eq.becher.id,
      eq.erlenmeyer.id,
      eq.statifPince.id,
    ],
    [re.nh3.id, re.h2so4.id, re.naoh.id, re.phenolphtaleine.id],
    [ra.retourAmmoniac.id],
  );

  const tp5 = await findOrCreateTP(
    "TP N°5 - Dosages d'oxydo-réduction (fer II, bichromate et dosages iodométriques)",
    "Partie I : détermination des titres d'une solution de fer II par dosage avec le permanganate de potassium et avec le bichromate de potassium. Partie II : dosage direct d'une solution d'iode et dosage en retour d'une solution de sulfure, par la méthode iodométrique (thiosulfate + empois d'amidon).",
    [
      eq.buretteMohr.id,
      eq.pipetteGraduee.id,
      eq.becher.id,
      eq.erlenmeyer.id,
      eq.statifPince.id,
    ],
    [
      re.kmno4.id,
      re.k2cr2o7.id,
      re.feso4.id,
      re.diphenylamine.id,
      re.i2.id,
      re.na2s2o3.id,
      re.empoisAmidon.id,
    ],
    [ra.permanganateFer.id, ra.bichromateFer.id, ra.iodeThiosulfate.id],
  );
  // Procédure de référence du TP 5 (Partie I : dosage du fer II par le permanganate)
  await definirEtapesAttendues(tp5.id, [
    "Faire une prise de solution de fer II acidifiée",
    "Remplir la burette avec la solution de permanganate",
    "Verser progressivement le permanganate en agitant",
    "Noter le volume versé à l'obtention de la teinte violette persistante",
  ]);

  await findOrCreateTP(
    "TP N°7 - Dosage de l'hypochlorite par la méthode de Bunsen",
    "Dosage d'une solution d'hypochlorite de sodium (eau de Javel) par une solution de thiosulfate, par l'intermédiaire d'une solution d'iodure en excès (méthode Bunsen).",
    [
      eq.buretteMohr.id,
      eq.pipetteGraduee.id,
      eq.becher.id,
      eq.erlenmeyer.id,
      eq.statifPince.id,
    ],
    [re.naclo.id, re.ki.id, re.na2s2o3.id, re.empoisAmidon.id],
    [ra.bunsenEtape1.id],
  );

  await findOrCreateTP(
    "TP N°8 - Extraction liquide/liquide de l'acide benzoïque",
    "Détermination du coefficient de partage de l'acide benzoïque entre l'eau et un solvant organique par extraction simple (1x10 mL) puis par extraction fractionnée (2x5 mL), avec dosage acido-basique des phases aqueuses.",
    [
      eq.ampouleDecanter.id,
      eq.buretteMohr.id,
      eq.pipetteGraduee.id,
      eq.becher.id,
      eq.erlenmeyer.id,
      eq.statifPince.id,
      eq.balancePrecision.id,
    ],
    [re.acideBenzoique.id, re.naoh.id, re.hcl.id, re.phenolphtaleine.id],
    [ra.acideBase.id],
  );

  console.log("Seed terminé avec succès.");
}

main()
  .catch((error) => {
    console.error("Erreur lors du seed :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    process.exit();
  });
