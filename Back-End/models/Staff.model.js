const mongoose = require("mongoose");

const StaffSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    mobile: {
      type: String,
    },
    designation: {
      type: String, 
    },
    isActive: {
      type: Boolean,
      default: true, 
    }
  },
  {
    timestamps: true, 
  }
);

module.exports = mongoose.model("Staff", StaffSchema, "Staff");