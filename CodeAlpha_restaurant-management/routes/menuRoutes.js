const express = require("express");
const MenuItem = require("../models/MenuItem");
const { auth, adminOnly } = require("../middleware/auth");
const router = express.Router();

// GET /api/menu — View menu (public)
router.get("/", async (req, res) => {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};
    const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/menu/:id — Get single item
router.get("/:id", async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ error: "Item not found." });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/menu — Add menu item (admin)
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PUT /api/menu/:id — Update item (admin)
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: "Item not found." });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/menu/:id — Remove item (admin)
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ message: "Item deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
