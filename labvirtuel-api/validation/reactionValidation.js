const Joi = require("joi");

// Validation des champs de création d'une réaction
module.exports.reactionValidation = (reaction) => {
  const schema = Joi.object({
    equation: Joi.string().trim().min(3).max(500).required(),
    typeReaction: Joi.string().trim().min(2).max(100).required(),
    effetVisuel: Joi.string().trim().min(2).max(500).required(),
  });
  return schema.validate(reaction, { abortEarly: false });
};

// Validation des champs de modification d'une réaction (mise à jour partielle)
module.exports.reactionModificationValidation = (reaction) => {
  const schema = Joi.object({
    equation: Joi.string().trim().min(3).max(500),
    typeReaction: Joi.string().trim().min(2).max(100),
    effetVisuel: Joi.string().trim().min(2).max(500),
  })
    .min(1)
    .messages({
      "object.min": "Au moins un champ doit être fourni pour la modification",
    });
  return schema.validate(reaction, { abortEarly: false });
};
