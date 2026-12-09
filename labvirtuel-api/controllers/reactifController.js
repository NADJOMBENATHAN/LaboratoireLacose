const {
  addReactif,
  fetchReactifByFormule,
  fetchReactifById,
  fetchAllReactifs,
  countReactifs,
  modifyReactif,
  deleteReactif,
  setReactionsReactif,
} = require("../services/reactifService");
const { BadRequest, NotFound, Conflict } = require("../utils/appError");

// Créer un réactif (Administrateur)
module.exports.createReactif = async (req, res, next) => {
  try {
    const { nom, formule, etat, couleur } = req.body;

    const reactifExistant = await fetchReactifByFormule(formule);
    if (reactifExistant) {
      throw new Conflict("Un réactif portant cette formule existe déjà");
    }

    const reactif = await addReactif(nom, formule, etat, couleur);

    res.status(201).json({
      success: true,
      reactif: reactif,
      message: "Réactif créé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter le détail d'un réactif (tout utilisateur authentifié)
module.exports.getReactifById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reactif = await fetchReactifById(id);
    if (!reactif) {
      throw new NotFound("Réactif non trouvé");
    }

    res.status(200).json({
      success: true,
      reactif: reactif,
      message: "Réactif trouvé",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les réactifs, avec pagination et filtre optionnel par état (tout utilisateur authentifié)
module.exports.getAllReactifs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, etat } = req.query;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (Number.isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequest(
        "Le paramètre page doit être un nombre entier positif"
      );
    }
    if (Number.isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequest(
        "Le paramètre limit doit être un nombre entier compris entre 1 et 100"
      );
    }

    const filtres = {};
    if (etat) filtres.etat = etat.toUpperCase();

    const [reactifs, total] = await Promise.all([
      fetchAllReactifs(pageNumber, limitNumber, filtres),
      countReactifs(filtres),
    ]);

    res.status(200).json({
      success: true,
      reactifs: reactifs,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des réactifs récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Modifier un réactif (Administrateur)
module.exports.updateReactif = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { nom, formule, etat, couleur } = req.body;

    const reactif = await fetchReactifById(id);
    if (!reactif) {
      throw new NotFound("Réactif non trouvé");
    }

    if (formule && formule !== reactif.formule) {
      const reactifExistant = await fetchReactifByFormule(formule);
      if (reactifExistant) {
        throw new Conflict("Un réactif portant cette formule existe déjà");
      }
    }

    const donnees = {};
    if (nom !== undefined) donnees.nom = nom;
    if (formule !== undefined) donnees.formule = formule;
    if (etat !== undefined) donnees.etat = etat;
    if (couleur !== undefined) donnees.couleur = couleur;

    const reactifModifie = await modifyReactif(id, donnees);

    res.status(200).json({
      success: true,
      reactif: reactifModifie,
      message: "Réactif modifié avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer un réactif (Administrateur)
module.exports.removeReactif = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reactif = await fetchReactifById(id);
    if (!reactif) {
      throw new NotFound("Réactif non trouvé");
    }

    await deleteReactif(id);

    res.status(200).json({
      success: true,
      message: "Réactif supprimé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Associer une liste de réactions à un réactif (Administrateur)
module.exports.associerReactions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ids } = req.body;

    const reactif = await fetchReactifById(id);
    if (!reactif) {
      throw new NotFound("Réactif non trouvé");
    }

    const reactifModifie = await setReactionsReactif(id, ids);

    res.status(200).json({
      success: true,
      reactif: reactifModifie,
      message: "Réactions associées au réactif avec succès",
    });
  } catch (error) {
    next(error);
  }
};
