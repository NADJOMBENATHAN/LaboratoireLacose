const Joi = require("joi");

// Validation de l'enregistrement d'une manipulation effectuée pendant une tentative
module.exports.manipulationValidation = (manipulation) => {
  const schema = Joi.object({
    tentativeId: Joi.string().guid({ version: "uuidv4" }).required().messages({
      "string.guid": "L'identifiant de la tentative est invalide",
      "any.required": "L'identifiant de la tentative est requis",
    }),
    typeAction: Joi.string().trim().min(2).max(255).required(),
  });
  return schema.validate(manipulation, { abortEarly: false });
};
