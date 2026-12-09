const Joi = require("joi");
module.exports.userSignInscriptionValidation = (user) => {
  const schema = Joi.object({
    nom: Joi.string().min(3).max(255).required(),
    prenom: Joi.string().min(3).max(255).required(),
    email: Joi.string().min(10).max(255).required().email(),
    motDePasse: Joi.string().min(5).max(255).required(),
    role: Joi.string()
      .trim()
      .uppercase()
      .valid("ADMINISTRATEUR", "ENSEIGNANT")
      .required(),
  });
  return schema.validate(user, { abortEarly: false });
};

module.exports.userSignInscriptionEtudiantValidation = (user) => {
  const schema = Joi.object({
    nom: Joi.string().min(3).max(255).required(),
    prenom: Joi.string().min(3).max(255).required(),
    email: Joi.string().min(10).max(255).required().email(),
    motDePasse: Joi.string().min(5).max(255).required(),
  });
  return schema.validate(user, { abortEarly: false });
};

module.exports.userSignConnexionValidation = (user) => {
  const schema = Joi.object({
    email: Joi.string().min(10).max(255).required().email(),
    motDePasse: Joi.string().min(5).max(255).required(),
  });
  return schema.validate(user, { abortEarly: false });
};

module.exports.userChangePasswordValidation = (data) => {
  const schema = Joi.object({
    ancienMotDePasse: Joi.string().required(),
    nouveauMotDePasse: Joi.string().min(6).max(255).required(),
  });
  return schema.validate(data, { abortEarly: false });
};
