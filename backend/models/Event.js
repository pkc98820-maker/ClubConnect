
const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    venue: {
      type: String,
      required: true
    },

    seatLimit: {
      type: Number,
      required: true,
      min: 1
    },

    registrationsCount: {
      type: Number,
      default: 0
    },

    banner: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports =
  mongoose.models.Event ||
  mongoose.model("Event", eventSchema);

  