const {
  getAllEquipements,
  getEquipementById,
  createEquipement,
  updateEquipement,
  removeEquipement,
} = require("../controllers/equipementController");
const {
  authorizeAccess,
  authorizeRoles,
} = require("../middleware/handleCurrentUser");

// La gestion du contenu pedagogique (TP, equipements, reactifs, reactions) est ouverte
// aux administrateurs ET aux enseignants.
const authorizeGestionLaboratoire = authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT");
const {
  validateEquipement,
  validateModifyEquipement,
} = require("../middleware/validate");

const router = require("express").Router();

// Créer un équipement (Administrateur)
router.post("/", authorizeAccess, authorizeGestionLaboratoire, validateEquipement, createEquipement);

// Lister les équipements (tout utilisateur authentifié)
router.get("/", authorizeAccess, getAllEquipements);

// Consulter le détail d'un équipement (tout utilisateur authentifié)
router.get("/:equipementId", authorizeAccess, getEquipementById);

// Modifier un équipement (Administrateur)
router.put(
  "/:equipementId",
  authorizeAccess,
  authorizeGestionLaboratoire,
  validateModifyEquipement,
  updateEquipement
);

// Supprimer un équipement (Administrateur)
router.delete(
  "/:equipementId",
  authorizeAccess,
  authorizeGestionLaboratoire,
  removeEquipement
);

module.exports = router;
