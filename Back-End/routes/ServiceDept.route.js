const express = require("express");
const router = express.Router();
const serviceDeptController = require("../controllers/ServiceDept.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceDeptController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceDeptController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceDeptController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceDeptController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceDeptController.deleteById);

module.exports = router;
