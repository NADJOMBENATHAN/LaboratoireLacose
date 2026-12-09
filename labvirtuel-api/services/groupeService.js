const { Groupe } = require("../prisma/DBInit");
const {
  fetchTentativesReferenceParEtudiants,
  fetchStatistiquesParTPPourGroupe,
} = require("./tentativeService");

const inclusionEnseignant = {
  select: { id: true, nom: true, prenom: true, email: true },
};
const inclusionAdministrateur = {
  select: { id: true, nom: true, prenom: true, email: true },
};
const inclusionEtudiants = {
  select: { id: true, nom: true, prenom: true, email: true },
};

// Créer un groupe pédagogique
module.exports.addGroupe = async (
  nom,
  niveauFormation,
  semestre,
  administrateurId,
  enseignantId
) => {
  return await Groupe.create({
    data: {
      nom: nom,
      niveauFormation: niveauFormation,
      semestre: semestre,
      administrateurId: administrateurId,
      enseignantId: enseignantId,
    },
    include: {
      enseignant: inclusionEnseignant,
      administrateur: inclusionAdministrateur,
    },
  });
};

// Vérifier l'existence d'un groupe portant le même nom, niveau et semestre
module.exports.fetchGroupeByNomNiveauSemestre = async (
  nom,
  niveauFormation,
  semestre
) => {
  return await Groupe.findFirst({
    where: {
      nom: nom,
      niveauFormation: niveauFormation,
      semestre: semestre,
    },
  });
};

// Récupérer un groupe par son id, avec son enseignant, son administrateur et ses étudiants
module.exports.fetchGroupeById = async (groupeId) => {
  return await Groupe.findUnique({
    where: {
      id: groupeId,
    },
    include: {
      enseignant: inclusionEnseignant,
      administrateur: inclusionAdministrateur,
      etudiants: inclusionEtudiants,
    },
  });
};

// Récupérer tous les groupes avec pagination et filtres optionnels
module.exports.fetchAllGroupe = async (page, limit, filtres = {}) => {
  const skip = (page - 1) * limit;
  return await Groupe.findMany({
    skip: skip,
    take: limit,
    where: filtres,
    include: {
      enseignant: inclusionEnseignant,
      _count: { select: { etudiants: true } },
    },
    orderBy: { nom: "asc" },
  });
};

// Lister tous les groupes avec, pour chaque groupe, si l'utilisateur en fait déjà partie
// (utilisé par les étudiants pour parcourir les groupes qu'ils peuvent rejoindre)
module.exports.fetchGroupesDisponibles = async (utilisateurId) => {
  return await Groupe.findMany({
    include: {
      enseignant: inclusionEnseignant,
      _count: { select: { etudiants: true } },
      etudiants: { where: { id: utilisateurId }, select: { id: true } },
    },
    orderBy: { nom: "asc" },
  });
};

// Compter le nombre total de groupes correspondant aux filtres (pour la pagination)
module.exports.countGroupe = async (filtres = {}) => {
  return await Groupe.count({ where: filtres });
};

// Modifier les informations d'un groupe (nom, niveau, semestre)
module.exports.modifyGroupe = async (groupeId, donnees) => {
  return await Groupe.update({
    where: {
      id: groupeId,
    },
    data: donnees,
    include: {
      enseignant: inclusionEnseignant,
    },
  });
};

// Supprimer un groupe
module.exports.deleteGroupe = async (groupeId) => {
  return await Groupe.delete({
    where: {
      id: groupeId,
    },
  });
};

// Assigner un enseignant responsable à un groupe
module.exports.assignerEnseignant = async (groupeId, enseignantId) => {
  return await Groupe.update({
    where: {
      id: groupeId,
    },
    data: {
      enseignantId: enseignantId,
    },
    include: {
      enseignant: inclusionEnseignant,
    },
  });
};

// Ajouter un étudiant à un groupe (rejoindre un groupe)
module.exports.integrerGroupe = async (groupeId, etudiantId) => {
  return await Groupe.update({
    where: {
      id: groupeId,
    },
    data: {
      etudiants: {
        connect: {
          id: etudiantId,
        },
      },
    },
    include: {
      etudiants: inclusionEtudiants,
    },
  });
};

// Retirer un étudiant d'un groupe (quitter un groupe / retrait par un enseignant ou un admin)
module.exports.retirerEtudiantDuGroupe = async (groupeId, etudiantId) => {
  return await Groupe.update({
    where: {
      id: groupeId,
    },
    data: {
      etudiants: {
        disconnect: {
          id: etudiantId,
        },
      },
    },
  });
};

