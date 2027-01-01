const attendanceService = require("../services/attendanceService");

const parsePositiveInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const checkIn = async (req, res) => {
  try {
    const attendance = await attendanceService.checkIn(req.user.id);

    return res.status(201).json({
      success: true,
      message: "Checked in successfully",
      attendance,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to check in",
    });
  }
};

const checkOut = async (req, res) => {
  try {
    const attendance = await attendanceService.checkOut(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Checked out successfully",
      attendance,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to check out",
    });
  }
};

const getToday = async (req, res) => {
  try {
    const sessions = await attendanceService.getTodaySessions(req.user.id);

    return res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to retrieve today's attendance",
    });
  }
};

const getHistory = async (req, res) => {
  try {
    const page = parsePositiveInteger(req.query.page, 1);
    const limit = Math.min(
      parsePositiveInteger(req.query.limit, 20),
      100
    );
    const result = await attendanceService.getHistory(
      req.user.id,
      page,
      limit
    );

    return res.status(200).json({
      success: true,
      sessions: result.sessions,
      pagination: result.pagination,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode ? error.message : "Unable to retrieve attendance history",
    });
  }
};

module.exports = {
  checkIn,
  checkOut,
  getToday,
  getHistory,
};
