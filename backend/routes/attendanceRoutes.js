
const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");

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

      if (
        req.user.role === "clubHead" &&
        (!event.club ||
          event.club.clubHead.toString() !== req.user._id.toString())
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

// Scan QR code and mark attendance
router.post(
  "/scan",
  protect,
  authorize("clubHead", "admin"),
  async (req, res) => {
    try {
      const { qrToken, eventId } = req.body;

      if (!qrToken || !eventId) {
        return res.status(400).json({
          message: "QR token and event ID are required"
        });
      }

      let decoded;

      try {
        decoded = jwt.verify(qrToken, process.env.JWT_SECRET, {
          issuer: "clubconnect-qr"
        });
      } catch (error) {
        return res.status(400).json({
          message: "Invalid or expired QR code"
        });
      }

      if (!decoded.registrationId || !decoded.qrCodeId) {
        return res.status(400).json({
          message: "Invalid QR code data"
        });
      }

      const registration = await Registration.findOne({
        _id: decoded.registrationId,
        qrCodeId: decoded.qrCodeId,
        event: eventId,
        status: "registered"
      });

      if (!registration) {
        return res.status(404).json({
          message: "Valid event registration not found"
        });
      }

      const event = await Event.findById(registration.event)
        .populate("club");

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      if (
        req.user.role === "clubHead" &&
        (!event.club ||
          event.club.clubHead.toString() !== req.user._id.toString())
      ) {
        return res.status(403).json({
          message: "You cannot mark attendance for this event"
        });
      }

      // Atomic update prevents duplicate attendance scans
      const updatedRegistration = await Registration.findOneAndUpdate(
        {
          _id: registration._id,
          qrCodeId: decoded.qrCodeId,
          status: "registered",
          attendance: false
        },
        {
          $set: {
            attendance: true,
            attendedAt: new Date(),
            markedBy: req.user._id,
            pointsAwarded: 10
          }
        },
        {
          new: true
        }
      ).populate("student", "name email studentId department");

      if (!updatedRegistration) {
        return res.status(400).json({
          message: "Attendance has already been marked"
        });
      }

      res.status(200).json({
        message: "Attendance marked successfully",
        student: updatedRegistration.student,
        event: event.title,
        pointsAwarded: 10,
        registration: updatedRegistration
      });

    } catch (error) {
      res.status(500).json({
        message: "QR attendance scan failed",
        error: error.message
      });
    }
  }
);

// Manually mark student attendance (existing functionality)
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

      if (
        req.user.role === "clubHead" &&
        (!event.club ||
          event.club.clubHead.toString() !== req.user._id.toString())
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
