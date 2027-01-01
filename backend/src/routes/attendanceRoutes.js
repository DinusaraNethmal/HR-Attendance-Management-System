const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const {
  checkIn,
  checkOut,
  getToday,
  getHistory,
} = require("../controllers/attendanceController");

const router = express.Router();

router.use(authenticate, authorize("employee"));

router.post("/check-in", checkIn);
router.patch("/check-out", checkOut);
router.get("/today", getToday);
router.get("/history", getHistory);

module.exports = router;
