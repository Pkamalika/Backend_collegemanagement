const express = require("express");
const { register, login, getUsers, addUser, updateUser, deleteUser } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// User management routes (for admin)
router.get("/users", getUsers);
router.post("/users", addUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

module.exports = router;
