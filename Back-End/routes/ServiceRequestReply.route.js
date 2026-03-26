const express = require("express");
const router = express.Router();
const serviceRequestReplyController = require("../controllers/ServiceRequestReply.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceRequestReplyController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceRequestReplyController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceRequestReplyController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceRequestReplyController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceRequestReplyController.deleteById);

module.exports = router;
