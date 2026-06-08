const express = require("express");

const {
    registerUser,
    loginUser,
    usergetProducts,
    getAllUsers
} = require("../controller/usersCtrl");

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);
router.get("/usergetProducts", usergetProducts);
router.get("/getAllUsers", getAllUsers);

module.exports = router;