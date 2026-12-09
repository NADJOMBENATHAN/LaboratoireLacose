const {
  createGroupe,
  getGroupeById,
  getAllGroupes,
  getGroupesDisponibles,
  updateGroupe,
  removeGroupe,
  assignerEnseignantResponsable,
  rejoindreGroupe,
  quitterGroupe,
  retirerEtudiant,
  getEtudiantsDuGroupe,
  getGroupesGeres,
  getStatistiquesGroupe,
} = require("../controllers/groupeController");

const {
  authorizeAccess,
  authorizeAdmin,
  authorizeEtudiant,
  authorizeRoles,
} = require("../middleware/handleCurrentUser");

const {
  validateGroupe,
  validateModifyGroupe,
  validateAssignerEnseignant,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// ---- Routes réservées à l'administrateur ----

// Créer un groupe pédagogique
router.post("/", authorizeAccess, authorizeAdmin, validateGroupe, createGroupe);

// Lister tous les groupes (pagination + filtres)
router.get("/", authorizeAccess, authorizeAdmin, getAllGroupes);

// Modifier un groupe
router.put(
  "/:id",
  authorizeAccess,
  authorizeAdmin,
  validateIdParam("id"),
  validateModifyGroupe,
  updateGroupe,
);

// Supprimer un groupe
router.delete(
  "/:id",
  authorizeAccess,
  authorizeAdmin,
  validateIdParam("id"),
  removeGroupe,
);

// Assigner un enseignant responsable à un groupe
router.patch(
  "/:id/enseignant",
  authorizeAccess,
  authorizeAdmin,
  validateIdParam("id"),
  validateAssignerEnseignant,
  assignerEnseignantResponsable,
);

// Lister ses groupes gérés
router.get(
  "/enseignant/mes-groupes",
  authorizeAccess,
  authorizeRoles("ENSEIGNANT"),
  getGroupesGeres,
);

// Lister les groupes disponibles et savoir lesquels on a déjà rejoints (tout utilisateur authentifié)
router.get("/disponibles", authorizeAccess, getGroupesDisponibles);

// Rejoindre un groupe
router.post(
  "/:id/rejoindre",
  authorizeAccess,
  authorizeEtudiant,
  validateIdParam("id"),
  rejoindreGroupe,
);

// Quitter un groupe
router.delete(
  "/:id/quitter",
  authorizeAccess,
  authorizeEtudiant,
  validateIdParam("id"),
  quitterGroupe,
);

// Retirer un étudiant d'un groupe
router.delete(
  "/:id/etudiants/:etudiantId",
  authorizeAccess,
  authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"),
  validateIdParam("id"),
  validateIdParam("etudiantId"),
  retirerEtudiant,
);

// Lister les étudiants d'un groupe (accès contrôlé dans le contrôleur : responsable, admin, ou membre)
router.get(
  "/:id/etudiants",
  authorizeAccess,
  validateIdParam("id"),
  getEtudiantsDuGroupe,
);

// Consulter les statistiques d'un groupe
router.get(
  "/:id/statistiques",
  authorizeAccess,
  authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"),
  validateIdParam("id"),
  getStatistiquesGroupe,
);

// Consulter le détail d'un groupe
router.get("/:id", authorizeAccess, validateIdParam("id"), getGroupeById);

module.exports = router;
