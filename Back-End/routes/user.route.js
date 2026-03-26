const express = require("express")
const router = express.Router();
const userController = require("../controllers/user.controller");

// 1. REGISTER
router.post("/register", userController.register);

// 2. LOGIN
router.post("/login", userController.login);

// 3. GET ALL 
router.get("/", userController.getAll);

// 4. GET BY ID
router.get("/:id", userController.getById);

module.exports = router;

