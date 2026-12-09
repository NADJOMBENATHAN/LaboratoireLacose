const { ApplicationError } = require("../utils/appError");

module.exports.handleError = (error, req, res, next) => {
  let statusCode = 500;
  let message = error.message;

  if (error instanceof ApplicationError) {
    statusCode = error.getCode();
  } else {
    console.error("Unhandled Server Error:", error);
    if (process.env.NODE_ENV === "production") {
      message = "Une erreur interne est survenue sur le serveur";
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports.handleUnknownRoute = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `On ne trouve pas ${req.originalUrl} sur ce serveur`,
  });
};
