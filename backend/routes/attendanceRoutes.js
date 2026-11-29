
const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { protect, authorize } = require("../middleware/authMiddleware");

// Get registered students for an event
router.get(
  "/event/:eventId",
  protect,
  authorize("clubHead", "admin"),
  async (req, res) => {
    try {
      const event = await Event.findById(req.params.eventId)
        .populate("club");

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      // Club Head can access only their own club's events
      if (
        req.user.role === "clubHead" &&
        event.club.clubHead.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You cannot access this event"
        });
      }

      const registrations = await Registration.find({
        event: event._id,
        status: "registered"
      }).populate("student", "name email studentId department");

      res.status(200).json({
        count: registrations.length,
        registrations
      });

    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch attendance list",
        error: error.message
      });
    }
  }
);

// Mark student attendance
router.patch(
  "/mark/:registrationId",
  protect,
  authorize("clubHead", "admin"),
  async (req, res) => {
    try {
      const registration = await Registration.findById(
        req.params.registrationId
      );

      if (!registration || registration.status !== "registered") {
        return res.status(404).json({
          message: "Active registration not found"
        });
      }

      const event = await Event.findById(registration.event)
        .populate("club");

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      // Club Head can mark attendance only for their own club
      if (
        req.user.role === "clubHead" &&
        event.club.clubHead.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You cannot mark attendance for this event"
        });
      }

      if (registration.attendance) {
        return res.status(400).json({
          message: "Attendance has already been marked"
        });
      }

      registration.attendance = true;
      registration.attendedAt = new Date();
      registration.markedBy = req.user._id;
      registration.pointsAwarded = 10;

      await registration.save();

      res.status(200).json({
        message: "Attendance marked successfully",
        pointsAwarded: 10,
        registration
      });

    } catch (error) {
      res.status(500).json({
        message: "Failed to mark attendance",
        error: error.message
      });
    }
  }
);

module.exports = router;
