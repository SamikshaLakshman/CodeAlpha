const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: {
      type: String,
      enum: ["appetizer", "main", "dessert", "beverage", "side"],
      required: true,
    },
    isAvailable: { type: Boolean, default: true },
    ingredients: [{ type: String }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
