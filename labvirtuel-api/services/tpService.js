const { TP, EtapeAttendue } = require("../prisma/DBInit");

const inclusionComplete = {
  equipements: true,
  reactifs: true,
  reactions: true,
  etapesAttendues: { orderBy: { ordre: "asc" } },
};

// Créer un TP
module.exports.addTP = async (titre, description) => {
  return await TP.create({
    data: {
      titre: titre,
      description: description,
    },
  });
};

// Vérifier l'existence d'un TP portant le même titre
module.exports.fetchTPByTitre = async (titre) => {
  return await TP.findFirst({ where: { titre: titre } });
};

// Récupérer un TP par son id, avec ses équipements et réactifs
module.exports.fetchTPById = async (tpId) => {
  return await TP.findUnique({
    where: {
      id: tpId,
    },
    include: inclusionComplete,
  });
};

// Lister les TP disponibles, avec pagination
module.exports.fetchAllTP = async (page, limit) => {
  const skip = (page - 1) * limit;
  return await TP.findMany({
    skip: skip,
    take: limit,
    include: inclusionComplete,
    orderBy: { titre: "asc" },
  });
};

// Compter le nombre total de TP (pour la pagination)
module.exports.countTP = async () => {
  return await TP.count();
};

// Modifier un TP
module.exports.modifyTP = async (tpId, donnees) => {
  return await TP.update({
    where: {
      id: tpId,
    },
    data: donnees,
    include: inclusionComplete,
  });
};

// Supprimer un TP
module.exports.deleteTP = async (tpId) => {
  return await TP.delete({
    where: {
      id: tpId,
    },
  });
};

// Associer une liste d'équipements à un TP
module.exports.setEquipementsTP = async (tpId, equipementIds) => {
  return await TP.update({
    where: {
      id: tpId,
    },
    data: {
      equipements: {
        set: equipementIds.map((id) => ({ id })),
      },
    },
    include: inclusionComplete,
  });
};

// Associer une liste de réactifs à un TP
module.exports.setReactifsTP = async (tpId, reactifIds) => {
  return await TP.update({
    where: {
      id: tpId,
    },
    data: {
      reactifs: {
        set: reactifIds.map((id) => ({ id })),
      },
    },
    include: inclusionComplete,
  });
};

// Associer une liste de réactions de référence à un TP
module.exports.setReactionsTP = async (tpId, reactionIds) => {
  return await TP.update({
    where: {
      id: tpId,
    },
    data: {
      reactions: {
        set: reactionIds.map((id) => ({ id })),
      },
    },
    include: inclusionComplete,
  });
};

// Définir la procédure de référence (étapes attendues, ordonnées) d'un TP,
module.exports.setEtapesAttenduesTP = async (tpId, etapes) => {
  await EtapeAttendue.deleteMany({ where: { tpId: tpId } });
  await EtapeAttendue.createMany({
    data: etapes.map((etape) => ({
      tpId: tpId,
      ordre: etape.ordre,
      typeAction: etape.typeAction,
    })),
  });
  return await TP.findUnique({
    where: { id: tpId },
    include: inclusionComplete,
  });
};
