const StaffModel = require("../models/Staff.model");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs"); 

// 1. GET ALL STAFF
async function getAll() {
  try {
    const data = await StaffModel.find().select("-password").sort({ firstName: 1 });

    return {
      error: false,
      data,
      message: "Get all staff members",
    };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

// 2. GET STAFF BY ID
async function getById(id) {
  try {
    const data = await StaffModel.findById(id).select("-password");
    return { error: false, data, message: "Get staff profile" };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

// 3. CREATE NEW STAFF (Registration)
async function insert(formData) {
  try {
    // Validation: Duplicate Email Check
    const existingStaff = await StaffModel.findOne({
      email: formData.email.toLowerCase(),
    });

    if (existingStaff) {
      throw new Error("Email already exists! Please use a different email.");
    }

    // Validation: Duplicate Mobile Check (if mobile provided)
    if (formData.mobile) {
      const existingMobile = await StaffModel.findOne({
        mobile: formData.mobile,
      });

      if (existingMobile) {
        throw new Error("Mobile number is already registered by another staff member.");
      }
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(formData.password, salt);

    const data = await StaffModel.create({
      ...formData,
      email: formData.email.toLowerCase(),
      password: hashedPassword, // Save hashed password
    });

    return {
      error: false,
      data,
      message: "New Staff Member Added",
    };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

// 4. UPDATE STAFF
async function update(id, formData) {
  try {
    if (formData.email) {
      const existingStaff = await StaffModel.findOne({
        email: formData.email.toLowerCase(),
        _id: { $ne: id },
      });

      if (existingStaff)
        throw new Error("Email already registered by another staff member.");
    }

    if (formData.mobile) {
      const existingMobile = await StaffModel.findOne({
        mobile: formData.mobile,
        _id: { $ne: id },
      });

      if (existingMobile)
        throw new Error("Mobile number is already registered by another staff member.");
    }

    // Check if password is being updated (optional, handled if passed)
    if (formData.password) {
      const salt = await bcrypt.genSalt(10);
      formData.password = await bcrypt.hash(formData.password, salt);
    }

    const data = await StaffModel.findByIdAndUpdate(id, formData, {
      new: true,
    }).select("-password");

    return { error: false, data, message: "Staff Profile Updated" };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

// 5. DELETE STAFF
async function deleteById(id) {
  try {

    const data = await StaffModel.findByIdAndDelete(id);
    return { error: false, data, message: "Staff Member Deleted" };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

async function login(email, password) {
  try {
    const user = await StaffModel.findOne({ email: email.toLowerCase() });
    if (!user) throw new Error("User not found");

    // Compare Password (bcrypt)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error("Invalid Password");

    const token = jwt.sign(
      {
        _id: user._id,
        email: user.email,
        role: user.designation,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    return {
      error: false,
      data: { ...userWithoutPassword, token },
      message: "Login Successful",
    };
  } catch (error) {
    return { error: true, message: error.message };
  }
}

module.exports = {
  getAll,
  getById,
  insert,
  update,
  deleteById,
  login,
};
