const express = require("express");
const protect = require("../middleware/authMiddleware");
const Category = require("../models/categories");

const router = express.Router();
router.use(protect);

// GET /api/categories -> my categories
router.get("/", async function (req, res) {
    const categories = await Category.find({ userId: req.user.id }).sort({ name: 1 });
    res.json(categories);
});

// POST /api/categories  body: { name, type }
router.post("/", async function (req, res) {
    const { name, type } = req.body;
    const category = await Category.create({ userId: req.user.id, name, type });
    res.status(201).json(category);
});

module.exports = router;