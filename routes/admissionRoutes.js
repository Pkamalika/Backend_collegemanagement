const express = require("express");
const {
  getAdmissions,
  addAdmission,
  updateAdmission,
  deleteAdmission
} = require("../controllers/admissionController");

const router = express.Router();

router.get("/", getAdmissions);
router.post("/", addAdmission);
router.put("/:id", updateAdmission);
router.delete("/:id", deleteAdmission);

module.exports = router;