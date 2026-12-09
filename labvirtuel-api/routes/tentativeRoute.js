const {
  demarrerTentative,
  choisirElements,
  getTentativeById,
  soumettreTentativeController,
  validerTentativeController,
  getMesTentatives,
  getTentativesByEtudiant,
  getTentativeReference,
  getEvolutionTentatives,
  getStatistiquesTP,
  enregistrerResultatSimulation,
} = require("../controllers/tentativeController");

const {
  authorizeAccess,
  authorizeEtudiant,
  authorizeRoles,
  authorizeAccesTentative,
  authorizeProprietaireTentative,
  authorizeAccesEtudiant,
} = require("../middleware/handleCurrentUser");

const {
  validateDemarrerTentative,
  validateChoisirElements,
  validateResultatSimulation,
  validateIdParam,
} = require("../middleware/validate");

const router = require("express").Router();

// Démarrer une tentative sur un TP (Étudiant)
router.post(
  "/",
  authorizeAccess,
  authorizeEtudiant,
  validateDemarrerTentative,
  demarrerTentative,
);

// Lister ses propres tentatives (Étudiant)
router.get(
  "/mes-tentatives",
  authorizeAccess,
  authorizeEtudiant,
  getMesTentatives,
);

// Consulter les statistiques de réussite d'un TP (Enseignant, Administrateur)
router.get(
  "/tp/:tpId/statistiques",
  authorizeAccess,
  authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"),
  getStatistiquesTP,
);

// Lister les tentatives d'un étudiant (Enseignant responsable de son groupe, Administrateur)
router.get(
  "/etudiant/:etudiantId",
  authorizeAccess,
  authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"),
  authorizeAccesEtudiant("etudiantId"),
  getTentativesByEtudiant,
);

// Consulter la note de référence d'un étudiant sur un TP
router.get(
  "/etudiant/:etudiantId/tp/:tpId/reference",
  authorizeAccess,
  getTentativeReference,
);

// Consulter l'évolution des résultats d'un étudiant sur un TP (Enseignant responsable, Administrateur)
router.get(
  "/etudiant/:etudiantId/tp/:tpId/evolution",
  authorizeAccess,
  authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"),
  authorizeAccesEtudiant("etudiantId"),
  getEvolutionTentatives,
);

// Choisir les équipements et réactifs pour une tentative en cours (Étudiant propriétaire)
router.patch(
  "/:id/elements",
  authorizeAccess,
  authorizeEtudiant,
  validateIdParam("id"),
  validateChoisirElements,
  authorizeProprietaireTentative("id"),
  choisirElements,
);

// Enregistrer les résultats de la simulation 3D (Étudiant propriétaire)
router.patch(
  "/:id/simulation",
  authorizeAccess,
  authorizeEtudiant,
  validateIdParam("id"),
  validateResultatSimulation,
  authorizeProprietaireTentative("id"),
  enregistrerResultatSimulation,
);

// Soumettre une tentative : la note est calculée automatiquement (Étudiant propriétaire)
router.put(
  "/:id/soumettre",
  authorizeAccess,
  authorizeEtudiant,
  validateIdParam("id"),
  authorizeProprietaireTentative("id"),
  soumettreTentativeController,
);

// Valider une tentative soumise : elle devient la note officielle pour ce TP (Étudiant propriétaire)
router.patch(
  "/:id/valider",
  authorizeAccess,
  authorizeEtudiant,
  validateIdParam("id"),
  authorizeProprietaireTentative("id"),
  validerTentativeController,
);

// Consulter le détail d'une tentative et de ses manipulations
router.get(
  "/:id",
  authorizeAccess,
  validateIdParam("id"),
  authorizeAccesTentative("id"),
  getTentativeById,
);

module.exports = router;
