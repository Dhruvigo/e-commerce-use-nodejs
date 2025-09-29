const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const router = express.Router();

// Register (page + post)
router.get("/register", (req, res) => {
    res.render("auth", { mode: "register" });
});

// router.post("/register", async(req, res) => {
//     const { username, password } = req.body;
//     const hashed = await bcrypt.hash(password, 10);
//     await User.create({ username, password: hashed });
//     res.redirect("/login");
// });
router.post("/register", async(req, res) => {
    const { username, password, role } = req.body; // accept role from form if needed
    const hashed = await bcrypt.hash(password, 10);
    await User.create({
        username,
        password: hashed,
        role: role || "user" // default role = user
    });
    res.redirect("/login");
});


// Login (page + post)
router.get("/login", (req, res) => {
    res.render("auth", { mode: "login" });
});

router.post("/login", async(req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user) return res.send("Please Register first!");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.send("Invalid password");

    req.session.user = user;
    res.redirect("/admin");
});

// Logout
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});

module.exports = router;