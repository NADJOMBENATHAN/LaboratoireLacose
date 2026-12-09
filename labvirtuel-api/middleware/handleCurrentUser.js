const { BadRequest, Forbidden, NotFound, Unauthorized } = require("../utils/appError");
const { getTokenFromTokenHeader, decodeAccessToken } = require("../utils/jwt");
const {
  estEtudiantDansGroupeEnseignant,
} = require("../services/groupeService");
const { fetchTentativeById } = require("../services/tentativeService");

// Décodage du token
module.exports.authorizeAccess = (req, res, next) => {
  try {
    const tokenHeader = req.header("Authorization");
    if (!tokenHeader) {
      return next(new Unauthorized("No token Provided"));
    }
    const token = getTokenFromTokenHeader(tokenHeader);
    if (!token) {
      return next(new Unauthorized("Invalid Authorization header format"));
    }
    const decoded = decodeAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      next(new Unauthorized("Token Expired"));
    } else if (error.name === "JsonWebTokenError" || error.name === "TypeError") {
      next(new Unauthorized("Invalid Token"));
    } else {
      next(error);
    }
  }
};

// Middleware pour autoriser un administrateur
module.exports.authorizeAdmin = (req, res, next) => {
  try {
    if (req.user.role !== "ADMINISTRATEUR") {
      throw new Forbidden("Access Denied");
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware pour autoriser un enseignant
module.exports.authorizeEnseignant = (req, res, next) => {
  try {
    if (req.user.role !== "ENSEIGNANT") {
      throw new Forbidden("Access Denied");
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware pour autoriser un étudiant
module.exports.authorizeEtudiant = (req, res, next) => {
  try {
    if (req.user.role !== "ETUDIANT") {
      throw new Forbidden("Access Denied");
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware générique pour autoriser un ensemble de rôles (ex: authorizeRoles("ADMINISTRATEUR", "ENSEIGNANT"))
module.exports.authorizeRoles = (...roles) => {
  return (req, res, next) => {
    try {
      if (!roles.includes(req.user.role)) {
        throw new Forbidden("Access Denied");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
};

// ---- Middlewares de responsabilité / propriété (vérifient l'accès à une ressource précise) ----
// Ils chargent la ressource en base et l'attachent à req (req.tentative)
// afin que le contrôleur n'ait pas besoin de la recharger.

// Autorise uniquement l'administrateur ou l'enseignant qui gère un groupe auquel appartient l'étudiant visé
module.exports.authorizeAccesEtudiant = (paramName = "etudiantId") => {
  return async (req, res, next) => {
    try {
      const { role, id: userId } = req.user;
      const etudiantId = req.params[paramName];

      if (role === "ADMINISTRATEUR") {
        return next();
      }

      if (role === "ENSEIGNANT") {
        const autorise = await estEtudiantDansGroupeEnseignant(
          userId,
          etudiantId,
        );
        if (!autorise) {
          throw new Forbidden(
            "Cet étudiant ne fait partie d'aucun de vos groupes",
          );
        }
        return next();
      }

      throw new Forbidden("Access Denied");
    } catch (error) {
      next(error);
    }
  };
};

// Autorise l'accès en lecture à une tentative : administrateur, étudiant propriétaire
// ou enseignant responsable du groupe auquel appartient l'étudiant concerné
module.exports.authorizeAccesTentative = (paramName = "id") => {
  return async (req, res, next) => {
    try {
      const tentative = await fetchTentativeById(req.params[paramName]);
      if (!tentative) {
        throw new NotFound("Tentative non trouvée");
      }

      const { role, id: userId } = req.user;
      const estProprietaire = tentative.utilisateurId === userId;
      const estEnseignantResponsable =
        role === "ENSEIGNANT" &&
        (await estEtudiantDansGroupeEnseignant(
          userId,
          tentative.utilisateurId,
        ));

      if (
        role !== "ADMINISTRATEUR" &&
        !estProprietaire &&
        !estEnseignantResponsable
      ) {
        throw new Forbidden("Vous n'avez pas accès à cette tentative");
      }

      req.tentative = tentative;
      next();
    } catch (error) {
      next(error);
    }
  };
};

// Autorise uniquement l'administrateur ou l'étudiant propriétaire de la tentative (action sur sa propre tentative)
module.exports.authorizeProprietaireTentative = (paramName = "id") => {
  return async (req, res, next) => {
    try {
      const tentative = await fetchTentativeById(req.params[paramName]);
      if (!tentative) {
        throw new NotFound("Tentative non trouvée");
      }

      const { role, id: userId } = req.user;
      if (role !== "ADMINISTRATEUR" && tentative.utilisateurId !== userId) {
        throw new Forbidden("Cette tentative ne vous appartient pas");
      }

      req.tentative = tentative;
      next();
    } catch (error) {
      next(error);
    }
  };
};

// Autorise l'ajout d'une manipulation : l'étudiant doit être propriétaire de la tentative
module.exports.authorizeAjoutManipulation = async (req, res, next) => {
  try {
    const { tentativeId } = req.body;
    if (!tentativeId) {
      throw new BadRequest("L'identifiant de la tentative est requis");
    }

    const tentative = await fetchTentativeById(tentativeId);
    if (!tentative) {
      throw new NotFound("Tentative non trouvée");
    }

    if (tentative.utilisateurId !== req.user.id) {
      throw new Forbidden("Cette tentative ne vous appartient pas");
    }

    if (tentative.dateFin) {
      throw new BadRequest("Cette tentative est déjà terminée");
    }

    req.tentative = tentative;
    next();
  } catch (error) {
    next(error);
  }
};
