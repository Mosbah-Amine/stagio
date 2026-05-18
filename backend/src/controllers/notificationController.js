const prisma = require("../utils/prisma");

const ALLOWED_NOTIFICATION_TYPES = [
  "APPLICATION_RECEIVED",
  "APPLICATION_ACCEPTED",
  "APPLICATION_REJECTED",
  "INTERNSHIP_VALIDATED",
  "INTERNSHIP_REJECTED",
  "PROFILE_VERIFIED",
];

const createNotification = async ({
  userId,
  type,
  title,
  message = "",
  relatedId = null,
}) => {
  if (!prisma || !prisma.notification) {
    const msg =
      "Prisma client does not expose `notification` model. Run `npx prisma generate` and restart the server.";
    console.error(msg);
    throw new Error(msg);
  }

  if (!userId || !type || !title) {
    console.error("createNotification missing required params", {
      userId,
      type,
      title,
    });
    throw new Error("Missing required params for createNotification");
  }

  const normalizedType = String(type).toUpperCase();
  if (!ALLOWED_NOTIFICATION_TYPES.includes(normalizedType)) {
    console.error("createNotification invalid type", { type, normalizedType });
    throw new Error(`Invalid notification type: ${type}`);
  }

  // ensure target user exists
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!target) {
    console.error("createNotification target user not found", { userId });
    throw new Error("Target user not found");
  }

  const created = await prisma.notification.create({
    data: {
      userId,
      notificationType: normalizedType,
      title,
      message,
      relatedId,
    },
  });

  return created;
};

const getNotifications = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    res.json({ success: true, notifications });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not fetch notifications" });
  }
};

const markAsRead = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const { id } = req.params;
    const notif = await prisma.notification.updateMany({
      where: { id, userId },
      data: { read: true },
    });
    res.json({ success: true, updated: notif.count });
  } catch (error) {
    console.error("Error marking notification read:", error);
    res.status(500).json({ success: false, message: "Could not mark as read" });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const result = await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
    res.json({ success: true, updated: result.count });
  } catch (error) {
    console.error("Error marking all notifications read:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not mark all as read" });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId)
      return res.status(401).json({ success: false, message: "Unauthorized" });

    const { id } = req.params;
    const result = await prisma.notification.deleteMany({
      where: { id, userId },
    });
    res.json({ success: true, deleted: result.count });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not delete notification" });
  }
};

const debugNotifications = async (req, res) => {
  try {
    const queryUserId = req.query.userId;
    if (!queryUserId)
      return res
        .status(400)
        .json({ success: false, message: "userId query param required" });

    if (req.user.role !== "ADMIN" && req.user.id !== queryUserId) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const notifications = await prisma.notification.findMany({
      where: { userId: queryUserId },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    res.json({ success: true, notifications });
  } catch (error) {
    console.error("Error in debugNotifications:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const debugCreateNotification = async (req, res) => {
  try {
    if (req.user.role !== "ADMIN")
      return res.status(403).json({ success: false, message: "Access denied" });

    const { userId, type, title, message, relatedId } = req.body;
    if (!userId || !type || !title)
      return res
        .status(400)
        .json({
          success: false,
          message: "userId, type and title are required",
        });

    const normalizedType = String(type).toUpperCase();
    if (!ALLOWED_NOTIFICATION_TYPES.includes(normalizedType))
      return res
        .status(400)
        .json({
          success: false,
          message: `Invalid notification type. Allowed: ${ALLOWED_NOTIFICATION_TYPES.join(",")}`,
        });

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!targetUser)
      return res
        .status(400)
        .json({ success: false, message: "Target userId not found" });

    const created = await createNotification({
      userId,
      type: normalizedType,
      title,
      message: message || "",
      relatedId: relatedId || null,
    });
    res.json({ success: true, notification: created });
  } catch (error) {
    console.error("Error in debugCreateNotification:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  debugNotifications,
  debugCreateNotification,
};
