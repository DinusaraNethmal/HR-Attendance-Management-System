const Attendance = require("../models/Attendance");
const User = require("../models/User");

const COLOMBO_OFFSET_MINUTES = 330;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const getColomboTodayStart = () => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Colombo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value])
  );

  return new Date(
    Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day)
    ) -
      COLOMBO_OFFSET_MINUTES * 60 * 1000
  );
};

const findActiveEmployee = async (employeeId) => {
  const employee = await User.findOne({
    _id: employeeId,
    role: "employee",
    isActive: true,
  }).select("_id");

  if (!employee) {
    const error = new Error("Authenticated employee account was not found");
    error.statusCode = 403;
    throw error;
  }

  return employee;
};

const checkIn = async (employeeId) => {
  await findActiveEmployee(employeeId);

  const activeSession = await Attendance.findOne({
    employeeId,
    checkOut: null,
  });

  if (activeSession) {
    const error = new Error("An active attendance session already exists");
    error.statusCode = 409;
    throw error;
  }

  try {
    return await Attendance.create({
      employeeId,
      checkIn: new Date(),
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error(
        "An active attendance session already exists"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

const checkOut = async (employeeId) => {
  await findActiveEmployee(employeeId);

  const activeSession = await Attendance.findOne({
    employeeId,
    checkOut: null,
  });

  if (!activeSession) {
    const error = new Error("No active attendance session exists");
    error.statusCode = 409;
    throw error;
  }

  activeSession.checkOut = new Date();
  await activeSession.save();

  return activeSession;
};

const getTodaySessions = async (employeeId) => {
  await findActiveEmployee(employeeId);

  const todayStart = getColomboTodayStart();
  const tomorrowStart = new Date(todayStart.getTime() + MS_PER_DAY);

  return Attendance.find({
    employeeId,
    checkIn: {
      $gte: todayStart,
      $lt: tomorrowStart,
    },
  }).sort({ checkIn: 1 });
};

const getHistory = async (employeeId, page, limit) => {
  await findActiveEmployee(employeeId);

  const todayStart = getColomboTodayStart();
  const skip = (page - 1) * limit;

  const filter = {
    employeeId,
    checkIn: { $lt: todayStart },
  };

  const [sessions, total] = await Promise.all([
    Attendance.find(filter)
      .sort({ checkIn: -1 })
      .skip(skip)
      .limit(limit),
    Attendance.countDocuments(filter),
  ]);

  return {
    sessions,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

module.exports = {
  checkIn,
  checkOut,
  getTodaySessions,
  getHistory,
};
