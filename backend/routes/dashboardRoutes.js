
const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration");
const Certificate = require("../models/Certificate");
const { protect, authorize } = require("../middleware/authMiddleware");

// Student Dashboard
router.get(
  "/student",
  protect,
  authorize("student"),
  async (req, res) => {
    try {
      const studentId = req.user._id;

      // Get all registrations
      const registrations = await Registration.find({
        student: studentId,
        status: "registered"
      })
        .populate({
          path: "event",
          populate: {
            path: "club",
            select: "name category logo"
          }
        })
        .sort({ createdAt: -1 });

      // Count attended events
      const attendedEvents = registrations.filter(
        (registration) => registration.attendance
      );

      // Count upcoming registered events
      const upcomingEvents = registrations.filter(
        (registration) =>
          registration.event &&
          new Date(registration.event.date) > new Date()
      );

      // Calculate total participation points
      const totalPoints = registrations.reduce(
        (total, registration) =>
          total + registration.pointsAwarded,
        0
      );

      // Get student certificates
      const certificates = await Certificate.find({
        student: studentId,
        isValid: true
      }).populate("event", "title date venue");

      res.status(200).json({
        message: "Student dashboard fetched successfully",

        student: {
          name: req.user.name,
          email: req.user.email,
          studentId: req.user.studentId,
          department: req.user.department
        },

        statistics: {
          totalRegistrations: registrations.length,
          attendedEvents: attendedEvents.length,
          upcomingEvents: upcomingEvents.length,
          totalPoints,
          totalCertificates: certificates.length
        },

        registrations,
        certificates
      });

    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch student dashboard",
        error: error.message
      });
    }
  }
);

module.exports = router;

