const express = require("express");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const upload = require("../middleware/upload");
const { auth, roleCheck } = require("../middleware/auth");
const router = express.Router();

// POST /api/applications — Apply for a job (candidate)
router.post("/", auth, roleCheck("candidate"), upload.single("resume"), async (req, res) => {
  try {
    const { jobId, coverLetter } = req.body;

    const job = await Job.findById(jobId);
    if (!job || !job.isActive) return res.status(404).json({ error: "Job not found or closed." });

    const existing = await Application.findOne({ job: jobId, candidate: req.user.id });
    if (existing) return res.status(400).json({ error: "Already applied for this job." });

    // Use uploaded resume or fallback to profile resume
    let resumePath = req.file?.path;
    if (!resumePath) {
      const user = await User.findById(req.user.id);
      resumePath = user.resumePath;
    }
    if (!resumePath) return res.status(400).json({ error: "Please upload a resume." });

    const application = await Application.create({
      job: jobId,
      candidate: req.user.id,
      resumePath,
      coverLetter,
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/applications/my — Candidate's applications
router.get("/my", auth, roleCheck("candidate"), async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user.id })
      .populate("job", "title company location type")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/applications/job/:jobId — Applications for a job (employer)
router.get("/job/:jobId", auth, roleCheck("employer", "admin"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ error: "Job not found." });
    if (job.employer.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized." });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate("candidate", "name email skills bio")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/applications/:id/status — Update status (employer)
router.patch("/:id/status", auth, roleCheck("employer", "admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate("job");
    if (!application) return res.status(404).json({ error: "Application not found." });

    if (application.job.employer.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not authorized." });
    }

    application.status = status;
    await application.save();
    res.json({ message: `Application status updated to ${status}.`, application });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/applications/:id/withdraw — Withdraw application (candidate)
router.patch("/:id/withdraw", auth, roleCheck("candidate"), async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, candidate: req.user.id });
    if (!application) return res.status(404).json({ error: "Application not found." });

    application.status = "withdrawn";
    await application.save();
    res.json({ message: "Application withdrawn.", application });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
