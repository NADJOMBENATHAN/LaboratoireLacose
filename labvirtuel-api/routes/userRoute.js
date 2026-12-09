const {
  signUpEtudiant,
  signUpEnseigantOrAdmin,
  logIn,
  getMe,
  changePassword,
  getUserById,
  getAllUsers,
  deleteUser,
} = require("../controllers/userController");
const {
  authorizeAdmin,
  authorizeAccess,
} = require("../middleware/handleCurrentUser");
const {
  validateUserInscription,
  validateUserConexion,
  validateUserEtudiantInscription,
  validateUserChangePassword,
} = require("../middleware/validate");
const { authLimiter } = require("../middleware/rateLimiter");

const router = require("express").Router();

router.post("/signup", authLimiter, validateUserEtudiantInscription, signUpEtudiant);
router.post(
  "/admin/signup",
  authorizeAccess,
  authorizeAdmin,
  validateUserInscription,
  signUpEnseigantOrAdmin,
);
router.post("/login", authLimiter, validateUserConexion, logIn);

// Routes de profil pour l'utilisateur connecté
router.get("/me", authorizeAccess, getMe);
router.put(
  "/change-password",
  authorizeAccess,
  validateUserChangePassword,
  changePassword,
);

router.get("/all", authorizeAccess, authorizeAdmin, getAllUsers);
router.get("/:id", authorizeAccess, authorizeAdmin, getUserById);
router.delete("/:id", authorizeAccess, authorizeAdmin, deleteUser);

module.exports = router;
