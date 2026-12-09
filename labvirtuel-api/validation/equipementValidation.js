const Joi = require("joi");

// Validation des champs de création d'un équipement
module.exports.equipementValidation = (equipement) => {
  const schema = Joi.object({
    nom: Joi.string().trim().min(2).max(255).required(),
    type: Joi.string().trim().min(2).max(255).required(),
    modele3D: Joi.string().trim().allow("").max(500).default(""),
  });
  return schema.validate(equipement, { abortEarly: false });
};

// Validation des champs de modification d'un équipement (mise à jour partielle)
module.exports.equipementModificationValidation = (equipement) => {
  const schema = Joi.object({
    nom: Joi.string().trim().min(2).max(255),
    type: Joi.string().trim().min(2).max(255),
    modele3D: Joi.string().trim().allow("").max(500),
  })
    .min(1)
    .messages({
      "object.min": "Au moins un champ doit être fourni pour la modification",
    });
  return schema.validate(equipement, { abortEarly: false });
};
