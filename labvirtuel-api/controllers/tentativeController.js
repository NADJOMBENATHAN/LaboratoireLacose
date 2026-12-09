const {
  addTentative,
  fetchTentativeEnCours,
  setElementsTentative,
  soumettreTentative,
  validerTentative,
  fetchTentativeReference,
  fetchTentativesByEtudiant,
  countTentativesByEtudiant,
  fetchEvolutionTentatives,
  fetchStatistiquesTP,
  enregistrerResultatSimulation,
} = require("../services/tentativeService");
const { fetchTPById } = require("../services/tpService");
const { fetchEquipementById } = require("../services/equipementService");
const { fetchReactifById } = require("../services/reactifService");
const {
  estEtudiantDansGroupeEnseignant,
} = require("../services/groupeService");
const {
  BadRequest,
  NotFound,
  Forbidden,
  Conflict,
} = require("../utils/appError");

// Démarrer une tentative sur un TP (Étudiant)
module.exports.demarrerTentative = async (req, res, next) => {
  try {
    const { tpId } = req.body;
    const utilisateurId = req.user.id;

    const tp = await fetchTPById(tpId);
    if (!tp) {
      throw new NotFound("TP introuvable");
    }

    const tentativeEnCours = await fetchTentativeEnCours(utilisateurId, tpId);
    if (tentativeEnCours) {
      throw new Conflict("Vous avez déjà une tentative en cours sur ce TP");
    }

    const tentative = await addTentative(utilisateurId, tpId);

    res.status(201).json({
      success: true,
      tentative: tentative,
      message: "Tentative démarrée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

//Choisir les equipement, reactifs necessaire pour la realisation d'un tp
module.exports.choisirElements = async (req, res, next) => {
  try {
    const { equipementIds = [], reactifIds = [] } = req.body;

    if (req.tentative.dateFin) {
      throw new BadRequest("Cette tentative est déjà terminée");
    }

    for (const equipementId of equipementIds) {
      const equipement = await fetchEquipementById(equipementId);
      if (!equipement) {
        throw new NotFound(`Équipement introuvable : ${equipementId}`);
      }
    }
    for (const reactifId of reactifIds) {
      const reactif = await fetchReactifById(reactifId);
      if (!reactif) {
        throw new NotFound(`Réactif introuvable : ${reactifId}`);
      }
    }

    const tentativeModifiee = await setElementsTentative(
      req.tentative.id,
      equipementIds,
      reactifIds,
    );

    res.status(200).json({
      success: true,
      tentative: tentativeModifiee,
      message: "Équipements et réactifs enregistrés pour cette tentative",
    });
  } catch (error) {
    next(error);
  }
};

//Recuperer la tentative d'un etudiant par id
module.exports.getTentativeById = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      tentative: req.tentative,
      message: "Tentative trouvée",
    });
  } catch (error) {
    next(error);
  }
};

//Soumettre sa tentative
module.exports.soumettreTentativeController = async (req, res, next) => {
  try {
    if (req.tentative.dateFin) {
      throw new BadRequest("Cette tentative a déjà été soumise");
    }

    // Si la simulation n'a pas été effectuée, lui attribuer la note de 0/20 automatiquement
    if (!req.tentative.simulationComplete) {
      await enregistrerResultatSimulation(req.tentative.id, {
        score: 0,
        essais: [],
        volumeMoyen: 0,
        volumeTheorique: 0,
        precision: 0,
        parties: null,
        nombrePartiesRealisees: 0,
        nonEffectuee: true,
        dateEnregistrement: new Date().toISOString(),
      });
    }

    const tentativeModifiee = await soumettreTentative(req.tentative.id);

    res.status(200).json({
      success: true,
      tentative: tentativeModifiee,
      message: tentativeModifiee.estValide
        ? "Tentative soumise avec succès : TP réussi"
        : "Tentative soumise avec succès : TP non réussi",
    });
  } catch (error) {
    next(error);
  }
};

