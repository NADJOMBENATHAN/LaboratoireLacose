const {
  addGroupe,
  fetchGroupeByNomNiveauSemestre,
  fetchGroupeById,
  fetchAllGroupe,
  fetchGroupesDisponibles,
  countGroupe,
  modifyGroupe,
  deleteGroupe,
  assignerEnseignant,
  integrerGroupe,
  retirerEtudiantDuGroupe,
  fetchGroupesByEnseignant,
  countGroupesByEnseignant,
  fetchEtudiantsDuGroupe,
  countEtudiantsDuGroupe,
  fetchStatistiquesGroupe,
} = require("../services/groupeService");
const { fetchUserById } = require("../services/userService");
const { createNotification } = require("../services/notificationService");
const {
  BadRequest,
  NotFound,
  Forbidden,
  Conflict,
} = require("../utils/appError");

// Vérifie que l'utilisateur courant est bien l'enseignant responsable du groupe (ou un admin)
const verifierResponsableGroupe = (groupe, user) => {
  if (user.role === "ADMINISTRATEUR") return;
  if (user.role === "ENSEIGNANT" && groupe.enseignantId === user.id) return;
  throw new Forbidden("Vous n'êtes pas responsable de ce groupe");
};

// Créer un groupe pédagogique (Administrateur)
module.exports.createGroupe = async (req, res, next) => {
  try {
    const { nom, niveauFormation, semestre, enseignantId } = req.body;
    const administrateurId = req.user.id;

    const enseignant = await fetchUserById(enseignantId);
    if (!enseignant) {
      throw new NotFound("Enseignant introuvable");
    }
    if (enseignant.role !== "ENSEIGNANT") {
      throw new BadRequest(
        "L'utilisateur assigné comme responsable doit avoir le rôle enseignant",
      );
    }

    const groupeExistant = await fetchGroupeByNomNiveauSemestre(
      nom,
      niveauFormation,
      semestre,
    );
    if (groupeExistant) {
      throw new Conflict(
        "Un groupe portant ce nom existe déjà pour ce niveau et ce semestre",
      );
    }

    const groupe = await addGroupe(
      nom,
      niveauFormation,
      semestre,
      administrateurId,
      enseignantId,
    );

    res.status(201).json({
      success: true,
      groupe: groupe,
      message: "Groupe créé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter le détail d'un groupe (Administrateur, enseignant responsable, étudiant membre)
module.exports.getGroupeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    const { role, id: userId } = req.user;
    const estEnseignantResponsable = groupe.enseignantId === userId;
    const estMembre = groupe.etudiants.some((e) => e.id === userId);

    if (role !== "ADMINISTRATEUR" && !estEnseignantResponsable && !estMembre) {
      throw new Forbidden("Vous n'avez pas accès à ce groupe");
    }

    res.status(200).json({
      success: true,
      groupe: groupe,
      message: "Groupe trouvé",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les groupes disponibles pour l'utilisateur connecté, avec indication de son
// appartenance à chacun (tout utilisateur authentifié — sert notamment aux étudiants
// pour parcourir les groupes et les rejoindre)
module.exports.getGroupesDisponibles = async (req, res, next) => {
  try {
    const groupes = await fetchGroupesDisponibles(req.user.id);

    const groupesExposes = groupes.map(({ etudiants, ...groupe }) => ({
      ...groupe,
      estMembre: etudiants.length > 0,
    }));

    res.status(200).json({
      success: true,
      groupes: groupesExposes,
      message: "Liste des groupes disponibles récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Lister tous les groupes, avec pagination et filtres (Administrateur)
module.exports.getAllGroupes = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, niveauFormation, semestre } = req.query;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (Number.isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequest(
        "Le paramètre page doit être un nombre entier positif",
      );
    }
    if (Number.isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequest(
        "Le paramètre limit doit être un nombre entier compris entre 1 et 100",
      );
    }

    const filtres = {};
    if (niveauFormation) filtres.niveauFormation = niveauFormation;
    if (semestre) filtres.semestre = semestre;

    const [groupes, total] = await Promise.all([
      fetchAllGroupe(pageNumber, limitNumber, filtres),
      countGroupe(filtres),
    ]);

    res.status(200).json({
      success: true,
      groupes: groupes,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des groupes récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Modifier un groupe (Administrateur)
module.exports.updateGroupe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nom, niveauFormation, semestre } = req.body;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    const donnees = {};
    if (nom !== undefined) donnees.nom = nom;
    if (niveauFormation !== undefined)
      donnees.niveauFormation = niveauFormation;
    if (semestre !== undefined) donnees.semestre = semestre;

    if (nom || niveauFormation || semestre) {
      const nomFinal = nom ?? groupe.nom;
      const niveauFinal = niveauFormation ?? groupe.niveauFormation;
      const semestreFinal = semestre ?? groupe.semestre;

      const groupeExistant = await fetchGroupeByNomNiveauSemestre(
        nomFinal,
        niveauFinal,
        semestreFinal,
      );
      if (groupeExistant && groupeExistant.id !== id) {
        throw new Conflict(
          "Un groupe portant ce nom existe déjà pour ce niveau et ce semestre",
        );
      }
    }

    const groupeModifie = await modifyGroupe(id, donnees);

    res.status(200).json({
      success: true,
      groupe: groupeModifie,
      message: "Groupe modifié avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer un groupe (Administrateur)
module.exports.removeGroupe = async (req, res, next) => {
  try {
    const { id } = req.params;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    await deleteGroupe(id);

    res.status(200).json({
      success: true,
      message: "Groupe supprimé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Assigner un enseignant responsable à un groupe (Administrateur)
module.exports.assignerEnseignantResponsable = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { enseignantId } = req.body;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    const enseignant = await fetchUserById(enseignantId);
    if (!enseignant) {
      throw new NotFound("Enseignant introuvable");
    }
    if (enseignant.role !== "ENSEIGNANT") {
      throw new BadRequest(
        "L'utilisateur assigné comme responsable doit avoir le rôle enseignant",
      );
    }

    if (groupe.enseignantId === enseignantId) {
      throw new Conflict("Cet enseignant est déjà responsable de ce groupe");
    }

    const groupeModifie = await assignerEnseignant(id, enseignantId);

    res.status(200).json({
      success: true,
      groupe: groupeModifie,
      message: "Enseignant responsable assigné avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Rejoindre un groupe (Étudiant)
module.exports.rejoindreGroupe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const etudiantId = req.user.id;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    const dejaMembre = groupe.etudiants.some((e) => e.id === etudiantId);
    if (dejaMembre) {
      throw new Conflict("Vous êtes déjà membre de ce groupe");
    }

    const groupeModifie = await integrerGroupe(id, etudiantId);

    res.status(200).json({
      success: true,
      groupe: groupeModifie,
      message: "Vous avez rejoint le groupe avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Quitter un groupe (Étudiant)
module.exports.quitterGroupe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const etudiantId = req.user.id;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    const estMembre = groupe.etudiants.some((e) => e.id === etudiantId);
    if (!estMembre) {
      throw new BadRequest("Vous n'êtes pas membre de ce groupe");
    }

    await retirerEtudiantDuGroupe(id, etudiantId);

    res.status(200).json({
      success: true,
      message: "Vous avez quitté le groupe avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Retirer un étudiant d'un groupe (Enseignant responsable ou Administrateur) : l'étudiant
// retiré reçoit une notification expliquant le motif de son retrait.
module.exports.retirerEtudiant = async (req, res, next) => {
  try {
    const { id, etudiantId } = req.params;
    const { motif } = req.body;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    verifierResponsableGroupe(groupe, req.user);

    const etudiant = await fetchUserById(etudiantId);
    if (!etudiant) {
      throw new NotFound("Étudiant introuvable");
    }

    const estMembre = groupe.etudiants.some((e) => e.id === etudiantId);
    if (!estMembre) {
      throw new NotFound("Cet étudiant ne fait pas partie de ce groupe");
    }

    await retirerEtudiantDuGroupe(id, etudiantId);

    const messageNotification = motif
      ? `Vous avez été retiré du groupe "${groupe.nom}". Motif : ${motif}`
      : `Vous avez été retiré du groupe "${groupe.nom}".`;
    await createNotification(messageNotification, etudiantId);

    res.status(200).json({
      success: true,
      message: "Étudiant retiré du groupe avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les étudiants d'un groupe (Enseignant responsable, Administrateur, ou étudiant membre du groupe)
module.exports.getEtudiantsDuGroupe = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (Number.isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequest(
        "Le paramètre page doit être un nombre entier positif",
      );
    }
    if (Number.isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequest(
        "Le paramètre limit doit être un nombre entier compris entre 1 et 100",
      );
    }

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    const { role, id: userId } = req.user;
    const estEnseignantResponsable = groupe.enseignantId === userId;
    const estMembre = groupe.etudiants.some((e) => e.id === userId);
    if (role !== "ADMINISTRATEUR" && !estEnseignantResponsable && !estMembre) {
      throw new Forbidden("Vous n'avez pas accès à ce groupe");
    }

    const [etudiants, total] = await Promise.all([
      fetchEtudiantsDuGroupe(id, pageNumber, limitNumber),
      countEtudiantsDuGroupe(id),
    ]);

    res.status(200).json({
      success: true,
      etudiants: etudiants,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des étudiants du groupe récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les groupes gérés par l'enseignant connecté (Enseignant)
module.exports.getGroupesGeres = async (req, res, next) => {
  try {
    const enseignantId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (Number.isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequest(
        "Le paramètre page doit être un nombre entier positif",
      );
    }
    if (Number.isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequest(
        "Le paramètre limit doit être un nombre entier compris entre 1 et 100",
      );
    }

    const [groupes, total] = await Promise.all([
      fetchGroupesByEnseignant(enseignantId, pageNumber, limitNumber),
      countGroupesByEnseignant(enseignantId),
    ]);

    res.status(200).json({
      success: true,
      groupes: groupes,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste de vos groupes gérés récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter les statistiques d'un groupe (Enseignant responsable ou Administrateur)
module.exports.getStatistiquesGroupe = async (req, res, next) => {
  try {
    const { id } = req.params;

    const groupe = await fetchGroupeById(id);
    if (!groupe) {
      throw new NotFound("Groupe non trouvé");
    }

    verifierResponsableGroupe(groupe, req.user);

    const statistiques = await fetchStatistiquesGroupe(id);

    res.status(200).json({
      success: true,
      statistiques: statistiques,
      message: "Statistiques du groupe récupérées avec succès",
    });
  } catch (error) {
    next(error);
  }
};
