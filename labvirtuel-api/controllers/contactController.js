const { Utilisateur, Notification } = require("../prisma/DBInit");
const { BadRequest } = require("../utils/appError");

module.exports.sendContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !name.trim()) {
      throw new BadRequest("Le nom est obligatoire.");
    }
    if (!email || !email.trim()) {
      throw new BadRequest("L'adresse email est obligatoire.");
    }
    if (!message || !message.trim()) {
      throw new BadRequest("Le message est obligatoire.");
    }

    // Trouver les administrateurs pour leur envoyer une notification interne
    const admins = await Utilisateur.findMany({
      where: { role: "ADMINISTRATEUR" },
      select: { id: true },
    });

    const notifContent = `Message reçu de ${name} (${email}) - Objet : "${subject || "Sans objet"}" : ${message.slice(0, 150)}${message.length > 150 ? "..." : ""}`;

    for (const admin of admins) {
      await Notification.create({
        data: {
          contenu: notifContent,
          utilisateurId: admin.id,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: "Votre message a été transmis avec succès au laboratoire.",
    });
  } catch (error) {
    next(error);
  }
};
