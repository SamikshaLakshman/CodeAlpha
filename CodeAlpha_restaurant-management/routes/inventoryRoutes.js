const express = require("express");
const Inventory = require("../models/Inventory");
const { auth, adminOnly } = require("../middleware/auth");
const router = express.Router();

// GET /api/inventory — List all inventory
router.get("/", auth, async (req, res) => {
  try {
    const items = await Inventory.find().sort({ name: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/inventory/low-stock — Items below threshold
router.get("/low-stock", auth, async (req, res) => {
  try {
    const items = await Inventory.find({ $expr: { $lte: ["$quantity", "$minThreshold"] } });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/inventory — Add inventory item (admin)
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/inventory/:id/restock — Restock item (admin)
router.patch("/:id/restock", auth, adminOnly, async (req, res) => {
  try {
    const { quantity } = req.body;
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { $inc: { quantity }, lastRestocked: new Date() },
      { new: true }
    );
    if (!item) return res.status(404).json({ error: "Item not found." });
    res.json({ message: `Restocked ${item.name}.`, item });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PUT /api/inventory/:id — Update item details (admin)
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ error: "Item not found." });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
