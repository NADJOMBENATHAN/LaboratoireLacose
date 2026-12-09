const Joi = require("joi");

// Validation des champs de création d'un TP
module.exports.tpValidation = (tp) => {
  const schema = Joi.object({
    titre: Joi.string().trim().min(3).max(255).required(),
    description: Joi.string().trim().min(3).required(),
  });
  return schema.validate(tp, { abortEarly: false });
};

// Validation des champs de modification d'un TP (mise à jour partielle)
module.exports.tpModificationValidation = (tp) => {
  const schema = Joi.object({
    titre: Joi.string().trim().min(3).max(255),
    description: Joi.string().trim().min(3),
  })
    .min(1)
    .messages({
      "object.min": "Au moins un champ doit être fourni pour la modification",
    });
  return schema.validate(tp, { abortEarly: false });
};

// Validation de l'association d'une liste d'identifiants d'équipements ou de réactifs à un TP
module.exports.associerElementsValidation = (donnees) => {
  const schema = Joi.object({
    ids: Joi.array()
      .items(Joi.string().guid({ version: "uuidv4" }))
      .min(1)
      .required()
      .messages({
        "array.min": "Au moins un identifiant est requis",
        "any.required": "La liste des identifiants est requise",
      }),
  });
  return schema.validate(donnees, { abortEarly: false });
};

// Validation de la procédure de référence des étapes attendue d'un TP
module.exports.etapesAttenduesValidation = (donnees) => {
  const schema = Joi.object({
    etapes: Joi.array()
      .items(
        Joi.object({
          ordre: Joi.number().integer().min(1).required(),
          typeAction: Joi.string().trim().min(2).max(255).required(),
        }),
      )
      .min(1)
      .required()
      .messages({
        "array.min": "Au moins une étape est requise",
        "any.required": "La liste des étapes attendues est requise",
      }),
  });
  return schema.validate(donnees, { abortEarly: false });
};
