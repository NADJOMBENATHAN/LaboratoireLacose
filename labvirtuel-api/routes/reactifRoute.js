const {
  createReactif,
  getReactifById,
  getAllReactifs,
  updateReactif,
  removeReactif,
  associerReactions,
} = require("../controllers/reactifController");

const {
  authorizeAccess,
  authorizeRoles,
} = require("../middleware/handleCurrentUser");

// La gestion du contenu pedagogique (TP, equipements, reactifs, reactions) est ouverte
// aux administrateurs ET aux enseignants.
const authorizeGestionLaboratoire = authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT");

const {
  validateReactif,
  validateModifyReactif,
  validateAssocierElements,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// Créer un réactif (Administrateur)
router.post("/", authorizeAccess, authorizeGestionLaboratoire, validateReactif, createReactif);

// Lister les réactifs (tout utilisateur authentifié)
router.get("/", authorizeAccess, getAllReactifs);

// Consulter le détail d'un réactif (tout utilisateur authentifié)
router.get("/:id", authorizeAccess, validateIdParam("id"), getReactifById);

// Modifier un réactif (Administrateur)
router.put(
  "/:id",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateModifyReactif,
  updateReactif
);

// Supprimer un réactif (Administrateur)
router.delete(
  "/:id",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  removeReactif
);

// Associer des réactions à un réactif (Administrateur)
router.patch(
  "/:id/reactions",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateAssocierElements,
  associerReactions
);

module.exports = router;
