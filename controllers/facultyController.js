const Faculty = require("../models/Faculty");

// In-memory storage for faculty when DB is not available
let memoryFaculty = [
  { id: 1, name: 'Dr. John Smith', department: 'Computer Science Engineering (CSE)', designation: 'Professor', email: 'john.smith@college.edu', phone: '+1-234-567-8901', experience: '15 years' },
  { id: 2, name: 'Dr. Sarah Johnson', department: 'Information Technology (IT)', designation: 'Associate Professor', email: 'sarah.johnson@college.edu', phone: '+1-234-567-8902', experience: '12 years' },
  { id: 3, name: 'Prof. Michael Brown', department: 'Electronics & Communication', designation: 'Assistant Professor', email: 'michael.brown@college.edu', phone: '+1-234-567-8903', experience: '8 years' }
];

exports.getFaculty = async (req, res) => {
  try {
    try {
      const data = await Faculty.find();
      res.json({ success: true, data });
    } catch (dbError) {
      res.json({ success: true, data: memoryFaculty });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addFaculty = async (req, res) => {
  try {
    try {
      const faculty = await Faculty.create(req.body);
      res.json({ success: true, data: faculty });
    } catch (dbError) {
      const newFaculty = { 
        id: memoryFaculty.length + 1, 
        ...req.body 
      };
      memoryFaculty.push(newFaculty);
      res.json({ success: true, data: newFaculty });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const faculty = await Faculty.findByIdAndUpdate(id, req.body, { new: true });
      if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
      res.json({ success: true, data: faculty });
    } catch (dbError) {
      const facultyIndex = memoryFaculty.findIndex(f => f.id == id);
      if (facultyIndex === -1) return res.status(404).json({ success: false, message: 'Faculty not found' });
      
      memoryFaculty[facultyIndex] = { ...memoryFaculty[facultyIndex], ...req.body };
      res.json({ success: true, data: memoryFaculty[facultyIndex] });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const faculty = await Faculty.findByIdAndDelete(id);
      if (!faculty) return res.status(404).json({ success: false, message: 'Faculty not found' });
      res.json({ success: true, message: 'Faculty deleted successfully' });
    } catch (dbError) {
      const facultyIndex = memoryFaculty.findIndex(f => f.id == id);
      if (facultyIndex === -1) return res.status(404).json({ success: false, message: 'Faculty not found' });
      
      memoryFaculty.splice(facultyIndex, 1);
      res.json({ success: true, message: 'Faculty deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};