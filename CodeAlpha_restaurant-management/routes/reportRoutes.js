const express = require("express");
const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const { auth, adminOnly } = require("../middleware/auth");
const router = express.Router();

// GET /api/reports/daily-sales — Today's sales summary
router.get("/daily-sales", auth, adminOnly, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const orders = await Order.find({
      createdAt: { $gte: today, $lt: tomorrow },
      status: { $ne: "cancelled" },
    });

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({
      date: today.toISOString().split("T")[0],
      totalOrders: orders.length,
      totalRevenue,
      completedOrders: orders.filter((o) => o.status === "completed").length,
      pendingOrders: orders.filter((o) => o.status === "pending").length,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/reports/stock-alerts — Low stock items
router.get("/stock-alerts", auth, adminOnly, async (req, res) => {
  try {
    const lowStock = await Inventory.find({ $expr: { $lte: ["$quantity", "$minThreshold"] } });
    res.json({
      alertCount: lowStock.length,
      items: lowStock.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
        minThreshold: i.minThreshold,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
