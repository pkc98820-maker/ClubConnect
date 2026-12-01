
const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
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

    status: {
      type: String,
      enum: ["registered", "cancelled"],
      default: "registered"
    },

    // Unique identity used to generate the secure QR pass
    qrCodeId: {
      type: String,
      default: null
    },

    attendance: {
      type: Boolean,
      default: false
    },

    attendedAt: {
      type: Date,
      default: null
    },

    markedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },

    pointsAwarded: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

// One student can register only once for an event
registrationSchema.index(
  { student: 1, event: 1 },
  { unique: true }
);

module.exports =
  mongoose.models.Registration ||
  mongoose.model("Registration", registrationSchema);
