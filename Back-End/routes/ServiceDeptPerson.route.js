const express = require("express");
const router = express.Router();
const serviceDeptPersonController = require("../controllers/ServiceDeptPerson.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceDeptPersonController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceDeptPersonController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceDeptPersonController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceDeptPersonController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceDeptPersonController.deleteById);

module.exports = router;
