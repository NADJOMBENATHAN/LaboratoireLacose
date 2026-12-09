const Joi = require("joi");

// Seuil de réussite d'un TP, sur une note maximale de 20 
module.exports.SEUIL_REUSSITE = 10;

// Validation du démarrage d'une tentative sur un TP
module.exports.demarrerTentativeValidation = (donnees) => {
  const schema = Joi.object({
    tpId: Joi.string().guid({ version: "uuidv4" }).required().messages({
      "string.guid": "L'identifiant du TP est invalide",
      "any.required": "L'identifiant du TP est requis",
    }),
  });
  return schema.validate(donnees, { abortEarly: false });
};

// Validation du choix des équipements et réactifs pour une tentative en cours
module.exports.choisirElementsValidation = (donnees) => {
  const schema = Joi.object({
    equipementIds: Joi.array()
      .items(Joi.string().guid({ version: "uuidv4" }))
      .default([]),
    reactifIds: Joi.array()
      .items(Joi.string().guid({ version: "uuidv4" }))
      .default([]),
  }).or("equipementIds", "reactifIds");
  return schema.validate(donnees, { abortEarly: false });
};

// Validation des résultats de simulation
module.exports.resultatSimulationValidation = (donnees) => {
  const schema = Joi.object({
    score: Joi.number().min(0).max(20).required(),
    essais: Joi.array().items(Joi.object().unknown()).default([]),
    volumeMoyen: Joi.number().min(0).default(0),
    volumeTheorique: Joi.number().min(0).default(0),
    precision: Joi.number().min(0).max(100).default(0),
    parties: Joi.object().unknown().allow(null).optional(),
    nombrePartiesRealisees: Joi.number().integer().min(0).optional(),
    nombrePartiesTotal: Joi.number().integer().min(0).optional(),
  });
  return schema.validate(donnees, { abortEarly: false });
};
