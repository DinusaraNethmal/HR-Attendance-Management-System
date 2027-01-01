const express = require("express");
const authenticate = require("../middleware/authMiddleware");
const authorize = require("../middleware/authorize");
const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deactivateEmployee,
} = require("../controllers/employeeController");

const router = express.Router();

router.use(authenticate, authorize("admin"));

router.post("/", createEmployee);
router.get("/", getEmployees);
router.get("/:id", getEmployeeById);
router.put("/:id", updateEmployee);
router.patch("/:id/deactivate", deactivateEmployee);

module.exports = router;
