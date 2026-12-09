const { BadRequest } = require("../utils/appError");
const { idParamValidation } = require("../validation/commonValidation");
const {
  groupeValidation,
  groupeModificationValidation,
  assignerEnseignantValidation,
} = require("../validation/groupeValidation");
const {
  tpValidation,
  tpModificationValidation,
  associerElementsValidation,
  etapesAttenduesValidation,
} = require("../validation/TpValidation");
const {
  userSignInscriptionValidation,
  userSignConnexionValidation,
  userSignInscriptionEtudiantValidation,
  userChangePasswordValidation,
} = require("../validation/userValidation");
const {
  publicationValidation,
  publicationModificationValidation,
} = require("../validation/publicationValidation");
const {
  demarrerTentativeValidation,
  choisirElementsValidation,
  resultatSimulationValidation,
} = require("../validation/tentativeValidation");
const {
  manipulationValidation,
} = require("../validation/manipulationValidation");
const {
  reactifValidation,
  reactifModificationValidation,
} = require("../validation/reactifValidation");
const {
  reactionValidation,
  reactionModificationValidation,
} = require("../validation/reactionValidation");
const {
  equipementValidation,
  equipementModificationValidation,
} = require("../validation/equipementValidation");

//Validation des champ d'inscription d'un utilisateur
module.exports.validateUserInscription = (req, res, next) => {
  try {
    const { nom, prenom, email, motDePasse, role } = req.body;
    const { error } = userSignInscriptionValidation({
      nom: nom,
      prenom: prenom,
      email: email,
      motDePasse: motDePasse,
      role: role,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

//validation d'inscription d'un etudiant
module.exports.validateUserEtudiantInscription = (req, res, next) => {
  try {
    const { nom, prenom, email, motDePasse } = req.body;
    const { error } = userSignInscriptionEtudiantValidation({
      nom: nom,
      prenom: prenom,
      email: email,
      motDePasse: motDePasse,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};
//validation des champs de connexion d'un utilisateur
module.exports.validateUserConexion = (req, res, next) => {
  try {
    const { email, motDePasse } = req.body;
    const { error } = userSignConnexionValidation({
      email: email,
      motDePasse: motDePasse,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation du changement de mot de passe
module.exports.validateUserChangePassword = (req, res, next) => {
  try {
    const { error } = userChangePasswordValidation(req.body);
    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

//validation des champ de creation d'un tp
module.exports.validateTp = (req, res, next) => {
  try {
    const { titre, description } = req.body;
    const { error } = tpValidation({
      titre: titre,
      description: description,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de modification d'un TP
module.exports.validateModifyTp = (req, res, next) => {
  try {
    const { titre, description } = req.body;
    const { error } = tpModificationValidation({
      titre: titre,
      description: description,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation d'une liste d'identifiants a associer (equipements/reactifs d'un TP, reactifs d'une reaction, etc.)
module.exports.validateAssocierElements = (req, res, next) => {
  try {
    const { ids } = req.body;
    const { error } = associerElementsValidation({ ids: ids });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

//Validation des champ de creation d'un groupe
module.exports.validateGroupe = (req, res, next) => {
  try {
    const { nom, niveauFormation, semestre, enseignantId } = req.body;
    const { error } = groupeValidation({
      nom: nom,
      niveauFormation: niveauFormation,
      semestre: semestre,
      enseignantId: enseignantId,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de modification d'un groupe
module.exports.validateModifyGroupe = (req, res, next) => {
  try {
    const { nom, niveauFormation, semestre } = req.body;
    const { error } = groupeModificationValidation({
      nom: nom,
      niveauFormation: niveauFormation,
      semestre: semestre,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation de l'assignation d'un enseignant responsable à un groupe
module.exports.validateAssignerEnseignant = (req, res, next) => {
  try {
    const { enseignantId } = req.body;
    const { error } = assignerEnseignantValidation({
      enseignantId: enseignantId,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation générique d'un identifiant transmis en paramètre d'URL
// Usage: validateIdParam("id") ou validateIdParam("etudiantId")
module.exports.validateIdParam = (paramName) => {
  return (req, res, next) => {
    try {
      const { error } = idParamValidation({ id: req.params[paramName] });

      if (error) {
        const messages = error.details.map((error) => error.message);
        throw new BadRequest(messages);
      } else {
        next();
      }
    } catch (error) {
      next(error);
    }
  };
};

//Validation des champs de creation d'une publication
module.exports.validatePublication = (req, res, next) => {
  try {
    const { titre, contenu, type } = req.body;
    const { error } = publicationValidation({
      titre: titre,
      contenu: contenu,
      type: type,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de modification d'une publication
module.exports.validateModifyPublication = (req, res, next) => {
  try {
    const { titre, contenu, type } = req.body;
    const { error } = publicationModificationValidation({
      titre: titre,
      contenu: contenu,
      type: type,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation du démarrage d'une tentative sur un TP
module.exports.validateDemarrerTentative = (req, res, next) => {
  try {
    const { tpId } = req.body;
    const { error } = demarrerTentativeValidation({ tpId: tpId });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation du choix des equipements/reactifs pour une tentative en cours
module.exports.validateChoisirElements = (req, res, next) => {
  try {
    const { equipementIds, reactifIds } = req.body;
    const { error } = choisirElementsValidation({
      equipementIds: equipementIds,
      reactifIds: reactifIds,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation de l'enregistrement des résultats d'une simulation
module.exports.validateResultatSimulation = (req, res, next) => {
  try {
    const { error } = resultatSimulationValidation(req.body);

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation de la procedure de reference (etapes attendues) d'un TP
module.exports.validateEtapesAttendues = (req, res, next) => {
  try {
    const { etapes } = req.body;
    const { error } = etapesAttenduesValidation({ etapes: etapes });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation de l'enregistrement d'une manipulation
module.exports.validateManipulation = (req, res, next) => {
  try {
    const { tentativeId, typeAction } = req.body;
    const { error } = manipulationValidation({
      tentativeId: tentativeId,
      typeAction: typeAction,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};
// Validation des champs de creation d'un reactif
module.exports.validateReactif = (req, res, next) => {
  try {
    const { nom, formule, etat, couleur } = req.body;
    const { error } = reactifValidation({
      nom: nom,
      formule: formule,
      etat: etat,
      couleur: couleur,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de modification d'un reactif
module.exports.validateModifyReactif = (req, res, next) => {
  try {
    const { nom, formule, etat, couleur } = req.body;
    const { error } = reactifModificationValidation({
      nom: nom,
      formule: formule,
      etat: etat,
      couleur: couleur,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de creation d'une reaction
module.exports.validateReaction = (req, res, next) => {
  try {
    const { equation, typeReaction, effetVisuel } = req.body;
    const { error } = reactionValidation({
      equation: equation,
      typeReaction: typeReaction,
      effetVisuel: effetVisuel,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de modification d'une reaction
module.exports.validateModifyReaction = (req, res, next) => {
  try {
    const { equation, typeReaction, effetVisuel } = req.body;
    const { error } = reactionModificationValidation({
      equation: equation,
      typeReaction: typeReaction,
      effetVisuel: effetVisuel,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de creation d'un equipement
module.exports.validateEquipement = (req, res, next) => {
  try {
    const { nom, type, modele3D } = req.body;
    const { error } = equipementValidation({
      nom: nom,
      type: type,
      modele3D: modele3D,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};

// Validation des champs de modification d'un equipement
module.exports.validateModifyEquipement = (req, res, next) => {
  try {
    const { nom, type, modele3D } = req.body;
    const { error } = equipementModificationValidation({
      nom: nom,
      type: type,
      modele3D: modele3D,
    });

    if (error) {
      const messages = error.details.map((error) => error.message);
      throw new BadRequest(messages);
    } else {
      next();
    }
  } catch (error) {
    next(error);
  }
};
