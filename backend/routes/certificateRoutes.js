
const express = require("express");
const router = express.Router();
const crypto = require("crypto");

const Certificate = require("../models/Certificate");
const Registration = require("../models/Registration");
const Event = require("../models/Event");
const { protect, authorize } = require("../middleware/authMiddleware");

// Issue certificate to an attended student
router.post(
  "/issue/:registrationId",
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

      if (!registration.attendance) {
        return res.status(400).json({
          message: "Certificate can only be issued to students who attended"
        });
      }

      const event = await Event.findById(registration.event)
        .populate("club");

      if (!event) {
        return res.status(404).json({
          message: "Event not found"
        });
      }

      // Club Head can issue certificates only for their own club
      if (
        req.user.role === "clubHead" &&
        event.club.clubHead.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You cannot issue certificates for this event"
        });
      }

      const existingCertificate = await Certificate.findOne({
        student: registration.student,
        event: registration.event
      });

      if (existingCertificate) {
        return res.status(400).json({
          message: "Certificate has already been issued",
          certificate: existingCertificate
        });
      }

      // Generate a unique certificate code
      const certificateCode =
        "CC-" + crypto.randomBytes(8).toString("hex").toUpperCase();

      const certificate = await Certificate.create({
        student: registration.student,
        event: registration.event,
        registration: registration._id,
        certificateCode,
        issuedBy: req.user._id
      });

      res.status(201).json({
        message: "Certificate issued successfully",
        certificate
      });

    } catch (error) {
      res.status(500).json({
        message: "Certificate generation failed",
        error: error.message
      });
    }
  }
);

// Get certificates of logged-in student
router.get(
  "/my-certificates",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const certificates = await Certificate.find({
        student: req.user._id
      })
        .populate("event", "title date venue")
        .sort({ issuedAt: -1 });

      res.status(200).json({
        count: certificates.length,
        certificates
      });

    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch certificates",
        error: error.message
      });
    }
  }
);

// Public certificate verification
router.get("/verify/:code", async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      certificateCode: req.params.code.toUpperCase(),
      isValid: true
    })
      .populate("student", "name studentId")
      .populate("event", "title date venue")
      .populate("issuedBy", "name");

    if (!certificate) {
      return res.status(404).json({
        valid: false,
        message: "Invalid or revoked certificate"
      });
    }

    res.status(200).json({
      valid: true,
      message: "Certificate verified successfully",
      certificate
    });

  } catch (error) {
    res.status(500).json({
      message: "Certificate verification failed",
      error: error.message
    });
  }
});

module.exports = router;
