const Joi = require("joi");

// États physiques possibles d'un réactif
module.exports.ETATS_REACTIF = ["SOLIDE", "LIQUIDE", "GAZ", "AQUEUX"];

// Validation des champs de création d'un réactif
module.exports.reactifValidation = (reactif) => {
  const schema = Joi.object({
    nom: Joi.string().trim().min(2).max(255).required(),
    formule: Joi.string().trim().min(1).max(100).required(),
    etat: Joi.string()
      .trim()
      .uppercase()
      .valid("SOLIDE", "LIQUIDE", "GAZ", "AQUEUX")
      .required(),
    couleur: Joi.string().trim().min(2).max(50).required(),
  });
  return schema.validate(reactif, { abortEarly: false });
};

// Validation des champs de modification d'un réactif (mise à jour partielle)
module.exports.reactifModificationValidation = (reactif) => {
  const schema = Joi.object({
    nom: Joi.string().trim().min(2).max(255),
    formule: Joi.string().trim().min(1).max(100),
    etat: Joi.string().trim().uppercase().valid("SOLIDE", "LIQUIDE", "GAZ", "AQUEUX"),
    couleur: Joi.string().trim().min(2).max(50),
  })
    .min(1)
    .messages({
      "object.min": "Au moins un champ doit être fourni pour la modification",
    });
  return schema.validate(reactif, { abortEarly: false });
};
