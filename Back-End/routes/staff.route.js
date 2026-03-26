const express = require("express");
const router = express.Router();
const staffController = require("../controllers/staff.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, staffController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, staffController.getById);

// 3. INSERT 
router.post("/", verifyToken, staffController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, staffController.update);

// 5. DELETE
router.delete("/:id", verifyToken, staffController.deleteById);

// 6. LOGIN
router.post("/login", staffController.login);

module.exports = router;

