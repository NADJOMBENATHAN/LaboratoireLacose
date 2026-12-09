const rateLimit = require("express-rate-limit");

// Limiteur global pour protéger l'ensemble de l'API contre les abus / DoS
module.exports.apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // Limite chaque IP à 500 requêtes par fenêtre de 15 min
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Trop de requêtes effectuées depuis cette adresse IP. Veuillez réessayer plus tard.",
  },
});

// Limiteur strict pour les routes sensibles d'authentification (brute-force protection)
module.exports.authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 tentatives max par IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Trop de tentatives d'authentification. Veuillez réessayer dans 15 minutes.",
  },
});
