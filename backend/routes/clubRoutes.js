
const express = require("express");
const router = express.Router();

const Club = require("../models/Club");
const { protect, authorize } = require("../middleware/authMiddleware");

// Get all active clubs
router.get("/", async (req, res) => {
  try {
    const clubs = await Club.find({ isActive: true })
      .populate("clubHead", "name email");

    res.status(200).json({
      count: clubs.length,
      clubs
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch clubs",
      error: error.message
    });
  }
});

// Create a new club (Admin only)
router.post(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { name, description, category, clubHead } = req.body;

      if (!name || !description || !category || !clubHead) {
        return res.status(400).json({
          message: "All club fields are required"
        });
      }

      const existingClub = await Club.findOne({ name });

      if (existingClub) {
        return res.status(400).json({
          message: "Club already exists"
        });
      }

      const newClub = await Club.create({
        name,
        description,
        category,
        clubHead
      });

      res.status(201).json({
        message: "Club created successfully",
        club: newClub
      });

    } catch (error) {
      res.status(500).json({
        message: "Failed to create club",
        error: error.message
      });
    }
  }
);

// Get one club by ID
router.get("/:id", async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate("clubHead", "name email")
      .populate("members", "name email");

    if (!club || !club.isActive) {
      return res.status(404).json({
        message: "Club not found"
      });
    }

    res.status(200).json({ club });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch club",
      error: error.message
    });
  }
});

module.exports = router;
