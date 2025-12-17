const Department = require("../models/Departments");

// In-memory storage for departments when DB is not available
let memoryDepartments = [
  { id: 1, name: 'Computer Science Engineering (CSE)', description: 'Department of Computer Science and Engineering focusing on software development, algorithms, and computing systems.' },
  { id: 2, name: 'Information Technology (IT)', description: 'Department of Information Technology specializing in network systems, database management, and IT infrastructure.' },
  { id: 3, name: 'Electronics & Communication', description: 'Department of Electronics and Communication Engineering covering electronic systems and communication technologies.' },
  { id: 4, name: 'Mechanical Engineering', description: 'Department of Mechanical Engineering focusing on design, manufacturing, and mechanical systems.' }
];

exports.getDepartments = async (req, res) => {
  try {
    try {
      const data = await Department.find();
      res.json({ success: true, data });
    } catch (dbError) {
      res.json({ success: true, data: memoryDepartments });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addDepartment = async (req, res) => {
  try {
    try {
      const dept = await Department.create(req.body);
      res.json({ success: true, data: dept });
    } catch (dbError) {
      const newDept = { 
        id: memoryDepartments.length + 1, 
        ...req.body 
      };
      memoryDepartments.push(newDept);
      res.json({ success: true, data: newDept });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const dept = await Department.findByIdAndUpdate(id, req.body, { new: true });
      if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
      res.json({ success: true, data: dept });
    } catch (dbError) {
      const deptIndex = memoryDepartments.findIndex(d => d.id == id);
      if (deptIndex === -1) return res.status(404).json({ success: false, message: 'Department not found' });
      
      memoryDepartments[deptIndex] = { ...memoryDepartments[deptIndex], ...req.body };
      res.json({ success: true, data: memoryDepartments[deptIndex] });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const dept = await Department.findByIdAndDelete(id);
      if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
      res.json({ success: true, message: 'Department deleted successfully' });
    } catch (dbError) {
      const deptIndex = memoryDepartments.findIndex(d => d.id == id);
      if (deptIndex === -1) return res.status(404).json({ success: false, message: 'Department not found' });
      
      memoryDepartments.splice(deptIndex, 1);
      res.json({ success: true, message: 'Department deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
