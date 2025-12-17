const express = require("express");
const {
  getFaculty,
  addFaculty,
  updateFaculty,
  deleteFaculty
} = require("../controllers/facultyController");

const router = express.Router();

router.get("/", getFaculty);
router.post("/", addFaculty);
router.put("/:id", updateFaculty);
router.delete("/:id", deleteFaculty);

module.exports = router;