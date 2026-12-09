const { Reactif } = require("../prisma/DBInit");

const inclusionReactions = {
  reactions: true,
};

// Créer un réactif
module.exports.addReactif = async (nom, formule, etat, couleur) => {
  return await Reactif.create({
    data: {
      nom: nom,
      formule: formule,
      etat: etat,
      couleur: couleur,
    },
  });
};

// Vérifier l'existence d'un réactif portant la même formule
module.exports.fetchReactifByFormule = async (formule) => {
  return await Reactif.findFirst({ where: { formule: formule } });
};

// Récupérer un réactif par son id, avec les réactions auxquelles il participe
module.exports.fetchReactifById = async (reactifId) => {
  return await Reactif.findUnique({
    where: {
      id: reactifId,
    },
    include: inclusionReactions,
  });
};

// Lister les réactifs, avec pagination et filtre optionnel par état
module.exports.fetchAllReactifs = async (page, limit, filtres = {}) => {
  const skip = (page - 1) * limit;
  return await Reactif.findMany({
    skip: skip,
    take: limit,
    where: filtres,
    orderBy: { nom: "asc" },
  });
};

// Compter les réactifs correspondant aux filtres (pour la pagination)
module.exports.countReactifs = async (filtres = {}) => {
  return await Reactif.count({ where: filtres });
};

// Modifier un réactif
module.exports.modifyReactif = async (reactifId, donnees) => {
  return await Reactif.update({
    where: {
      id: reactifId,
    },
    data: donnees,
  });
};

// Supprimer un réactif
module.exports.deleteReactif = async (reactifId) => {
  return await Reactif.delete({
    where: {
      id: reactifId,
    },
  });
};

// Associer une liste de réactions à un réactif (remplace la liste existante)
module.exports.setReactionsReactif = async (reactifId, reactionIds) => {
  return await Reactif.update({
    where: {
      id: reactifId,
    },
    data: {
      reactions: {
        set: reactionIds.map((id) => ({ id })),
      },
    },
    include: inclusionReactions,
  });
};
