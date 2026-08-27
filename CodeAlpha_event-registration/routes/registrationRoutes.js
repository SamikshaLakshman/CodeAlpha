const express = require("express");
const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { auth } = require("../middleware/auth");
const router = express.Router();

// POST /api/registrations — Register for an event
router.post("/", auth, async (req, res) => {
  try {
    const { eventId } = req.body;
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ error: "Event not found." });

    // Check capacity
    const count = await Registration.countDocuments({ event: eventId, status: "confirmed" });
    if (count >= event.maxAttendees) {
      return res.status(400).json({ error: "Event is full." });
    }

    // Check duplicate
    const existing = await Registration.findOne({ user: req.user.id, event: eventId });
    if (existing && existing.status === "confirmed") {
      return res.status(400).json({ error: "Already registered for this event." });
    }

    if (existing && existing.status === "cancelled") {
      existing.status = "confirmed";
      await existing.save();
      return res.json(existing);
    }

    const registration = await Registration.create({ user: req.user.id, event: eventId });
    res.status(201).json(registration);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// GET /api/registrations/my — Get current user's registrations
router.get("/my", auth, async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user.id })
      .populate("event")
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/registrations/:id/cancel — Cancel registration
router.patch("/:id/cancel", auth, async (req, res) => {
  try {
    const registration = await Registration.findOne({ _id: req.params.id, user: req.user.id });
    if (!registration) return res.status(404).json({ error: "Registration not found." });

    registration.status = "cancelled";
    await registration.save();
    res.json({ message: "Registration cancelled.", registration });
  } catch (err) {
    res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;
