class ApplicationError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    this.message = message;
  }

  getCode() {
    return 500;
  }
}

// La non autorisation
class Unauthorized extends ApplicationError {
  constructor(message) {
    super(message || "Unauthorized");
  }

  getCode() {
    return 401;
  }
}

// Erreur de conflict / les duplications
class Conflict extends ApplicationError {
  constructor(message) {
    super(message || "Conflict");
  }

  getCode() {
    return 409;
  }
}

// Les interdits
class Forbidden extends ApplicationError {
  constructor(message) {
    super(message || "Forbidden");
  }

  getCode() {
    return 403;
  }
}

// Mauvaise requête
class BadRequest extends ApplicationError {
  constructor(message) {
    super(message || "BadRequest");
  }

  getCode() {
    return 400;
  }
}

class NotFound extends ApplicationError {
  constructor(message) {
    super(message || "NotFound");
  }

  getCode() {
    return 404;
  }
}

module.exports = {
  ApplicationError,
  Unauthorized,
  Conflict,
  Forbidden,
  BadRequest,
  NotFound,
};
