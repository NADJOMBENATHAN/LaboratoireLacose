// Extrait un message d'erreur lisible depuis les differentes formes de reponses
// que peut renvoyer l'API (message simple, tableau de messages Joi, etc.).
export const getErrorMessage = (payload, fallback = "Une erreur est survenue.") => {
  if (!payload) return fallback;
  if (typeof payload === "string") return payload;

  if (Array.isArray(payload)) {
    return payload.join(" ");
  }

  if (payload.message) {
    return Array.isArray(payload.message) ? payload.message.join(" ") : payload.message;
  }

  if (payload.error) return payload.error;

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const first = payload.errors[0];
    if (typeof first === "string") return first;
    if (first?.message) return first.message;
  }

  if (payload.data) return getErrorMessage(payload.data, fallback);

  return fallback;
};
