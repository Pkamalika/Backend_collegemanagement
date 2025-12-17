const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    default: "user" // admin / user / student / faculty / staff
  },
  status: {
    type: String,
    default: "Active" // Active / Inactive
  },
  department: {
    type: String
  },
  joinDate: {
    type: String
  }
});

module.exports = mongoose.model("User", userSchema);
