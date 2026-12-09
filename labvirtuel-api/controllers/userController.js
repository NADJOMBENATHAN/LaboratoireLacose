const {
  createUser,
  fetchUserByEmail,
  fetchUserById,
  updateUserPassword,
  removeUserById,
  fetchAllUsers,
} = require("../services/userService");
const { BadRequest, NotFound, Unauthorized } = require("../utils/appError");
const { hashpassword, comparePassword } = require("../utils/hash");
const { generateAccessToken } = require("../utils/jwt");

// Inscription d'un étudiant
module.exports.signUpEtudiant = async (req, res, next) => {
  try {
    const { nom, prenom, email, motDePasse } = req.body;
    const role = "ETUDIANT";
    const etudiant = await fetchUserByEmail(email);
    if (etudiant) {
      throw new BadRequest("Un etudiant avec cet email existe deja");
    }
    const hashedPassword = await hashpassword(motDePasse);

    const user = await createUser(nom, prenom, email, hashedPassword, role);

    res.status(201).json({
      success: true,
      user: {
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
      },
      message: "Etudiant creer avec succes",
    });
  } catch (error) {
    next(error);
  }
};

// Création d'un compte enseignant ou administrateur
module.exports.signUpEnseigantOrAdmin = async (req, res, next) => {
  try {
    const { nom, prenom, email, motDePasse, role } = req.body;
    const existingUser = await fetchUserByEmail(email);
    if (existingUser) {
      throw new BadRequest("Un utilisateur avec cet email existe deja");
    }
    const hashedPassword = await hashpassword(motDePasse);

    const user = await createUser(nom, prenom, email, hashedPassword, role);

    res.status(201).json({
      success: true,
      user: {
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
      },
      message: `${role.toLowerCase()} cree avec succes`,
    });
  } catch (error) {
    next(error);
  }
};

// Connexion d'un utilisateur
module.exports.logIn = async (req, res, next) => {
  try {
    const { email, motDePasse } = req.body;
    const user = await fetchUserByEmail(email);

    if (!user || !(await comparePassword(motDePasse, user.motDePasse))) {
      throw new Unauthorized("Invalid email or password");
    }
    const accessToken = generateAccessToken(user.id, user.email, user.role);
    delete user.motDePasse;
    delete user.dateCreation;
    user.role = user.role.toLowerCase();

    res.status(200).json({
      success: true,
      accessToken: accessToken,
      user: user,
      message: "Connexion reussi",
    });
  } catch (error) {
    next(error);
  }
};

// Profil de l'utilisateur connecté
module.exports.getMe = async (req, res, next) => {
  try {
    const user = await fetchUserById(req.user.id);
    if (!user) {
      throw new NotFound("Utilisateur introuvable");
    }
    res.status(200).json({
      success: true,
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role.toLowerCase(),
        dateCreation: user.dateCreation,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Changer son propre mot de passe
module.exports.changePassword = async (req, res, next) => {
  try {
    const { ancienMotDePasse, nouveauMotDePasse } = req.body;
    const user = await fetchUserById(req.user.id);
    if (!user) {
      throw new NotFound("Utilisateur introuvable");
    }
    const valide = await comparePassword(ancienMotDePasse, user.motDePasse);
    if (!valide) {
      throw new BadRequest("L'ancien mot de passe est incorrect");
    }
    const hashedPassword = await hashpassword(nouveauMotDePasse);
    await updateUserPassword(user.id, hashedPassword);
    res.status(200).json({
      success: true,
      message: "Mot de passe modifié avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Récupération d'un utilisateur par son id
module.exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await fetchUserById(id);

    if (!user) {
      throw new NotFound("Aucun utilisateur trouvé");
    }

    res.status(200).json({
      success: true,
      user: {
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        role: user.role.toLowerCase(),
        dateCreation: user.dateCreation,
      },
      message: "Utilisateur trouvé",
    });
  } catch (error) {
    next(error);
  }
};

// Récupérer tous les utilisateurs avec filtrage par role et pagination
module.exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const users = await fetchAllUsers(parseInt(page), parseInt(limit), role);
    res.status(200).json({
      success: true,
      users: users,
      message: "Utilisateurs récupérés avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer un utilisateur
module.exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await fetchUserById(id);
    if (!user) {
      throw new NotFound("Utilisateur non trouvé");
    }

    await removeUserById(id);

    return res.status(200).json({
      success: true,
      message: "Utilisateur supprimé avec succès",
    });
  } catch (error) {
    next(error);
  }
};
