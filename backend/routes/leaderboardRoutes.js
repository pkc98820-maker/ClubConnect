
const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration");

// Get student leaderboard
router.get("/", async (req, res) => {
  try {
    const leaderboard = await Registration.aggregate([
      // Only count attended events
      {
        $match: {
          status: "registered",
          attendance: true,
          pointsAwarded: { $gt: 0 }
        }
      },

      // Group registrations by student
      {
        $group: {
          _id: "$student",
          totalPoints: { $sum: "$pointsAwarded" },
          attendedEvents: { $sum: 1 }
        }
      },

      // Highest points first
      {
        $sort: {
          totalPoints: -1,
          attendedEvents: -1
        }
      },

      // Get student details
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "student"
        }
      },

      {
        $unwind: "$student"
      },

      // Select required fields
      {
        $project: {
          _id: 0,
          studentId: "$student._id",
          name: "$student.name",
          department: "$student.department",
          totalPoints: 1,
          attendedEvents: 1
        }
      }
    ]);

    // Add ranking
    const rankedLeaderboard = leaderboard.map((student, index) => ({
      rank: index + 1,
      ...student
    }));

    res.status(200).json({
      message: "Leaderboard fetched successfully",
      count: rankedLeaderboard.length,
      leaderboard: rankedLeaderboard
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch leaderboard",
      error: error.message
    });
  }
});

module.exports = router;
