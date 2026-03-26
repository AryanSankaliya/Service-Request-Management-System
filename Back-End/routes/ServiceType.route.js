const express = require("express");
const router = express.Router();
const serviceTypeController = require("../controllers/ServiceType.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceTypeController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceTypeController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceTypeController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceTypeController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceTypeController.deleteById);

module.exports = router;
