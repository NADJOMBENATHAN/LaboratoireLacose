const Joi = require("joi");

// Validation des champs de création d'un groupe
module.exports.groupeValidation = (groupe) => {
  const schema = Joi.object({
    nom: Joi.string().trim().min(3).max(255).required(),
    niveauFormation: Joi.string().trim().min(2).max(100).required(),
    semestre: Joi.string().trim().min(1).max(50).required(),
    enseignantId: Joi.string().guid({ version: "uuidv4" }).required().messages({
      "string.guid": "L'identifiant de l'enseignant est invalide",
      "any.required": "Un enseignant responsable doit être assigné au groupe",
    }),
  });
  return schema.validate(groupe, { abortEarly: false });
};

// Validation des champs de modification d'un groupe (mise à jour partielle)
module.exports.groupeModificationValidation = (groupe) => {
  const schema = Joi.object({
    nom: Joi.string().trim().min(3).max(255),
    niveauFormation: Joi.string().trim().min(2).max(100),
    semestre: Joi.string().trim().min(1).max(50),
  })
    .min(1)
    .messages({
      "object.min": "Au moins un champ doit être fourni pour la modification",
    });
  return schema.validate(groupe, { abortEarly: false });
};

// Validation de l'assignation d'un enseignant responsable à un groupe
module.exports.assignerEnseignantValidation = (donnees) => {
  const schema = Joi.object({
    enseignantId: Joi.string().guid({ version: "uuidv4" }).required().messages({
      "string.guid": "L'identifiant de l'enseignant est invalide",
      "any.required": "L'identifiant de l'enseignant est requis",
    }),
  });
  return schema.validate(donnees, { abortEarly: false });
};

// Validation des paramètres de pagination et de filtrage pour la liste des groupes
module.exports.groupeQueryValidation = (query) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    niveauFormation: Joi.string().trim().min(1).max(100),
    semestre: Joi.string().trim().min(1).max(50),
  });
  return schema.validate(query, { abortEarly: false });
};
