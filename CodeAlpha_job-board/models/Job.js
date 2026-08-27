const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    type: { type: String, enum: ["full-time", "part-time", "contract", "internship", "remote"], required: true },
    salary: { min: Number, max: Number, currency: { type: String, default: "USD" } },
    skills: [{ type: String }],
    experience: { type: String },
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isActive: { type: Boolean, default: true },
    deadline: { type: Date },
  },
  { timestamps: true }
);

// Text index for search
jobSchema.index({ title: "text", description: "text", skills: "text", location: "text" });

module.exports = mongoose.model("Job", jobSchema);
