const {
  createManipulation,
  getManipulationsByTentative,
} = require("../controllers/manipulationController");

const {
  authorizeAccess,
  authorizeEtudiant,
  authorizeAjoutManipulation,
  authorizeAccesTentative,
} = require("../middleware/handleCurrentUser");

const {
  validateManipulation,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// Réaliser une manipulation dans le cadre d'une tentative en cours (Étudiant propriétaire)
router.post(
  "/",
  authorizeAccess,
  authorizeEtudiant,
  validateManipulation,
  authorizeAjoutManipulation,
  createManipulation,
);

// Consulter le détail des manipulations d'une tentative
router.get(
  "/tentative/:tentativeId",
  authorizeAccess,
  validateIdParam("tentativeId"),
  authorizeAccesTentative("tentativeId"),
  getManipulationsByTentative,
);

module.exports = router;
