const { Notification } = require("../prisma/DBInit");

module.exports.createNotification = async (message, userId) => {
  return await Notification.create({
    data: {
      contenu: message,
      utilisateurId: userId,
    },
  });
};

module.exports.fetchNotificationByUserId = (userId) => {
  return Notification.findMany({
    where: {
      utilisateurId: userId,
    },
    orderBy: { dateEnvoi: "desc" },
  });
};

module.exports.markNotificationAsRead = async (notificationId, userId) => {
  return await Notification.updateMany({
    where: {
      id: notificationId,
      utilisateurId: userId,
    },
    data: {
      lu: true,
    },
  });
};

module.exports.markAllNotificationsAsRead = async (userId) => {
  return await Notification.updateMany({
    where: {
      utilisateurId: userId,
      lu: false,
    },
    data: {
      lu: true,
    },
  });
};
