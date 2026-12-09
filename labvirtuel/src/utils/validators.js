export const isEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export function validateContact(values) {
  const errors = {};
  if (values.name.trim().length < 3) {
    errors.name = "Indiquez votre nom et prenom (3 caracteres minimum).";
  }
  if (!values.email.trim()) {
    errors.email = "Indiquez votre adresse e-mail.";
  } else if (!isEmail(values.email)) {
    errors.email =
      "Cette adresse e-mail n'est pas valide (exemple : nom@domaine.org).";
  }
  if (values.subject.trim().length < 3) {
    errors.subject = "Indiquez l'objet de votre message.";
  }
  if (values.message.trim().length < 20) {
    errors.message = "Votre message doit contenir au moins 20 caracteres.";
  }
  return errors;
}

export function validateLogin(values) {
  const errors = {};

  if (!isEmail(values.email)) {
    errors.email = "Indiquez une adresse e-mail valide.";
  }

  if (!values.motDePasse || values.motDePasse.length < 6) {
    errors.motDePasse = "Le mot de passe contient au moins 6 caracteres.";
  }

  return errors;
}

export function validateRegister(values) {
  const errors = validateLogin(values);
  const identity = {};
  if (values.nom.trim().length < 2) identity.nom = "Indiquez votre nom.";
  if (values.prenom.trim().length < 2)
    identity.prenom = "Indiquez votre prenom.";
  return { ...identity, ...errors };
}
