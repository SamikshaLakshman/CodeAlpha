const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const upload = require("../middleware/upload");
const { auth } = require("../middleware/auth");
const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, company, skills, bio } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "Name, email, password and role are required." });
    }

    if (role === "employer" && !company) {
      return res.status(400).json({ error: "Company name required for employers." });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: "Email already registered." });

    const user = await User.create({ name, email, password, role, company, skills, bio });
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    res.status(201).json({ token, user: { id: user._id, name, email, role, company } });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(400).json({ error: "Invalid credentials." });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    res.json({ token, user: { id: user._id, name: user.name, email, role: user.role, company: user.company } });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/auth/upload-resume — Upload resume (candidate)
router.post("/upload-resume", auth, upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded." });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { resumePath: req.file.path },
      { new: true }
    );
    res.json({ message: "Resume uploaded.", resumePath: user.resumePath });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/auth/profile
router.get("/profile", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
