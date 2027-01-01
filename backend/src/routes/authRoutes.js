const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const {
  login,
  changePassword,
  logout,
} = require("../controllers/authController");

const router = express.Router();

router.post("/login", login);
router.post("/change-password", authenticate, changePassword);
router.post("/logout", authenticate, logout);

module.exports = router;
