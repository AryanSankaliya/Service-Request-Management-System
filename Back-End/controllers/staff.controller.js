const staffService = require("../services/staff.service");

// 1. GET ALL
async function getAll(req, res) {
    try {
        const result = await staffService.getAll();
        if (result.error) {
            return res.status(500).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 2. GET BY ID
async function getById(req, res) {
    try {
        const result = await staffService.getById(req.params.id);
        if (result.error) {
            return res.status(500).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 3. INSERT 
async function insert(req, res) {
    try {
        const result = await staffService.insert(req.body);
        if (result.error) {
            return res.status(500).json(result);
        }
        return res.status(201).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 4. UPDATE
async function update(req, res) {
    try {
        const result = await staffService.update(req.params.id, req.body);
        if (result.error) {
            return res.status(500).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 5. DELETE
async function deleteById(req, res) {
    try {
        const result = await staffService.deleteById(req.params.id);
        if (result.error) {
            return res.status(500).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

// 6. LOGIN
async function login(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: true, message: "Email and Password are required" });
        }
        const result = await staffService.login(email, password);
        if (result.error) {
            return res.status(401).json(result);
        }
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({ error: true, message: error.message });
    }
}

module.exports = {
    getAll,
    getById,
    insert,
    update,
    deleteById,
    login
};
