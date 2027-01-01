const mongoose = require("mongoose");
const User = require("../models/User");
const Attendance = require("../models/Attendance");

const COLOMBO_OFFSET_MINUTES = 330;
const MS_PER_HOUR = 60 * 60 * 1000;

const getColomboMonthRange = (month) => {
  const [year, monthNumber] = month.split("-").map(Number);
  const monthStart = new Date(
    Date.UTC(year, monthNumber - 1, 1) -
      COLOMBO_OFFSET_MINUTES * 60 * 1000
  );
  const nextMonthStart = new Date(
    Date.UTC(year, monthNumber, 1) -
      COLOMBO_OFFSET_MINUTES * 60 * 1000
  );

  return { monthStart, nextMonthStart };
};

const getColomboDateKey = (date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

const formatHours = (milliseconds) =>
  Math.round((milliseconds / MS_PER_HOUR) * 100) / 100;

const getAttendanceReport = async (req, res) => {
  try {
    const { employeeId, month } = req.query;

    if (!employeeId || !mongoose.Types.ObjectId.isValid(employeeId)) {
      return res.status(400).json({
        success: false,
        message: "A valid employeeId is required",
      });
    }

    if (
      typeof month !== "string" ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)
    ) {
      return res.status(400).json({
        success: false,
        message: "Month must use the YYYY-MM format",
      });
    }

    const employee = await User.findOne({
      _id: employeeId,
      role: "employee",
    }).select(
      "_id employeeId fullName email phone department designation isActive"
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    const { monthStart, nextMonthStart } = getColomboMonthRange(month);
    const sessions = await Attendance.find({
      employeeId: employee._id,
      checkIn: {
        $gte: monthStart,
        $lt: nextMonthStart,
      },
    }).sort({ checkIn: 1 });

    const dailySessions = new Map();
    let monthlyDurationMilliseconds = 0;

    sessions.forEach((session) => {
      const date = getColomboDateKey(session.checkIn);
      const completed =
        session.checkOut && session.checkOut.getTime() >= session.checkIn.getTime();
      const durationMilliseconds = completed
        ? session.checkOut.getTime() - session.checkIn.getTime()
        : 0;

      if (!dailySessions.has(date)) {
        dailySessions.set(date, {
          date,
          sessions: [],
          totalDurationMilliseconds: 0,
        });
      }

      const dailyRecord = dailySessions.get(date);

      dailyRecord.sessions.push({
        id: session._id,
        checkIn: session.checkIn,
        checkOut: session.checkOut,
        durationMilliseconds,
        durationHours: formatHours(durationMilliseconds),
        isOpen: session.checkOut === null,
      });

      if (completed) {
        dailyRecord.totalDurationMilliseconds += durationMilliseconds;
        monthlyDurationMilliseconds += durationMilliseconds;
      }
    });

    const days = Array.from(dailySessions.values())
      .sort((left, right) => left.date.localeCompare(right.date))
      .map((day) => ({
        date: day.date,
        sessions: day.sessions,
        totalHours: formatHours(day.totalDurationMilliseconds),
      }));

    return res.status(200).json({
      success: true,
      employee,
      month,
      days,
      monthlyTotalHours: formatHours(monthlyDurationMilliseconds),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to generate attendance report",
    });
  }
};

module.exports = {
  getAttendanceReport,
};
