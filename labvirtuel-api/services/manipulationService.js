const { Manipulation } = require("../prisma/DBInit");

// Enregistrer une manipulation effectuée au cours d'une tentative
module.exports.addManipulation = async (tentativeId, typeAction) => {
  return await Manipulation.create({
    data: {
      tentativeId: tentativeId,
      typeAction: typeAction,
      horodatage: new Date(),
    },
  });
};

// Récupérer une manipulation par son id, avec sa tentative
module.exports.fetchManipulationById = async (manipulationId) => {
  return await Manipulation.findUnique({
    where: {
      id: manipulationId,
    },
    include: {
      tentative: true,
    },
  });
};

// Lister les manipulations d'une tentative, dans l'ordre chronologique
module.exports.fetchManipulationsByTentative = async (tentativeId) => {
  return await Manipulation.findMany({
    where: {
      tentativeId: tentativeId,
    },
    orderBy: { horodatage: "asc" },
  });
};
