
const express = require("express");
const router = express.Router();

const Event = require("../models/Event");
const Club = require("../models/Club");
const { protect, authorize } = require("../middleware/authMiddleware");

// Get all events
router.get("/", async (req, res) => {
  try {
    const events = await Event.find()
      .populate("club", "name category logo")
      .populate("createdBy", "name");

    res.status(200).json({
      count: events.length,
      events
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch events",
      error: error.message
    });
  }
});

// Create event (Club Head or Admin)
router.post(
  "/",
  protect,
  authorize("clubHead", "admin"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        club,
        date,
        venue,
        seatLimit,
        banner
      } = req.body;

      if (
        !title ||
        !description ||
        !club ||
        !date ||
        !venue ||
        !seatLimit
      ) {
        return res.status(400).json({
          message: "All required event fields must be provided"
        });
      }

      const clubData = await Club.findById(club);

      if (!clubData || !clubData.isActive) {
        return res.status(404).json({
          message: "Active club not found"
        });
      }

      // Club Head can create events only for their own club
      if (
        req.user.role === "clubHead" &&
        clubData.clubHead.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can create events only for your own club"
        });
      }

      const newEvent = await Event.create({
        title,
        description,
        club,
        date,
        venue,
        seatLimit,
        banner: banner || "",
        createdBy: req.user._id
      });

      res.status(201).json({
        message: "Event created successfully",
        event: newEvent
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to create event",
        error: error.message
      });
    }
  }
);

// Update event banner (Admin only)
router.patch(
  "/:id/banner",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { banner } = req.body;

      if (typeof banner !== "string") {
        return res.status(400).json({
          message: "A valid banner URL is required"
        });
      }

      const event = await Event.findByIdAndUpdate(
        req.params.id,
        { banner: banner.trim() },
        { new: true, runValidators: true }
      );

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      res.status(200).json({
        message: "Event banner updated successfully",
        event
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update event banner",
        error: error.message
      });
    }
  }
);

// Get one event by ID
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate("club", "name category logo")
      .populate("createdBy", "name");

    if (!event) {
      return res.status(404).json({
        message: "Event not found"
      });
    }

    res.status(200).json({ event });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch event",
      error: error.message
    });
  }
});

module.exports = router;