// Lister les groupes gérés par un enseignant, avec pagination
module.exports.fetchGroupesByEnseignant = async (enseignantId, page, limit) => {
  const skip = (page - 1) * limit;
  return await Groupe.findMany({
    where: { enseignantId: enseignantId },
    skip: skip,
    take: limit,
    include: {
      _count: { select: { etudiants: true } },
    },
    orderBy: { nom: "asc" },
  });
};

// Compter les groupes gérés par un enseignant (pour la pagination)
module.exports.countGroupesByEnseignant = async (enseignantId) => {
  return await Groupe.count({ where: { enseignantId: enseignantId } });
};

// Lister les étudiants d'un groupe, avec pagination
module.exports.fetchEtudiantsDuGroupe = async (groupeId, page, limit) => {
  const groupe = await Groupe.findUnique({
    where: { id: groupeId },
    select: {
      etudiants: {
        skip: (page - 1) * limit,
        take: limit,
        select: { id: true, nom: true, prenom: true, email: true },
      },
    },
  });
  return groupe ? groupe.etudiants : [];
};

// Compter les étudiants d'un groupe
module.exports.countEtudiantsDuGroupe = async (groupeId) => {
  const groupe = await Groupe.findUnique({
    where: { id: groupeId },
    include: { _count: { select: { etudiants: true } } },
  });
  return groupe ? groupe._count.etudiants : 0;
};

// Vérifier qu'un étudiant fait partie d'un groupe géré par un enseignant donné
module.exports.estEtudiantDansGroupeEnseignant = async (enseignantId, etudiantId) => {
  const groupe = await Groupe.findFirst({
    where: {
      enseignantId: enseignantId,
      etudiants: { some: { id: etudiantId } },
    },
    select: { id: true },
  });
  return !!groupe;
};

// Calculer les statistiques d'un groupe : effectif et performances des étudiants,
// sur la base de la tentative de référence de chacun (la plus récente tentative
// soumise pour chaque TP tenté), afin de ne pas fausser les statistiques avec les reprises
module.exports.fetchStatistiquesGroupe = async (groupeId) => {
  const groupe = await Groupe.findUnique({
    where: { id: groupeId },
    include: { etudiants: { select: { id: true } } },
  });

  if (!groupe) {
    return null;
  }

  const etudiantIds = groupe.etudiants.map((etudiant) => etudiant.id);
  const nombreEtudiants = etudiantIds.length;

  if (nombreEtudiants === 0) {
    return {
      nombreEtudiants: 0,
      nombreTentativesReference: 0,
      nombreReussies: 0,
      tauxReussite: 0,
      noteMoyenne: 0,
      tauxParticipation: 0,
      statistiquesParTP: [],
    };
  }

  const [references, statistiquesParTP] = await Promise.all([
    fetchTentativesReferenceParEtudiants(etudiantIds),
    fetchStatistiquesParTPPourGroupe(etudiantIds),
  ]);
  const nombreTentativesReference = references.length;

  // Taux de participation global : proportion d'étudiants du groupe ayant validé
  // au moins une note officielle, tous TP confondus.
  const etudiantsAyantValide = new Set(references.map((r) => r.utilisateurId));
  const tauxParticipation = Number(
    ((etudiantsAyantValide.size / nombreEtudiants) * 100).toFixed(2)
  );

  if (nombreTentativesReference === 0) {
    return {
      nombreEtudiants: nombreEtudiants,
      nombreTentativesReference: 0,
      nombreReussies: 0,
      tauxReussite: 0,
      noteMoyenne: 0,
      tauxParticipation: 0,
      statistiquesParTP: statistiquesParTP,
    };
  }

  const nombreReussies = references.filter((reference) => reference.statutReussi === "REUSSI").length;
  const sommeNotes = references.reduce(
    (total, reference) => total + Number(reference.noteObtenue),
    0
  );

  return {
    nombreEtudiants: nombreEtudiants,
    nombreTentativesReference: nombreTentativesReference,
    nombreReussies: nombreReussies,
    tauxReussite: Number(
      ((nombreReussies / nombreTentativesReference) * 100).toFixed(2)
    ),
    noteMoyenne: Number((sommeNotes / nombreTentativesReference).toFixed(2)),
    tauxParticipation: tauxParticipation,
    statistiquesParTP: statistiquesParTP,
  };
};
