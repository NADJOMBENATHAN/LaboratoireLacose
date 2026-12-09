const {
  addManipulation,
  fetchManipulationsByTentative,
} = require("../services/manipulationService");

// Enregistrer une manipulation effectuée pendant une tentative (Étudiant)
module.exports.createManipulation = async (req, res, next) => {
  try {
    const { typeAction } = req.body;

    const manipulation = await addManipulation(req.tentative.id, typeAction);

    res.status(201).json({
      success: true,
      manipulation: manipulation,
      message: "Manipulation enregistrée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter les manipulations d'une tentative
module.exports.getManipulationsByTentative = async (req, res, next) => {
  try {
    const manipulations = await fetchManipulationsByTentative(req.tentative.id);

    res.status(200).json({
      success: true,
      manipulations: manipulations,
      message: "Manipulations de la tentative récupérées avec succès",
    });
  } catch (error) {
    next(error);
  }
};
