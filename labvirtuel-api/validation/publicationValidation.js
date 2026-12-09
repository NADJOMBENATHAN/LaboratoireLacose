const Joi = require("joi");

// Validation des champs de création d'une publication
module.exports.publicationValidation = (publication) => {
  const schema = Joi.object({
    titre: Joi.string().trim().min(3).max(255).required(),
    contenu: Joi.string().trim().min(1).max(5000).required(),
    type: Joi.string().trim().min(2).max(50).required(),
  });
  return schema.validate(publication, { abortEarly: false });
};

// Validation des champs de modification d'une publication (mise à jour partielle)
module.exports.publicationModificationValidation = (publication) => {
  const schema = Joi.object({
    titre: Joi.string().trim().min(3).max(255),
    contenu: Joi.string().trim().min(1).max(5000),
    type: Joi.string().trim().min(2).max(50),
  })
    .min(1)
    .messages({
      "object.min": "Au moins un champ doit être fourni pour la modification",
    });
  return schema.validate(publication, { abortEarly: false });
};
