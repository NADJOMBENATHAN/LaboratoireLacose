const {
  createPublication,
  getPublicationById,
  getAllPublications,
  updatePublication,
  removePublication,
} = require("../controllers/publicationController");

const {
  authorizeAccess,
  authorizeAdmin,
} = require("../middleware/handleCurrentUser");

const {
  validatePublication,
  validateModifyPublication,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// Créer une publication (Administrateur uniquement)
router.post(
  "/",
  authorizeAccess,
  authorizeAdmin,
  validatePublication,
  createPublication
);

// Lister les publications et actualités (accès public, aucune authentification requise)
router.get("/", getAllPublications);

// Consulter le détail d'une publication (accès public, aucune authentification requise)
router.get("/:id", validateIdParam("id"), getPublicationById);

// Modifier une publication (Administrateur uniquement)
router.put(
  "/:id",
  authorizeAccess,
  authorizeAdmin,
  validateIdParam("id"),
  validateModifyPublication,
  updatePublication
);

// Supprimer une publication (Administrateur uniquement)
router.delete(
  "/:id",
  authorizeAccess,
  authorizeAdmin,
  validateIdParam("id"),
  removePublication
);

module.exports = router;
