const {
  addPublication,
  fetchPublicationById,
  fetchAllPublications,
  countPublications,
  modifyPublication,
  deletePublication,
} = require("../services/publicationService");
const { BadRequest, NotFound } = require("../utils/appError");

// Créer une publication (Administrateur uniquement)
module.exports.createPublication = async (req, res, next) => {
  try {
    const { titre, contenu, type } = req.body;

    const publication = await addPublication(titre, contenu, type, req.user.id);

    res.status(201).json({
      success: true,
      publication: publication,
      message: "Publication créée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Consulter le détail d'une publication (accès public, aucune authentification requise)
module.exports.getPublicationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const publication = await fetchPublicationById(id);
    if (!publication) {
      throw new NotFound("Publication non trouvée");
    }

    res.status(200).json({
      success: true,
      publication: publication,
      message: "Publication trouvée",
    });
  } catch (error) {
    next(error);
  }
};

// Lister les publications et actualités, avec pagination et filtre optionnel par type
module.exports.getAllPublications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type } = req.query;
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

    const filtres = {};
    if (type) filtres.type = type;

    const [publications, total] = await Promise.all([
      fetchAllPublications(pageNumber, limitNumber, filtres),
      countPublications(filtres),
    ]);

    res.status(200).json({
      success: true,
      publications: publications,
      pagination: {
        page: pageNumber,
        limit: limitNumber,
        total: total,
        totalPages: Math.max(Math.ceil(total / limitNumber), 1),
      },
      message: "Liste des publications récupérée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Modifier une publication (Administrateur uniquement)
module.exports.updatePublication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { titre, contenu, type } = req.body;

    const publication = await fetchPublicationById(id);
    if (!publication) {
      throw new NotFound("Publication non trouvée");
    }

    const donnees = {};
    if (titre !== undefined) donnees.titre = titre;
    if (contenu !== undefined) donnees.contenu = contenu;
    if (type !== undefined) donnees.type = type;

    const publicationModifiee = await modifyPublication(id, donnees);

    res.status(200).json({
      success: true,
      publication: publicationModifiee,
      message: "Publication modifiée avec succès",
    });
  } catch (error) {
    next(error);
  }
};

// Supprimer une publication (Administrateur uniquement)
module.exports.removePublication = async (req, res, next) => {
  try {
    const { id } = req.params;

    const publication = await fetchPublicationById(id);
    if (!publication) {
      throw new NotFound("Publication non trouvée");
    }

    await deletePublication(id);

    res.status(200).json({
      success: true,
      message: "Publication supprimée avec succès",
    });
  } catch (error) {
    next(error);
  }
};
