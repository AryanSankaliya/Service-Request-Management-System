const express = require("express");
const router = express.Router();
const serviceRequestController = require("../controllers/ServiceRequest.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 0. GET STATS (Must be before /:id to avoid conflict)
router.get("/stats", verifyToken, serviceRequestController.getStats);

// 1. GET ALL (with optional filters in query)
router.get("/", verifyToken, serviceRequestController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceRequestController.getById);

// 3. INSERT (POST)
router.post("/", verifyToken, serviceRequestController.insert);

// 4. UPDATE (PUT)
router.put("/:id", verifyToken, serviceRequestController.update);

// 5. DELETE ALL (Must be before /:id to avoid conflict)
router.delete("/all", verifyToken, serviceRequestController.deleteAll);

// 6. DELETE BY ID
router.delete("/:id", verifyToken, serviceRequestController.deleteById);

module.exports = router;

