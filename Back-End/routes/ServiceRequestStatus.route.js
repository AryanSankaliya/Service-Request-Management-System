const express = require("express");
const router = express.Router();
const serviceRequestStatusController = require("../controllers/ServiceRequestStatus.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceRequestStatusController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceRequestStatusController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceRequestStatusController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceRequestStatusController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceRequestStatusController.deleteById);

module.exports = router;