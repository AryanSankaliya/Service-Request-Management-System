const express = require("express");
const router = express.Router();
const serviceRequestTypeController = require("../controllers/ServiceRequestType.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceRequestTypeController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceRequestTypeController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceRequestTypeController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceRequestTypeController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceRequestTypeController.deleteById);

module.exports = router;
