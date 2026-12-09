const {
  addReaction,
  fetchReactionById,
  fetchAllReactions,
  countReactions,
  modifyReaction,
  deleteReaction,
  setReactifsReaction,
} = require("../services/reactionService");
const { fetchReactifById } = require("../services/reactifService");
const { BadRequest, NotFound } = require("../utils/appError");

// Créer une réaction (Administrateur)
module.exports.createReaction = async (req, res, next) => {
  try {
    const { equation, typeReaction, effetVisuel } = req.body;

    const reaction = await addReaction(equation, typeReaction, effetVisuel);

    res.status(201).json({
      success: true,
      reaction: reaction,
      message: "Réaction créée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter le détail d'une réaction, avec ses réactifs (tout utilisateur authentifié)
module.exports.getReactionById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reaction = await fetchReactionById(id);
    if (!reaction) {
      throw new NotFound("Réaction non trouvée");
    }

    res.status(200).json({
      success: true,
      reaction: reaction,
      message: "Réaction trouvée",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les réactions, avec pagination et filtre optionnel par type (tout utilisateur authentifié)
module.exports.getAllReactions = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, typeReaction } = req.query;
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
    if (typeReaction) filtres.typeReaction = typeReaction;

    const [reactions, total] = await Promise.all([
      fetchAllReactions(pageNumber, limitNumber, filtres),
      countReactions(filtres),
    ]);

    res.status(200).json({
      success: true,
      reactions: reactions,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des réactions récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Modifier une réaction (Administrateur)
module.exports.updateReaction = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { equation, typeReaction, effetVisuel } = req.body;

    const reaction = await fetchReactionById(id);
    if (!reaction) {
      throw new NotFound("Réaction non trouvée");
    }

    const donnees = {};
    if (equation !== undefined) donnees.equation = equation;
    if (typeReaction !== undefined) donnees.typeReaction = typeReaction;
    if (effetVisuel !== undefined) donnees.effetVisuel = effetVisuel;

    const reactionModifiee = await modifyReaction(id, donnees);

    res.status(200).json({
      success: true,
      reaction: reactionModifiee,
      message: "Réaction modifiée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer une réaction (Administrateur)
module.exports.removeReaction = async (req, res, next) => {
  try {
    const { id } = req.params;

    const reaction = await fetchReactionById(id);
    if (!reaction) {
      throw new NotFound("Réaction non trouvée");
    }

    await deleteReaction(id);

    res.status(200).json({
      success: true,
      message: "Réaction supprimée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Associer une liste de réactifs à une réaction (Administrateur)
module.exports.associerReactifs = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ids } = req.body;

    const reaction = await fetchReactionById(id);
    if (!reaction) {
      throw new NotFound("Réaction non trouvée");
    }

    for (const reactifId of ids) {
      const reactif = await fetchReactifById(reactifId);
      if (!reactif) {
        throw new NotFound(`Réactif introuvable : ${reactifId}`);
      }
    }

    const reactionModifiee = await setReactifsReaction(id, ids);

    res.status(200).json({
      success: true,
      reaction: reactionModifiee,
      message: "Réactifs associés à la réaction avec succès",
    });
  } catch (error) {
    next(error);
  }
};
