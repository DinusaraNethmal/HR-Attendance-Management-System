const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const {
  getAttendanceReport,
} = require("../controllers/reportController");

const router = express.Router();

router.use(authenticate, authorize("admin"));

router.get("/attendance", getAttendanceReport);

module.exports = router;
