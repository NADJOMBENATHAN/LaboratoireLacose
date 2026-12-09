const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

module.exports = {
  Utilisateur: prisma.utilisateur,
  Groupe: prisma.groupe,
  TP: prisma.TP,
  Equipement: prisma.equipement,
  Manipulation: prisma.manipulation,
  Notification: prisma.notification,
  Tentative: prisma.tentative,
  Publication: prisma.publication,
  Reaction: prisma.reaction,
  Reactif: prisma.reactif,
  EtapeAttendue: prisma.etapeAttendue,
  prisma: prisma,
};
