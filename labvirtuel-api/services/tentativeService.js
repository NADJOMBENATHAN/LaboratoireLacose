const { Tentative } = require("../prisma/DBInit");
const { SEUIL_REUSSITE } = require("../validation/tentativeValidation");
const { calculerNoteTentative } = require("../utils/grading");

const inclusionEtudiant = {
  select: { id: true, nom: true, prenom: true, email: true },
};
const inclusionTP = {
  select: { id: true, titre: true, description: true },
};
const inclusionElementsChoisis = {
  equipementsChoisis: { select: { id: true, nom: true, type: true } },
  reactifsChoisis: { select: { id: true, nom: true, formule: true } },
};

// Démarrer une nouvelle tentative sur un TP
module.exports.addTentative = async (utilisateurId, tpId) => {
  return await Tentative.create({
    data: {
      utilisateurId: utilisateurId,
      tpId: tpId,
      dateDebut: new Date(),
      noteObtenue: 0,
      statutReussi: "EN_COURS",
      estValide: false,
    },
    include: {
      tp: inclusionTP,
    },
  });
};

// Vérifier si l'étudiant a déjà une tentative en cours (non terminée) sur ce TP
module.exports.fetchTentativeEnCours = async (utilisateurId, tpId) => {
  return await Tentative.findFirst({
    where: {
      utilisateurId: utilisateurId,
      tpId: tpId,
      dateFin: null,
    },
  });
};

// Récupérer une tentative par son id, avec ses manipulations et les éléments choisis
module.exports.fetchTentativeById = async (tentativeId) => {
  return await Tentative.findUnique({
    where: {
      id: tentativeId,
    },
    include: {
      utilisateur: inclusionEtudiant,
      tp: inclusionTP,
      manipulations: { orderBy: { horodatage: "asc" } },
      ...inclusionElementsChoisis,
    },
  });
};

// Enregistrer les équipements et réactifs choisis par l'étudiant pour cette tentative
module.exports.setElementsTentative = async (tentativeId, equipementIds, reactifIds) => {
  return await Tentative.update({
    where: {
      id: tentativeId,
    },
    data: {
      equipementsChoisis: { set: equipementIds.map((id) => ({ id })) },
      reactifsChoisis: { set: reactifIds.map((id) => ({ id })) },
    },
    include: inclusionElementsChoisis,
  });
};

// Soumettre une tentative : calcule automatiquement la note en comparant les choix et les
// manipulations de l'étudiant aux éléments et à la procédure de référence définis pour le TP.
// La soumission ne valide PAS automatiquement la tentative : l'étudiant peut soumettre,
// consulter sa note, puis choisir de la valider (elle devient alors sa note officielle pour
// ce TP) ou de refaire une nouvelle tentative sans rien valider.
module.exports.soumettreTentative = async (tentativeId) => {
  const tentative = await Tentative.findUnique({
    where: { id: tentativeId },
    include: {
      equipementsChoisis: { select: { id: true } },
      reactifsChoisis: { select: { id: true } },
      manipulations: {
        orderBy: { horodatage: "asc" },
        select: { typeAction: true },
      },
      tp: {
        include: {
          equipements: { select: { id: true } },
          reactifs: { select: { id: true } },
          etapesAttendues: {
            orderBy: { ordre: "asc" },
            select: { typeAction: true },
          },
        },
      },
    },
  });

  // Extraire le score de simulation : 0/20 par défaut si la manipulation n'a pas été effectuée
  let scoreSimulation = 0;
  if (
    tentative.resultatSimulation &&
    typeof tentative.resultatSimulation === 'object' &&
    typeof tentative.resultatSimulation.score === 'number'
  ) {
    scoreSimulation = tentative.resultatSimulation.score;
  }

  const { noteObtenue, detail } = calculerNoteTentative({
    equipementsChoisisIds: tentative.equipementsChoisis.map((e) => e.id),
    equipementsAttendusIds: tentative.tp.equipements.map((e) => e.id),
    reactifsChoisisIds: tentative.reactifsChoisis.map((r) => r.id),
    reactifsAttendusIds: tentative.tp.reactifs.map((r) => r.id),
    actionsRealisees: tentative.manipulations.map((m) => m.typeAction),
    actionsAttendues: tentative.tp.etapesAttendues.map((e) => e.typeAction),
    scoreSimulation: scoreSimulation,
  });

  const reussi = noteObtenue >= SEUIL_REUSSITE;

  const tentativeMiseAJour = await Tentative.update({
    where: { id: tentativeId },
    data: {
      noteObtenue: noteObtenue,
      statutReussi: reussi ? "REUSSI" : "ECHEC",
      dateFin: new Date(),
    },
    include: {
      tp: inclusionTP,
    },
  });

  return { ...tentativeMiseAJour, detailNotation: detail };
};

