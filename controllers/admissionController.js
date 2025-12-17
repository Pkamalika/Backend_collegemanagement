const Admission = require("../models/Admission");

// In-memory storage for admissions when DB is not available
let memoryAdmissions = [
  { id: 1, name: 'John Smith', email: 'john.smith@email.com', phone: '+1-555-0101', course: 'Computer Science Engineering', status: 'Pending', appliedDate: '2024-01-10', score: 85 },
  { id: 2, name: 'Sarah Johnson', email: 'sarah.j@email.com', phone: '+1-555-0102', course: 'Information Technology', status: 'Approved', appliedDate: '2024-01-08', score: 92 },
  { id: 3, name: 'Mike Davis', email: 'mike.davis@email.com', phone: '+1-555-0103', course: 'Artificial Intelligence & Data Science', status: 'Rejected', appliedDate: '2024-01-12', score: 68 },
  { id: 4, name: 'Emily Wilson', email: 'emily.w@email.com', phone: '+1-555-0104', course: 'Mechanical Engineering', status: 'Pending', appliedDate: '2024-01-15', score: 78 },
  { id: 5, name: 'David Brown', email: 'david.brown@email.com', phone: '+1-555-0105', course: 'Civil Engineering', status: 'Approved', appliedDate: '2024-01-05', score: 88 }
];

exports.getAdmissions = async (req, res) => {
  try {
    try {
      const data = await Admission.find();
      res.json({ success: true, data });
    } catch (dbError) {
      res.json({ success: true, data: memoryAdmissions });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addAdmission = async (req, res) => {
  try {
    try {
      const admission = await Admission.create(req.body);
      res.json({ success: true, data: admission });
    } catch (dbError) {
      const newAdmission = { 
        id: memoryAdmissions.length + 1, 
        ...req.body 
      };
      memoryAdmissions.push(newAdmission);
      res.json({ success: true, data: newAdmission });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const admission = await Admission.findByIdAndUpdate(id, req.body, { new: true });
      if (!admission) return res.status(404).json({ success: false, message: 'Admission not found' });
      res.json({ success: true, data: admission });
    } catch (dbError) {
      const admissionIndex = memoryAdmissions.findIndex(a => a.id == id);
      if (admissionIndex === -1) return res.status(404).json({ success: false, message: 'Admission not found' });
      
      memoryAdmissions[admissionIndex] = { ...memoryAdmissions[admissionIndex], ...req.body };
      res.json({ success: true, data: memoryAdmissions[admissionIndex] });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteAdmission = async (req, res) => {
  try {
    const { id } = req.params;
    
    try {
      const admission = await Admission.findByIdAndDelete(id);
      if (!admission) return res.status(404).json({ success: false, message: 'Admission not found' });
      res.json({ success: true, message: 'Admission deleted successfully' });
    } catch (dbError) {
      const admissionIndex = memoryAdmissions.findIndex(a => a.id == id);
      if (admissionIndex === -1) return res.status(404).json({ success: false, message: 'Admission not found' });
      
      memoryAdmissions.splice(admissionIndex, 1);
      res.json({ success: true, message: 'Admission deleted successfully' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};