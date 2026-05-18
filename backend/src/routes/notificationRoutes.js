const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/authMiddleware");
const notificationController = require("../controllers/notificationController");

router.get(
  "/notifications",
  authMiddleware,
  notificationController.getNotifications,
);
router.get(
  "/debug/notifications",
  authMiddleware,
  notificationController.debugNotifications,
);
router.post(
  "/debug/notifications/create",
  authMiddleware,
  notificationController.debugCreateNotification,
);
router.patch(
  "/notifications/:id/read",
  authMiddleware,
  notificationController.markAsRead,
);
router.patch(
  "/notifications/read-all",
  authMiddleware,
  notificationController.markAllAsRead,
);
router.delete(
  "/notifications/:id",
  authMiddleware,
  notificationController.deleteNotification,
);

module.exports = router;