// Valider une tentative soumise : elle devient la note officielle de l'étudiant pour ce TP,
// définitivement (le contrôleur refuse toute nouvelle validation dès qu'une tentative est
// déjà validée pour ce TP — une seule note comptera jamais).
module.exports.validerTentative = async (tentativeId) => {
  return await Tentative.update({
    where: { id: tentativeId },
    data: { estValide: true, dateValidation: new Date() },
    include: {
      tp: inclusionTP,
    },
  });
};

// Enregistrer les résultats de la simulation 3D pour une tentative en cours
module.exports.enregistrerResultatSimulation = async (tentativeId, resultatSimulation) => {
  return await Tentative.update({
    where: { id: tentativeId },
    data: {
      resultatSimulation: resultatSimulation,
      simulationComplete: true,
    },
    include: {
      tp: inclusionTP,
      ...inclusionElementsChoisis,
    },
  });
};

// Lister les tentatives d'un étudiant, avec pagination et filtre optionnel par TP
module.exports.fetchTentativesByEtudiant = async (
  utilisateurId,
  page,
  limit,
  filtres = {}
) => {
  const skip = (page - 1) * limit;
  return await Tentative.findMany({
    where: { utilisateurId: utilisateurId, ...filtres },
    skip: skip,
    take: limit,
    include: {
      tp: inclusionTP,
    },
    orderBy: { dateDebut: "desc" },
  });
};

// Compter les tentatives d'un étudiant (pour la pagination)
module.exports.countTentativesByEtudiant = async (utilisateurId, filtres = {}) => {
  return await Tentative.count({
    where: { utilisateurId: utilisateurId, ...filtres },
  });
};

// Récupérer, pour un ensemble d'étudiants, la tentative validée par chacun sur chaque TP
// (au plus une par étudiant et par TP — cf. validerTentative)
module.exports.fetchTentativesReferenceParEtudiants = async (utilisateurIds) => {
  return await Tentative.findMany({
    where: {
      utilisateurId: { in: utilisateurIds },
      estValide: true,
    },
    select: {
      id: true,
      utilisateurId: true,
      tpId: true,
      noteObtenue: true,
      statutReussi: true,
      estValide: true,
      dateDebut: true,
      dateFin: true,
    },
  });
};

// Récupérer la tentative validée d'un étudiant pour un TP donné (sa note officielle)
module.exports.fetchTentativeReference = async (utilisateurId, tpId) => {
  return await Tentative.findFirst({
    where: {
      utilisateurId: utilisateurId,
      tpId: tpId,
      estValide: true,
    },
    include: {
      tp: inclusionTP,
    },
  });
};

// Récupérer l'évolution des résultats d'un étudiant sur un TP, tentative après tentative
module.exports.fetchEvolutionTentatives = async (utilisateurId, tpId) => {
  return await Tentative.findMany({
    where: {
      utilisateurId: utilisateurId,
      tpId: tpId,
      dateFin: { not: null },
    },
    orderBy: { dateDebut: "asc" },
    select: {
      id: true,
      dateDebut: true,
      dateFin: true,
      noteObtenue: true,
      statutReussi: true,
      estValide: true,
    },
  });
};

