const bcrypt = require('bcryptjs');

// Generate default password (em@2026)
const generateDefaultPassword = (firstName, lastName) => {
  return 'em@2026';
};

// Generate Employee UserID
// Format: EM_E + serial number (001, 002, etc.)
// Example: EM_E001
const generateEmployeeUserId = async (firstName, lastName, yearOfJoining, User) => {
  // Find the highest serial number across all employees
  const lastEmployee = await User.findOne({
    role: 'EMPLOYEE'
  }).sort({ serialNumber: -1 });
  
  const serialNumber = lastEmployee ? lastEmployee.serialNumber + 1 : 1;
  const serialStr = serialNumber.toString().padStart(3, '0');
  
  return {
    userId: `EM_E${serialStr}`,
    serialNumber
  };
};

// Hash password
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

module.exports = {
  generateDefaultPassword,
  generateEmployeeUserId,
  hashPassword
};
