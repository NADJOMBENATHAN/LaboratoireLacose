const { Utilisateur, prisma } = require("../prisma/DBInit");

module.exports.createUser = async (nom, prenom, email, motDePasse, role) => {
  return await Utilisateur.create({
    data: {
      nom: nom,
      prenom: prenom,
      email: email,
      motDePasse: motDePasse,
      role: role,
    },
  });
};

module.exports.fetchUserByEmail = async (email) => {
  return await Utilisateur.findUnique({
    where: {
      email: email,
    },
  });
};

module.exports.fetchUserById = async (userId) => {
  return await Utilisateur.findUnique({
    where: {
      id: userId,
    },
  });
};

module.exports.updateUserPassword = async (userId, hashedPassword) => {
  return await Utilisateur.update({
    where: { id: userId },
    data: { motDePasse: hashedPassword },
  });
};

module.exports.fetchAllUsers = async (page, limit, role) => {
  const skip = (page - 1) * limit;
  const where = role ? { role: role } : {};
  return await Utilisateur.findMany({
    skip: skip,
    take: limit,
    where: where,
    select: {
      id: true,
      nom: true,
      prenom: true,
      email: true,
      role: true,
      dateCreation: true,
    },
  });
};

module.exports.removeUserById = async (userId) => {
  if (prisma) {
    return await prisma.$transaction(async (tx) => {
      await tx.notification.deleteMany({ where: { utilisateurId: userId } });
      await tx.tentative.deleteMany({ where: { utilisateurId: userId } });
      await tx.publication.deleteMany({ where: { utilisateurId: userId } });
      const groupes = await tx.groupe.findMany({
        where: { etudiants: { some: { id: userId } } },
        select: { id: true },
      });
      for (const g of groupes) {
        await tx.groupe.update({
          where: { id: g.id },
          data: { etudiants: { disconnect: { id: userId } } },
        });
      }
      return await tx.utilisateur.delete({
        where: { id: userId },
      });
    });
  }

  return await Utilisateur.delete({
    where: {
      id: userId,
    },
  });
};
