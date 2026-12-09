const { Publication } = require("../prisma/DBInit");

const inclusionAuteur = {
  select: { id: true, nom: true, prenom: true, email: true, role: true },
};

// Créer une publication
module.exports.addPublication = async (titre, contenu, type, utilisateurId) => {
  return await Publication.create({
    data: {
      titre: titre,
      contenu: contenu,
      type: type,
      utilisateurId: utilisateurId,
    },
    include: {
      utilisateur: inclusionAuteur,
    },
  });
};

// Récupérer une publication par son id
module.exports.fetchPublicationById = async (publicationId) => {
  return await Publication.findUnique({
    where: {
      id: publicationId,
    },
    include: {
      utilisateur: inclusionAuteur,
    },
  });
};

// Lister les publications et actualités, avec pagination et filtre optionnel par type
module.exports.fetchAllPublications = async (page, limit, filtres = {}) => {
  const skip = (page - 1) * limit;
  return await Publication.findMany({
    skip: skip,
    take: limit,
    where: filtres,
    include: {
      utilisateur: inclusionAuteur,
    },
    orderBy: { datePublication: "desc" },
  });
};

// Compter le nombre total de publications correspondant aux filtres (pour la pagination)
module.exports.countPublications = async (filtres = {}) => {
  return await Publication.count({ where: filtres });
};

// Modifier une publication
module.exports.modifyPublication = async (publicationId, donnees) => {
  return await Publication.update({
    where: {
      id: publicationId,
    },
    data: donnees,
    include: {
      utilisateur: inclusionAuteur,
    },
  });
};

// Supprimer une publication
module.exports.deletePublication = async (publicationId) => {
  return await Publication.delete({
    where: {
      id: publicationId,
    },
  });
};
