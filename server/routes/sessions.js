
const express = require("express");
const jwt = require("jsonwebtoken");
const Session = require("../models/Session");

const router = express.Router();

// Authentication Middleware
const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Not authorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// Get all sessions
router.get("/", protect, async (req, res) => {
  try {
    const sessions = await Session.find({ user: req.userId }).sort({
      date: 1,
    });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a session
router.post("/", protect, async (req, res) => {
  try {
    const { subject, topic, date, duration, reminderTime } = req.body;

    if (!subject || !topic || !date || !duration || !reminderTime) {
      return res.status(400).json({
        message: "Subject, topic, date, duration and reminder time are required",
      });
    }

    const session = await Session.create({
      user: req.userId,
      subject,
      topic,
      date,
      duration,
      reminderTime,
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Edit a session
router.put("/:id", protect, async (req, res) => {
  try {
    const { subject, topic, date, duration, reminderTime } = req.body;

    if (!subject || !date || !duration || !reminderTime) {
      return res.status(400).json({
        message: "Subject, date, duration and reminder time are required",
      });
    }

    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { subject, topic, date, duration, reminderTime },
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update session status
router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const session = await Session.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { status },
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete session
router.delete("/:id", protect, async (req, res) => {
  try {
    const session = await Session.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }

    res.json({ message: "Session deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
