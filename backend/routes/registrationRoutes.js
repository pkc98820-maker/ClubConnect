
const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { protect, authorize } = require("../middleware/authMiddleware");

// Generate a secure QR token for a registration
const generateQrToken = (registration) => {
  return jwt.sign(
    {
      registrationId: registration._id.toString(),
      qrCodeId: registration.qrCodeId
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "365d",
      issuer: "clubconnect-qr"
    }
  );
};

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
        existingRegistration.qrCodeId = crypto.randomUUID();

        registration = await existingRegistration.save();
      } else {
        registration = await Registration.create({
          student: req.user._id,
          event: eventId,
          qrCodeId: crypto.randomUUID()
        });
      }

      event.registrationsCount += 1;
      await event.save();

      const qrToken = generateQrToken(registration);

      res.status(201).json({
        message: "Event registration successful",
        registration,
        qrToken
      });

    } catch (error) {
      res.status(500).json({
        message: "Registration failed",
        error: error.message
      });
    }
  }
);

// Get logged-in student's registrations and QR passes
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

      const registrationsWithQr = [];

      for (const registration of registrations) {
        // Create QR identity for older registrations
        if (!registration.qrCodeId) {
          registration.qrCodeId = crypto.randomUUID();
          await registration.save();
        }

        const registrationData = registration.toObject();

        registrationData.qrToken = generateQrToken(registration);

        registrationsWithQr.push(registrationData);
      }

      res.status(200).json({
        count: registrationsWithQr.length,
        registrations: registrationsWithQr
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
