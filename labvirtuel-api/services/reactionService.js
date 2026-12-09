const { Reaction } = require("../prisma/DBInit");

const inclusionReactifs = {
  select: { id: true, nom: true, formule: true, etat: true, couleur: true },
};

// Créer une réaction
module.exports.addReaction = async (equation, typeReaction, effetVisuel) => {
  return await Reaction.create({
    data: {
      equation: equation,
      typeReaction: typeReaction,
      effetVisuel: effetVisuel,
    },
  });
};

// Récupérer une réaction par son id, avec les réactifs qui y participent
module.exports.fetchReactionById = async (reactionId) => {
  return await Reaction.findUnique({
    where: {
      id: reactionId,
    },
    include: {
      reactifs: inclusionReactifs,
    },
  });
};

// Lister les réactions, avec pagination et filtre optionnel par type
module.exports.fetchAllReactions = async (page, limit, filtres = {}) => {
  const skip = (page - 1) * limit;
  return await Reaction.findMany({
    skip: skip,
    take: limit,
    where: filtres,
    include: {
      reactifs: inclusionReactifs,
    },
    orderBy: { typeReaction: "asc" },
  });
};

// Compter les réactions correspondant aux filtres (pour la pagination)
module.exports.countReactions = async (filtres = {}) => {
  return await Reaction.count({ where: filtres });
};

// Modifier une réaction
module.exports.modifyReaction = async (reactionId, donnees) => {
  return await Reaction.update({
    where: {
      id: reactionId,
    },
    data: donnees,
    include: {
      reactifs: inclusionReactifs,
    },
  });
};

// Supprimer une réaction
module.exports.deleteReaction = async (reactionId) => {
  return await Reaction.delete({
    where: {
      id: reactionId,
    },
  });
};

// Associer une liste de réactifs à une réaction (remplace la liste existante)
module.exports.setReactifsReaction = async (reactionId, reactifIds) => {
  return await Reaction.update({
    where: {
      id: reactionId,
    },
    data: {
      reactifs: {
        set: reactifIds.map((id) => ({ id })),
      },
    },
    include: {
      reactifs: inclusionReactifs,
    },
  });
};
