const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Employee is required"],
      index: true,
    },
    checkIn: {
      type: Date,
      required: [true, "Check-in time is required"],
    },
    checkOut: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

attendanceSchema.index(
  { employeeId: 1 },
  {
    unique: true,
    partialFilterExpression: { checkOut: null },
    name: "unique_open_attendance_per_employee",
  }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
