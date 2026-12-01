
const express = require("express");
const router = express.Router();

const Club = require("../models/Club");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");

// Get all active clubs
router.get("/", async (req, res) => {
  try {
    const clubs = await Club.find({ isActive: true })
      .populate("clubHead", "name email")
      .sort({ createdAt: -1 });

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

// Get available Club Heads (Admin only)
router.get(
  "/club-heads",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const clubHeads = await User.find({
        role: "clubHead",
        isActive: true
      })
        .select("name email studentId")
        .sort({ name: 1 });

      res.status(200).json({
        count: clubHeads.length,
        clubHeads
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to fetch club heads",
        error: error.message
      });
    }
  }
);

// Create a new club (Admin only)
router.post(
  "/",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { name, description, category, clubHead, logo } = req.body;

      if (
        !name?.trim() ||
        !description?.trim() ||
        !category?.trim() ||
        !clubHead
      ) {
        return res.status(400).json({
          message: "Name, description, category and club head are required"
        });
      }

      const existingClub = await Club.findOne({
        name: { $regex: `^${name.trim()}$`, $options: "i" }
      });

      if (existingClub) {
        return res.status(400).json({
          message: "Club already exists"
        });
      }

      const selectedClubHead = await User.findOne({
        _id: clubHead,
        role: "clubHead",
        isActive: true
      });

      if (!selectedClubHead) {
        return res.status(400).json({
          message: "Please select a valid active Club Head"
        });
      }

      const newClub = await Club.create({
        name: name.trim(),
        description: description.trim(),
        category: category.trim(),
        clubHead,
        logo: logo?.trim() || ""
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

// Update club logo (Admin only)
router.patch(
  "/:id/logo",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const { logo } = req.body;

      if (typeof logo !== "string") {
        return res.status(400).json({
          message: "A valid logo URL is required"
        });
      }

      const club = await Club.findByIdAndUpdate(
        req.params.id,
        { logo: logo.trim() },
        { new: true, runValidators: true }
      );

      if (!club) {
        return res.status(404).json({
          message: "Club not found"
        });
      }

      res.status(200).json({
        message: "Club image updated successfully",
        club
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to update club image",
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
