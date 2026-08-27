const express = require("express");
const Job = require("../models/Job");
const { auth, roleCheck } = require("../middleware/auth");
const router = express.Router();

// GET /api/jobs/employer/my — Employer's own jobs (must be BEFORE /:id)
router.get("/employer/my", auth, roleCheck("employer"), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user.id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/jobs — Search/filter jobs (public)
router.get("/", async (req, res) => {
  try {
    const { search, location, type, skills, page = 1, limit = 10 } = req.query;
    const filter = { isActive: true };

    if (search) filter.$text = { $search: search };
    if (location) filter.location = { $regex: location, $options: "i" };
    if (type) filter.type = type;
    if (skills) filter.skills = { $in: skills.split(",").map((s) => s.trim()) };

    const jobs = await Job.find(filter)
      .populate("employer", "name company")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Job.countDocuments(filter);

    res.json({ jobs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/jobs/:id — Job details
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("employer", "name company email");
    if (!job) return res.status(404).json({ error: "Job not found." });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/jobs — Post a job (employer)
router.post("/", auth, roleCheck("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, employer: req.user.id });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PUT /api/jobs/:id — Update job (employer who owns it)
router.put("/:id", auth, roleCheck("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: "Job not found." });
    if (job.employer.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized." });
    }

    Object.assign(job, req.body);
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/jobs/:id — Delete job
router.delete("/:id", auth, roleCheck("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: "Job not found." });
    if (job.employer.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized." });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: "Job deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
