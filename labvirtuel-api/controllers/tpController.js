const {
  addTP,
  fetchTPByTitre,
  fetchTPById,
  fetchAllTP,
  countTP,
  modifyTP,
  deleteTP,
  setEquipementsTP,
  setReactifsTP,
  setReactionsTP,
  setEtapesAttenduesTP,
} = require("../services/tpService");
const { fetchEquipementById } = require("../services/equipementService");
const { fetchReactifById } = require("../services/reactifService");
const { fetchReactionById } = require("../services/reactionService");
const { BadRequest, NotFound, Conflict } = require("../utils/appError");

// Créer un TP (Administrateur)
module.exports.createTP = async (req, res, next) => {
  try {
    const { titre, description } = req.body;

    const tpExistant = await fetchTPByTitre(titre);
    if (tpExistant) {
      throw new Conflict("Un TP portant ce titre existe déjà");
    }

    const tp = await addTP(titre, description);

    res.status(201).json({
      success: true,
      tp: tp,
      message: "TP créé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter le détail d'un TP, avec ses équipements et réactifs (tout utilisateur authentifié)
// Les étapes attendues (corrigé de la procédure) ne sont exposées qu'aux enseignants et
// administrateurs : un étudiant ne doit jamais pouvoir consulter la réponse attendue.
module.exports.getTPById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    if (req.user.role === "ETUDIANT") {
      delete tp.etapesAttendues;
    }

    res.status(200).json({
      success: true,
      tp: tp,
      message: "TP trouvé",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les TP disponibles, avec pagination (tout utilisateur authentifié)
module.exports.getAllTP = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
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

    const [tps, total] = await Promise.all([
      fetchAllTP(pageNumber, limitNumber),
      countTP(),
    ]);

    // Un étudiant ne doit jamais voir le corrigé (les étapes attendues) d'un TP.
    const tpsExposes =
      req.user.role === "ETUDIANT"
        ? tps.map(({ etapesAttendues, ...tp }) => tp)
        : tps;

    res.status(200).json({
      success: true,
      tps: tpsExposes,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des TP récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Modifier un TP (Administrateur)
module.exports.updateTP = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titre, description } = req.body;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    if (titre && titre !== tp.titre) {
      const tpExistant = await fetchTPByTitre(titre);
      if (tpExistant) {
        throw new Conflict("Un TP portant ce titre existe déjà");
      }
    }

    const donnees = {};
    if (titre !== undefined) donnees.titre = titre;
    if (description !== undefined) donnees.description = description;

    const tpModifie = await modifyTP(id, donnees);

    res.status(200).json({
      success: true,
      tp: tpModifie,
      message: "TP modifié avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer un TP (Administrateur)
module.exports.removeTP = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    await deleteTP(id);

    res.status(200).json({
      success: true,
      message: "TP supprimé avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Associer une liste d'équipements à un TP (Administrateur)
module.exports.associerEquipements = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ids } = req.body;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    for (const equipementId of ids) {
      const equipement = await fetchEquipementById(equipementId);
      if (!equipement) {
        throw new NotFound(`Équipement introuvable : ${equipementId}`);
      }
    }

    const tpModifie = await setEquipementsTP(id, ids);

    res.status(200).json({
      success: true,
      tp: tpModifie,
      message: "Équipements associés au TP avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Associer une liste de réactifs à un TP
module.exports.associerReactifs = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ids } = req.body;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    for (const reactifId of ids) {
      const reactif = await fetchReactifById(reactifId);
      if (!reactif) {
        throw new NotFound(`Réactif introuvable : ${reactifId}`);
      }
    }

    const tpModifie = await setReactifsTP(id, ids);

    res.status(200).json({
      success: true,
      tp: tpModifie,
      message: "Réactifs associés au TP avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Associer une liste de réactions de référence à un TP (Administrateur)
module.exports.associerReactions = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { ids } = req.body;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    for (const reactionId of ids) {
      const reaction = await fetchReactionById(reactionId);
      if (!reaction) {
        throw new NotFound(`Réaction introuvable : ${reactionId}`);
      }
    }

    const tpModifie = await setReactionsTP(id, ids);

    res.status(200).json({
      success: true,
      tp: tpModifie,
      message: "Réactions associées au TP avec succès",
    });
  } catch (error) {
    next(error);
  }
};


//Integrer les etape attendues
module.exports.setEtapesAttendues = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { etapes } = req.body;

    const tp = await fetchTPById(id);
    if (!tp) {
      throw new NotFound("TP non trouvé");
    }

    const tpModifie = await setEtapesAttenduesTP(id, etapes);

    res.status(200).json({
      success: true,
      tp: tpModifie,
      message: "Procédure de référence du TP définie avec succès",
    });
  } catch (error) {
    next(error);
  }
};
