const express = require("express");
const router = express.Router();
const validUrl = require("valid-url");
const { nanoid } = require("nanoid");
const Url = require("../models/Url");

// POST /api/url/shorten — Create short URL
router.post("/shorten", async (req, res) => {
  const { longUrl } = req.body;
  const baseUrl = process.env.BASE_URL || "http://localhost:5000";

  if (!validUrl.isUri(longUrl)) {
    return res.status(400).json({ error: "Invalid URL provided" });
  }

  try {
    // Check if URL already exists
    let url = await Url.findOne({ longUrl });
    if (url) {
      return res.json({
        longUrl: url.longUrl,
        shortUrl: `${baseUrl}/${url.shortCode}`,
        shortCode: url.shortCode,
      });
    }

    // Create new short URL
    const shortCode = nanoid(7);
    url = new Url({ longUrl, shortCode });
    await url.save();

    res.status(201).json({
      longUrl: url.longUrl,
      shortUrl: `${baseUrl}/${shortCode}`,
      shortCode,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/url/all — List all URLs
router.get("/all", async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });
    res.json(urls);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/url/:code — Delete a short URL
router.delete("/:code", async (req, res) => {
  try {
    const url = await Url.findOneAndDelete({ shortCode: req.params.code });
    if (!url) return res.status(404).json({ error: "URL not found" });
    res.json({ message: "URL deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
