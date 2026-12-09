const Joi = require("joi");

// Validation d'un identifiant transmis en paramètre d'URL (id de groupe, de publication, de tentative, etc.)
module.exports.idParamValidation = (donnees) => {
  const schema = Joi.object({
    id: Joi.string().guid({ version: "uuidv4" }).required().messages({
      "string.guid": "L'identifiant fourni est invalide",
      "any.required": "L'identifiant est requis",
    }),
  });
  return schema.validate(donnees, { abortEarly: false });
};

// Validation des paramètres de pagination communs (page, limit)
module.exports.paginationValidation = (query) => {
  const schema = Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
  }).unknown(true);
  return schema.validate(query, { abortEarly: false });
};
