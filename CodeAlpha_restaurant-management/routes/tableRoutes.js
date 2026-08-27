const express = require("express");
const Table = require("../models/Table");
const { auth, adminOnly } = require("../middleware/auth");
const router = express.Router();

// GET /api/tables — List all tables
router.get("/", auth, async (req, res) => {
  try {
    const tables = await Table.find().sort({ number: 1 });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/tables/available — Get available tables
router.get("/available", auth, async (req, res) => {
  try {
    const { capacity } = req.query;
    const filter = { status: "available" };
    if (capacity) filter.capacity = { $gte: Number(capacity) };
    const tables = await Table.find(filter).sort({ capacity: 1 });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/tables — Create table (admin)
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json(table);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/tables/:id/reserve — Reserve a table
router.patch("/:id/reserve", auth, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ error: "Table not found." });
    if (table.status !== "available") return res.status(400).json({ error: "Table not available." });

    table.status = "reserved";
    await table.save();
    res.json({ message: `Table ${table.number} reserved.`, table });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/tables/:id/free — Free a table
router.patch("/:id/free", auth, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, { status: "available" }, { new: true });
    if (!table) return res.status(404).json({ error: "Table not found." });
    res.json({ message: `Table ${table.number} is now available.`, table });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
