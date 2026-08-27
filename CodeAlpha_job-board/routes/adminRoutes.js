const express = require("express");
const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const { auth, roleCheck } = require("../middleware/auth");
const router = express.Router();

// GET /api/admin/stats — Platform statistics
router.get("/stats", auth, roleCheck("admin"), async (req, res) => {
  try {
    const [totalUsers, totalJobs, totalApplications, activeJobs] = await Promise.all([
      User.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
      Job.countDocuments({ isActive: true }),
    ]);

    const candidateCount = await User.countDocuments({ role: "candidate" });
    const employerCount = await User.countDocuments({ role: "employer" });

    const statusBreakdown = await Application.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    res.json({
      totalUsers,
      candidateCount,
      employerCount,
      totalJobs,
      activeJobs,
      totalApplications,
      applicationsByStatus: statusBreakdown,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/admin/users — List all users
router.get("/users", auth, roleCheck("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/admin/users/:id — Delete user
router.delete("/users/:id", auth, roleCheck("admin"), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
