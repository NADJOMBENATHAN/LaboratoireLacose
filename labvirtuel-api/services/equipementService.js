const { Equipement } = require("../prisma/DBInit");

//Lister tous les équipements
module.exports.fetchAllEquipements = async () => {
  return await Equipement.findMany({ orderBy: { nom: "asc" } });
};

//Recuperer un equipement par son ID
module.exports.fetchEquipementById = async (equipementId) => {
  return await Equipement.findUnique({
    where: {
      id: equipementId,
    },
  });
};

// Vérifier l'existence d'un équipement portant le même nom
module.exports.fetchEquipementByNom = async (nom) => {
  return await Equipement.findFirst({ where: { nom: nom } });
};

// Créer un équipement
module.exports.addEquipement = async (nom, type, modele3D) => {
  return await Equipement.create({
    data: {
      nom: nom,
      type: type,
      modele3D: modele3D ?? "",
    },
  });
};

// Modifier un équipement
module.exports.modifyEquipement = async (equipementId, donnees) => {
  return await Equipement.update({
    where: {
      id: equipementId,
    },
    data: donnees,
  });
};

// Supprimer un équipement
module.exports.deleteEquipement = async (equipementId) => {
  return await Equipement.delete({
    where: {
      id: equipementId,
    },
  });
};
