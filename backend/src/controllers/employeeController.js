const crypto = require("crypto");
const mongoose = require("mongoose");
const User = require("../models/User");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const generateEmployeeId = () =>
  `EMP-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;

const generateTemporaryPassword = () =>
  crypto.randomBytes(9).toString("base64url");

const validateEmployeeFields = (data, requireAll) => {
  const errors = [];

  if (requireAll || data.fullName !== undefined) {
    if (typeof data.fullName !== "string" || !data.fullName.trim()) {
      errors.push("fullName is required");
    }
  }

  if (requireAll || data.email !== undefined) {
    if (
      typeof data.email !== "string" ||
      !emailPattern.test(data.email.trim())
    ) {
      errors.push("A valid email is required");
    }
  }

  ["phone", "department", "designation"].forEach((field) => {
    if (
      data[field] !== undefined &&
      (typeof data[field] !== "string" || !data[field].trim())
    ) {
      errors.push(`${field} must be a non-empty string`);
    }
  });

  return errors;
};

const createEmployee = async (req, res) => {
  try {
    const { fullName, email, phone, department, designation } = req.body;
    const validationErrors = validateEmployeeFields(
      { fullName, email, phone, department, designation },
      true
    );

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors.join(", "),
      });
    }

    const temporaryPassword = generateTemporaryPassword();

    const employee = await User.create({
      employeeId: generateEmployeeId(),
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim(),
      department: department?.trim(),
      designation: designation?.trim(),
      password: temporaryPassword,
      role: "employee",
      mustChangePassword: true,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      temporaryPassword,
      employee: {
        id: employee._id,
        employeeId: employee.employeeId,
        fullName: employee.fullName,
        email: employee.email,
        phone: employee.phone,
        department: employee.department,
        designation: employee.designation,
        role: employee.role,
        mustChangePassword: employee.mustChangePassword,
        isActive: employee.isActive,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email or employee ID already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create employee",
    });
  }
};

const getEmployees = async (req, res) => {
  try {
    const filter = { role: "employee" };

    if (typeof req.query.search === "string" && req.query.search.trim()) {
      filter.fullName = {
        $regex: escapeRegex(req.query.search.trim()),
        $options: "i",
      };
    }

    const employees = await User.find(filter)
      .select("-password")
      .sort({ fullName: 1 });

    return res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve employees",
    });
  }
};

const getEmployeeById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await User.findOne({
      _id: req.params.id,
      role: "employee",
    }).select("-password");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve employee",
    });
  }
};

const updateEmployee = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const validationErrors = validateEmployeeFields(req.body, false);

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: validationErrors.join(", "),
      });
    }

    const allowedFields = [
      "fullName",
      "email",
      "phone",
      "department",
      "designation",
    ];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one employee field is required",
      });
    }

    const employee = await User.findOne({
      _id: req.params.id,
      role: "employee",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    if (updates.email) {
      const normalizedEmail = updates.email.toLowerCase();
      const duplicate = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: employee._id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists",
        });
      }

      updates.email = normalizedEmail;
    }

    Object.assign(employee, updates);
    await employee.save();

    const employeeResponse = employee.toObject();
    delete employeeResponse.password;

    return res.status(200).json({
      success: true,
      employee: employeeResponse,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update employee",
    });
  }
};

const deactivateEmployee = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID",
      });
    }

    const employee = await User.findOneAndUpdate(
      { _id: req.params.id, role: "employee" },
      { isActive: false },
      { new: true, runValidators: true }
    ).select("-password");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee deactivated successfully",
      employee,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to deactivate employee",
    });
  }
};

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deactivateEmployee,
};
