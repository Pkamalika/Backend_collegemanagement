const mongoose = require("mongoose");

const admissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  course: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: "Pending" // Pending / Approved / Rejected
  },
  appliedDate: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true
  }
});

module.exports = mongoose.model("Admission", admissionSchema);