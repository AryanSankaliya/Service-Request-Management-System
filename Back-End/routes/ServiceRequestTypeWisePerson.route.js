const express = require("express");
const router = express.Router();
const serviceRequestTypeWisePersonController = require("../controllers/ServiceRequestTypeWisePerson.controller");
const { verifyToken } = require("../middleware/auth.middleware");

// 1. GET ALL
router.get("/", verifyToken, serviceRequestTypeWisePersonController.getAll);

// 2. GET BY ID
router.get("/:id", verifyToken, serviceRequestTypeWisePersonController.getById);

// 3. INSERT
router.post("/", verifyToken, serviceRequestTypeWisePersonController.insert);

// 4. UPDATE
router.put("/:id", verifyToken, serviceRequestTypeWisePersonController.update);

// 5. DELETE
router.delete("/:id", verifyToken, serviceRequestTypeWisePersonController.deleteById);

module.exports = router;
