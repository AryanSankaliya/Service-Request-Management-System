const userService = require("../services/user.service");

// 1. REGISTER
async function register(req, res) {
    try {
        const result = await userService.register(req.body);
        if (result.error) {
            return res.status(400).json(result);
        }
        return res.status(201).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 2. LOGIN
async function login(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: true, message: "Email and Password are required" });
        }
        const result = await userService.login(email, password);
        if (result.error) {
            return res.status(401).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 3. GET ALL
async function getAll(req, res) {
    try {
        const result = await userService.getAll();
        if (result.error) {
            return res.status(500).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 4. GET BY ID
async function getById(req, res) {
    try {
        const result = await userService.getById(req.params.id);
        if (result.error) {
            return res.status(404).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

module.exports = {
    register,
    login,
    getAll,
    getById
};
