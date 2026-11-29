
const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { protect, authorize } = require("../middleware/authMiddleware");

// Register for an event (Student only)
router.post(
  "/:eventId",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const { eventId } = req.params;

      const event = await Event.findById(eventId);

      if (!event || event.status !== "upcoming") {
        return res.status(404).json({
          message: "Upcoming event not found"
        });
      }

      if (new Date(event.date) <= new Date()) {
        return res.status(400).json({
          message: "Registration for this event is closed"
        });
      }

      if (event.registrationsCount >= event.seatLimit) {
        return res.status(400).json({
          message: "No seats available for this event"
        });
      }

      const existingRegistration = await Registration.findOne({
        student: req.user._id,
        event: eventId
      });

      if (existingRegistration?.status === "registered") {
        return res.status(400).json({
          message: "You are already registered for this event"
        });
      }

      let registration;

      if (existingRegistration) {
        existingRegistration.status = "registered";
        existingRegistration.attendance = false;
        existingRegistration.attendedAt = null;
        existingRegistration.markedBy = null;
        existingRegistration.pointsAwarded = 0;

        registration = await existingRegistration.save();
      } else {
        registration = await Registration.create({
          student: req.user._id,
          event: eventId
        });
      }

      event.registrationsCount += 1;
      await event.save();

      res.status(201).json({
        message: "Event registration successful",
        registration
      });

    } catch (error) {
      res.status(500).json({
        message: "Registration failed",
        error: error.message
      });
    }
  }
);

// Get logged-in student's registrations
router.get(
  "/my-registrations",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const registrations = await Registration.find({
        student: req.user._id,
        status: "registered"
      })
        .populate("event")
        .sort({ createdAt: -1 });

      res.status(200).json({
        count: registrations.length,
        registrations
      });

    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch registrations",
        error: error.message
      });
    }
  }
);

// Cancel event registration
router.patch(
  "/cancel/:registrationId",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const registration = await Registration.findOne({
        _id: req.params.registrationId,
        student: req.user._id,
        status: "registered"
      });

      if (!registration) {
        return res.status(404).json({
          message: "Active registration not found"
        });
      }

      const event = await Event.findById(registration.event);

      if (!event || new Date(event.date) <= new Date()) {
        return res.status(400).json({
          message: "Registration can no longer be cancelled"
        });
      }

      registration.status = "cancelled";
      await registration.save();

      event.registrationsCount = Math.max(
        0,
        event.registrationsCount - 1
      );
      await event.save();

      res.status(200).json({
        message: "Registration cancelled successfully"
      });

    } catch (error) {
      res.status(500).json({
        message: "Cancellation failed",
        error: error.message
      });
    }
  }
);

module.exports = router;
