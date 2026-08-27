const express = require("express");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { auth, adminOnly } = require("../middleware/auth");
const router = express.Router();

// GET /api/events — List all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find()
      .populate("organizer", "name email")
      .sort({ date: 1 });

    const eventsWithCount = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await Registration.countDocuments({
          event: event._id,
          status: "confirmed",
        });
        return { ...event.toObject(), registrationCount };
      })
    );

    res.json(eventsWithCount);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/events/:id — Event details
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate("organizer", "name email");
    if (!event) return res.status(404).json({ error: "Event not found." });

    const registrationCount = await Registration.countDocuments({
      event: event._id,
      status: "confirmed",
    });

    res.json({ ...event.toObject(), registrationCount });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// POST /api/events — Create event (admin only)
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { title, description, date, location, maxAttendees, category } = req.body;
    const event = await Event.create({
      title,
      description,
      date,
      location,
      maxAttendees,
      category,
      organizer: req.user.id,
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PUT /api/events/:id — Update event (admin only)
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!event) return res.status(404).json({ error: "Event not found." });
    res.json(event);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/events/:id — Delete event (admin only)
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ error: "Event not found." });
    await Registration.deleteMany({ event: req.params.id });
    res.json({ message: "Event deleted." });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
