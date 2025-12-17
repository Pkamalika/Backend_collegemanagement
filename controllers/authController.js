const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// In-memory storage for users when DB is not available
let memoryUsers = [
  { id: 1, name: 'John Doe', email: 'john@college.edu', role: 'Student', status: 'Active', department: 'Computer Science Engineering (CSE)', joinDate: '2023-09-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@college.edu', role: 'Faculty', status: 'Active', department: 'Information Technology (IT)', joinDate: '2020-08-20' },
  { id: 3, name: 'Mike Johnson', email: 'mike@college.edu', role: 'Student', status: 'Inactive', department: 'Artificial Intelligence & Data Science', joinDate: '2023-01-10' }
];

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    try {
      const user = await User.create({ name, email, password: hashedPassword });
      res.json({ success: true, message: "User registered successfully", user });
    } catch (dbError) {
      // Store in memory when database is not connected
      const existingUser = memoryUsers.find(u => u.email === email);
      if (existingUser) {
        return res.status(400).json({ success: false, message: "Email already exists" });
      }
      
      const newUser = { name, email, password: hashedPassword, role: 'user' };
      memoryUsers.push(newUser);
      
      res.json({ 
        success: true, 
        message: "Account created successfully! You can now login.", 
        user: { name, email, role: 'user' } 
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    // Admin login check
    if (role === 'admin' && email === 'admin@college.edu' && password === 'admin123') {
      const token = jwt.sign({ id: 'admin', role: 'admin' }, process.env.JWT_SECRET, { expiresIn: "1d" });
      return res.json({ success: true, token, user: { email, role: 'admin' } });
    }
    
    // Demo user login (fallback when DB is not connected)
    if (role === 'user' && email === 'user@college.edu' && password === 'user123') {
      const token = jwt.sign({ id: 'demo-user', role: 'user' }, process.env.JWT_SECRET, { expiresIn: "1d" });
      return res.json({ success: true, token, user: { email, role: 'user', name: 'Demo User' } });
    }
    
    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ success: false, message: "User not found" });
      
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(400).json({ success: false, message: "Invalid credentials" });
      
      const token = jwt.sign({ id: user._id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: "1d" });
      res.json({ success: true, token, user });
    } catch (dbError) {
      // Check memory storage when database is not connected
      const memoryUser = memoryUsers.find(u => u.email === email);
      if (!memoryUser) {
        return res.status(400).json({ success: false, message: "User not found" });
      }
      
      const isMatch = await bcrypt.compare(password, memoryUser.password);
      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Invalid credentials" });
      }
      
      const token = jwt.sign({ id: memoryUser.email, role: memoryUser.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
      res.json({ success: true, token, user: memoryUser });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all users (for admin)
exports.getUsers = async (req, res) => {
  try {
    try {
      const users = await User.find().select('-password');
      res.json({ success: true, data: users });
    } catch (dbError) {
      res.json({ success: true, data: memoryUsers });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add user (for admin)
exports.addUser = async (req, res) => {
  try {
    const { name, email, role, status, department, joinDate } = req.body;
    const defaultPassword = 'password123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    
    try {
      const user = await User.create({ 
        name, 
        email, 
        password: hashedPassword, 
        role: role.toLowerCase(),
        status,
        department,
        joinDate 
      });
      const userResponse = { ...user.toObject() };
      delete userResponse.password;
      res.json({ success: true, data: userResponse });
    } catch (dbError) {
      const newUser = { 
        id: memoryUsers.length + 1, 
        name, 
        email, 
        role, 
        status, 
        department, 
        joinDate 
      };
      memoryUsers.push(newUser);
      res.json({ success: true, data: newUser });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update user (for admin)
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, status, department, joinDate } = req.body;
    
    try {
      const user = await User.findByIdAndUpdate(
        id, 
        { name, email, role: role.toLowerCase(), status, department, joinDate }, 
        { new: true }
      ).select('-password');
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      res.json({ success: true, data: user });
    } catch (dbError) {
      const userIndex = memoryUsers.findIndex(u => u.id == id);
      if (userIndex === -1) return res.status(404).json({ success: false, message: 'User not found' });
      
      memoryUsers[userIndex] = { ...memoryUsers[userIndex], name, email, role, status, department, joinDate };
      res.json({ success: true, data: memoryUsers[userIndex] });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete user (for admin)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const user = await User.findByIdAndDelete(id);
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      res.json({ success: true, message: 'User deleted successfully' });
    } catch (dbError) {
      const userIndex = memoryUsers.findIndex(u => u.id == id);
      if (userIndex === -1) return res.status(404).json({ success: false, message: 'User not found' });
      
      memoryUsers.splice(userIndex, 1);
      res.json({ success: true, message: 'User deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};