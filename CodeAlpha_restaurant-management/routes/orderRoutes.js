const express = require("express");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const Table = require("../models/Table");
const Inventory = require("../models/Inventory");
const { auth } = require("../middleware/auth");
const router = express.Router();

// POST /api/orders — Place an order
router.post("/", auth, async (req, res) => {
  try {
    const { tableId, items, notes } = req.body;

    // Verify table exists and is occupied/reserved
    const table = await Table.findById(tableId);
    if (!table) return res.status(404).json({ error: "Table not found." });

    // Build order items with prices
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem) return res.status(404).json({ error: `Menu item ${item.menuItemId} not found.` });
      if (!menuItem.isAvailable) return res.status(400).json({ error: `${menuItem.name} is not available.` });

      const lineTotal = menuItem.price * item.quantity;
      totalAmount += lineTotal;
      orderItems.push({ menuItem: menuItem._id, quantity: item.quantity, price: menuItem.price });

      // Auto-deduct inventory for each ingredient
      for (const ingredient of menuItem.ingredients) {
        await Inventory.findOneAndUpdate(
          { name: ingredient },
          { $inc: { quantity: -item.quantity } }
        );
      }
    }

    // Mark table as occupied
    table.status = "occupied";
    await table.save();

    const order = await Order.create({
      table: tableId,
      items: orderItems,
      totalAmount,
      notes,
      servedBy: req.user.id,
    });

    // Check for low stock alerts
    const lowStock = await Inventory.find({ $expr: { $lte: ["$quantity", "$minThreshold"] } });

    const response = { order };
    if (lowStock.length > 0) {
      response.stockAlerts = lowStock.map((s) => `${s.name}: ${s.quantity} ${s.unit} remaining`);
    }

    res.status(201).json(response);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/orders — List orders
router.get("/", auth, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const orders = await Order.find(filter)
      .populate("table")
      .populate("items.menuItem", "name")
      .populate("servedBy", "name")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/orders/:id/status — Update order status
router.patch("/:id/status", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found." });

    order.status = status;
    await order.save();

    // Free table when order is completed
    if (status === "completed") {
      const activeOrders = await Order.countDocuments({
        table: order.table,
        status: { $in: ["pending", "preparing", "served"] },
      });
      if (activeOrders === 0) {
        await Table.findByIdAndUpdate(order.table, { status: "available" });
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
