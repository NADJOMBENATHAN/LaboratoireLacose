const {
  createReaction,
  getReactionById,
  getAllReactions,
  updateReaction,
  removeReaction,
  associerReactifs,
} = require("../controllers/reactionController");

const {
  authorizeAccess,
  authorizeRoles,
} = require("../middleware/handleCurrentUser");

// La gestion du contenu pedagogique (TP, equipements, reactifs, reactions) est ouverte
// aux administrateurs ET aux enseignants.
const authorizeGestionLaboratoire = authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT");

const {
  validateReaction,
  validateModifyReaction,
  validateAssocierElements,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// Créer une réaction (Administrateur)
router.post("/", authorizeAccess, authorizeGestionLaboratoire, validateReaction, createReaction);

// Lister les réactions (tout utilisateur authentifié)
router.get("/", authorizeAccess, getAllReactions);

// Consulter le détail d'une réaction (tout utilisateur authentifié)
router.get("/:id", authorizeAccess, validateIdParam("id"), getReactionById);

// Modifier une réaction (Administrateur)
router.put(
  "/:id",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateModifyReaction,
  updateReaction
);

// Supprimer une réaction (Administrateur)
router.delete(
  "/:id",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  removeReaction
);

// Associer des réactifs à une réaction (Administrateur)
router.patch(
  "/:id/reactifs",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateIdParam("id"),
  validateAssocierElements,
  associerReactifs
);

module.exports = router;
