const {
  fetchAllEquipements,
  fetchEquipementById,
  fetchEquipementByNom,
  addEquipement,
  modifyEquipement,
  deleteEquipement,
} = require("../services/equipementService");
const { NotFound, Conflict } = require("../utils/appError");

//Lister touts les équipements
module.exports.getAllEquipements = async (req, res, next) => {
  try {
    const equipements = await fetchAllEquipements();
    if (!equipements || equipements.length === 0) {
      throw new NotFound("Aucun équipement trouvé");
    }
    res.status(200).json({
      success: true,
      equipements: equipements,
      message: "Voici la liste des équipements",
    });
  } catch (error) {
    next(error);
  }
};

//Recuperer un equipement par son ID
module.exports.getEquipementById = async (req, res, next) => {
  try {
    const { equipementId } = req.params;
    const equipement = await fetchEquipementById(equipementId);
    if (!equipement) {
      throw new NotFound("Equipement non trouvé");
    }
    res.status(200).json({
      success: true,
      equipement: equipement,
      message: "Équipement trouvé",
    });
  } catch (error) {
    next(error);
  }
};

// Créer un équipement (Administrateur)
module.exports.createEquipement = async (req, res, next) => {
  try {
    const { nom, type, modele3D } = req.body;

    const equipementExistant = await fetchEquipementByNom(nom);
    if (equipementExistant) {
      throw new Conflict("Un équipement portant ce nom existe déjà");
    }

    const equipement = await addEquipement(nom, type, modele3D);

    res.status(201).json({
      success: true,
      equipement: equipement,
      message: "Équipement créé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Modifier un équipement (Administrateur)
module.exports.updateEquipement = async (req, res, next) => {
  try {
    const { equipementId } = req.params;
    const { nom, type, modele3D } = req.body;

    const equipement = await fetchEquipementById(equipementId);
    if (!equipement) {
      throw new NotFound("Equipement non trouvé");
    }

    if (nom && nom !== equipement.nom) {
      const equipementExistant = await fetchEquipementByNom(nom);
      if (equipementExistant) {
        throw new Conflict("Un équipement portant ce nom existe déjà");
      }
    }

    const donnees = {};
    if (nom !== undefined) donnees.nom = nom;
    if (type !== undefined) donnees.type = type;
    if (modele3D !== undefined) donnees.modele3D = modele3D;

    const equipementModifie = await modifyEquipement(equipementId, donnees);

    res.status(200).json({
      success: true,
      equipement: equipementModifie,
      message: "Équipement modifié avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer un équipement (Administrateur)
module.exports.removeEquipement = async (req, res, next) => {
  try {
    const { equipementId } = req.params;

    const equipement = await fetchEquipementById(equipementId);
    if (!equipement) {
      throw new NotFound("Equipement non trouvé");
    }

    await deleteEquipement(equipementId);

    res.status(200).json({
      success: true,
      message: "Équipement supprimé avec succès",
    });
  } catch (error) {
    next(error);
  }
};