// Calculer, pour un ensemble d'étudiants (typiquement les membres d'un groupe), les
// statistiques détaillées de chaque TP qu'ils ont tenté : nombre de tentatives soumises,
// nombre de participants, nombre de notes validées, taux de réussite et moyenne (sur les
// notes validées). Sert au tableau de bord statistique de l'enseignant.
module.exports.fetchStatistiquesParTPPourGroupe = async (etudiantIds) => {
  if (etudiantIds.length === 0) return [];

  const tentatives = await Tentative.findMany({
    where: { utilisateurId: { in: etudiantIds }, dateFin: { not: null } },
    select: {
      utilisateurId: true,
      tpId: true,
      estValide: true,
      statutReussi: true,
      noteObtenue: true,
      tp: { select: { titre: true } },
    },
  });

  const parTP = new Map();
  for (const t of tentatives) {
    if (!parTP.has(t.tpId)) {
      parTP.set(t.tpId, { tpId: t.tpId, titre: t.tp.titre, tentatives: [] });
    }
    parTP.get(t.tpId).tentatives.push(t);
  }

  return Array.from(parTP.values()).map(({ tpId, titre, tentatives }) => {
    const participants = new Set(tentatives.map((t) => t.utilisateurId));
    const validees = tentatives.filter((t) => t.estValide);
    const reussies = validees.filter((t) => t.statutReussi === "REUSSI");
    const sommeNotes = validees.reduce((total, t) => total + Number(t.noteObtenue), 0);

    return {
      tpId: tpId,
      titre: titre,
      nombreTentatives: tentatives.length,
      nombreParticipants: participants.size,
      nombreValidees: validees.length,
      nombreReussies: reussies.length,
      tauxReussite:
        validees.length > 0 ? Number(((reussies.length / validees.length) * 100).toFixed(2)) : 0,
      noteMoyenne: validees.length > 0 ? Number((sommeNotes / validees.length).toFixed(2)) : 0,
      tauxParticipation: Number(((participants.size / etudiantIds.length) * 100).toFixed(2)),
    };
  });
};

// Calculer les statistiques d'un TP, tous étudiants confondus : nombre total de tentatives
// (tous essais soumis, y compris les reprises), nombre d'étudiants ayant participé, nombre
// d'étudiants ayant validé une note officielle, taux et moyenne calculés sur ces notes validées.
module.exports.fetchStatistiquesTP = async (tpId) => {
  const tentativesSoumises = await Tentative.findMany({
    where: { tpId: tpId, dateFin: { not: null } },
    select: { utilisateurId: true, estValide: true, statutReussi: true, noteObtenue: true },
  });

  const nombreTentatives = tentativesSoumises.length;
  const participantsUniques = new Set(tentativesSoumises.map((t) => t.utilisateurId));
  const nombreParticipants = participantsUniques.size;

  const tentativesValidees = tentativesSoumises.filter((t) => t.estValide);
  const nombreValidees = tentativesValidees.length;
  const nombreReussies = tentativesValidees.filter((t) => t.statutReussi === "REUSSI").length;

  const sommeNotes = tentativesValidees.reduce(
    (total, t) => total + Number(t.noteObtenue),
    0
  );

  return {
    nombreTentatives: nombreTentatives,
    nombreParticipants: nombreParticipants,
    nombreValidees: nombreValidees,
    nombreReussies: nombreReussies,
    tauxReussite:
      nombreValidees > 0
        ? Number(((nombreReussies / nombreValidees) * 100).toFixed(2))
        : 0,
    noteMoyenne:
      nombreValidees > 0 ? Number((sommeNotes / nombreValidees).toFixed(2)) : 0,
  };
};