// Enregistrer les résultats de la simulation 3D
module.exports.enregistrerResultatSimulation = async (req, res, next) => {
  try {
    const {
      score = 0,
      essais = [],
      volumeMoyen = 0,
      volumeTheorique = 0,
      precision = 0,
      parties = null,
      nombrePartiesRealisees = 0,
      nombrePartiesTotal = 0,
    } = req.body;

    if (req.tentative.dateFin) {
      throw new BadRequest("Cette tentative est déjà terminée");
    }

    const resultatSimulation = {
      score: typeof score === "number" ? Number(score.toFixed(2)) : 0,
      essais: essais || [],
      volumeMoyen: volumeMoyen || 0,
      volumeTheorique: volumeTheorique || 0,
      precision: precision || 0,
      parties: parties || null,
      nombrePartiesRealisees: nombrePartiesRealisees || 0,
      nombrePartiesTotal: nombrePartiesTotal || 0,
      dateEnregistrement: new Date().toISOString(),
    };

    const tentativeModifiee = await enregistrerResultatSimulation(
      req.tentative.id,
      resultatSimulation,
    );

    res.status(200).json({
      success: true,
      tentative: tentativeModifiee,
      message: "Résultats de simulation enregistrés avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Valider une tentative soumise : elle devient la note officielle de l'étudiant pour ce TP
// (Étudiant propriétaire). L'étudiant peut aussi choisir de ne pas valider et de refaire
// une nouvelle tentative : rien ne l'y oblige.
module.exports.validerTentativeController = async (req, res, next) => {
  try {
    if (!req.tentative.dateFin) {
      throw new BadRequest("Cette tentative n'a pas encore été soumise");
    }
    if (req.tentative.estValide) {
      throw new BadRequest("Cette tentative est déjà validée");
    }

    // Une seule note peut être validée par TP : une fois qu'une tentative est validée,
    // impossible d'en valider une autre pour ce même TP (l'étudiant peut toujours refaire
    // des tentatives, mais elles ne pourront plus devenir la note officielle).
    const dejaValidee = await fetchTentativeReference(
      req.tentative.utilisateurId,
      req.tentative.tpId,
    );
    if (dejaValidee) {
      throw new BadRequest(
        "Une note a déjà été validée pour ce TP : impossible d'en valider une autre",
      );
    }

    const tentativeModifiee = await validerTentative(req.tentative.id);

    res.status(200).json({
      success: true,
      tentative: tentativeModifiee,
      message: "Tentative validée : cette note est désormais votre note officielle pour ce TP",
    });
  } catch (error) {
    next(error);
  }
};

// Lister ses propres tentatives (Étudiant)
module.exports.getMesTentatives = async (req, res, next) => {
  try {
    const utilisateurId = req.user.id;
    const { page = 1, limit = 10, tpId } = req.query;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (Number.isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequest(
        "Le paramètre page doit être un nombre entier positif",
      );
    }
    if (Number.isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequest(
        "Le paramètre limit doit être un nombre entier compris entre 1 et 100",
      );
    }

    const filtres = {};
    if (tpId) filtres.tpId = tpId;

    const [tentatives, total] = await Promise.all([
      fetchTentativesByEtudiant(
        utilisateurId,
        pageNumber,
        limitNumber,
        filtres,
      ),
      countTentativesByEtudiant(utilisateurId, filtres),
    ]);

    res.status(200).json({
      success: true,
      tentatives: tentatives,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste de vos tentatives récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les tentatives d'un étudiant (Enseignant responsable de son groupe, ou Administrateur)
module.exports.getTentativesByEtudiant = async (req, res, next) => {
  try {
    const { etudiantId } = req.params;
    const { page = 1, limit = 10, tpId } = req.query;
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);

    if (Number.isNaN(pageNumber) || pageNumber < 1) {
      throw new BadRequest(
        "Le paramètre page doit être un nombre entier positif",
      );
    }
    if (Number.isNaN(limitNumber) || limitNumber < 1 || limitNumber > 100) {
      throw new BadRequest(
        "Le paramètre limit doit être un nombre entier compris entre 1 et 100",
      );
    }

    const filtres = {};
    if (tpId) filtres.tpId = tpId;

    const [tentatives, total] = await Promise.all([
      fetchTentativesByEtudiant(etudiantId, pageNumber, limitNumber, filtres),
      countTentativesByEtudiant(etudiantId, filtres),
    ]);

    res.status(200).json({
      success: true,
      tentatives: tentatives,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des tentatives de l'étudiant récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter la note de référence (la plus récente tentative soumise) d'un étudiant sur un TP
module.exports.getTentativeReference = async (req, res, next) => {
  try {
    const { etudiantId, tpId } = req.params;
    const { role, id: userId } = req.user;

    const tp = await fetchTPById(tpId);
    if (!tp) {
      throw new NotFound("TP introuvable");
    }

    if (role !== "ADMINISTRATEUR" && userId !== etudiantId) {
      if (role !== "ENSEIGNANT") {
        throw new Forbidden("Access Denied");
      }
      const autorise = await estEtudiantDansGroupeEnseignant(
        userId,
        etudiantId,
      );
      if (!autorise) {
        throw new Forbidden(
          "Cet étudiant ne fait partie d'aucun de vos groupes",
        );
      }
    }

    const reference = await fetchTentativeReference(etudiantId, tpId);

    res.status(200).json({
      success: true,
      reference: reference,
      message: reference
        ? "Tentative de référence récupérée avec succès"
        : "Aucune tentative soumise pour ce TP",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter l'évolution des résultats d'un étudiant sur un TP, tentative après tentative
module.exports.getEvolutionTentatives = async (req, res, next) => {
  try {
    const { etudiantId, tpId } = req.params;

    const tp = await fetchTPById(tpId);
    if (!tp) {
      throw new NotFound("TP introuvable");
    }

    const evolution = await fetchEvolutionTentatives(etudiantId, tpId);

    res.status(200).json({
      success: true,
      evolution: evolution,
      message: "Évolution des résultats récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter les statistiques de réussite d'un TP (Enseignant ou Administrateur)
module.exports.getStatistiquesTP = async (req, res, next) => {
  try {
    const { tpId } = req.params;

    const tp = await fetchTPById(tpId);
    if (!tp) {
      throw new NotFound("TP introuvable");
    }

    const statistiques = await fetchStatistiquesTP(tpId);

    res.status(200).json({
      success: true,
      statistiques: statistiques,
      message: "Statistiques du TP récupérées avec succès",
    });
  } catch (error) {
    next(error);
  }
};
