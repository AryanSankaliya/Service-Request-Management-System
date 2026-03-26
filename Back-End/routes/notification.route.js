const express = require("express");
const router = express.Router();
const notificationController = require("../controllers/notification.controller");
const auth = require("../middleware/auth.middleware");

router.use(auth.verifyToken);

router.get("/summary", notificationController.getSummary);
router.get("/", notificationController.getUserNotifications);
router.put("/read-all", notificationController.markAllAsRead);
router.put("/:id/read", notificationController.markAsRead);

module.exports = router;
