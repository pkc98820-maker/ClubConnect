
const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },

    registration: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Registration",
      required: true
    },

    certificateCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },

    issuedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    issuedAt: {
      type: Date,
      default: Date.now
    },

    isValid: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// One certificate per student per event
certificateSchema.index(
  { student: 1, event: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.Certificate ||
  mongoose.model("Certificate", certificateSchema);
