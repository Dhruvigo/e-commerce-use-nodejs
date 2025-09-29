const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
// const Button = require("../models/Button");
const Product = require("../models/Product");
const multer = require('multer');
const router = express.Router();
const fs = require("fs");
const path = require("path");

const uploadDir = path.join(__dirname, "..", "public", "uploads");

// Check if folder exists, if not, create it
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.role === "admin") {
        return next();
    }
    res.status(403).send("Access denied");
}

// --- Middleware for authentication ---
function isAuth(req, res, next) {
    if (req.session.user) return next();
    res.redirect("/login");
}

// Register page
router.get("/register", (req, res) => {
    res.render("auth", { mode: "register", error: null });
});

// Register logic
router.post("/register", async(req, res) => {
    const { username, password } = req.body;

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.render("auth", {
                mode: "register",
                error: "User already exists. Please choose another username."
            });
        }

        // Hash password
        const hashed = await bcrypt.hash(password, 10);
        // Create new user
        await User.create({ username, password: hashed });
        res.redirect("/login");
    } catch (err) {
        console.error(err);
        res.render("auth", {
            mode: "register",
            error: "Something went wrong. Please try again."
        });
    }
});


// Login
router.get("/login", (req, res) => {
    res.render("auth", { mode: "login" });
});
router.post("/login", async(req, res) => {
    const { username, password } = req.body;
    try {
        // Check if user exists
        const user = await User.findOne({ where: { username } });
        if (!user) {
            return res.render("auth", {
                mode: "login",
                error: "User not found. Please register first!"
            });
        }
        // Compare passwords
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.render("auth", {
                mode: "login",
                error: "Invalid password. Please try again."
            });
        }
        // Save session and redirect
        req.session.user = user;
        res.redirect("/admin");
    } catch (err) {
        console.error(err);
        res.render("auth", {
            mode: "login",
            error: "Something went wrong. Please try again later."
        });
    }
});
router.get("/", (req, res) => {
    res.redirect("/login");
});

// Logout
router.get("/logout", (req, res) => {
    req.session.destroy();
    res.redirect("/login");
});
// --- Admin (protected) ---
router.get("/admin", isAuth, async(req, res) => {
    try {
        const users = await User.findAll(); // get all users
        res.render("dashboard", {
            user: req.session.user, // logged-in user
            users // all users
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading users");
    }
});
// --- Index ---
router.get("/index", isAuth, async(req, res) => {
    try {
        const users = await User.findAll(); // get all users
        res.render("index", {
            user: req.session.user, // logged-in user
            users // all users
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error loading users");
    }
});

router.get("/product", isAuth, (req, res) => {
    res.render("product", { user: req.session.user });
});
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, 'public/uploads/');
    },
    filename: function(req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({
    storage: storage
});
// Display product page (you already have this)
router.get("/product", isAuth, async(req, res) => {
    const Product = await Product.findAll();
    console.log(Product);

    res.render("product", { user: req.session.user, Product });
});

// Handle product submission
router.post("/product/add", isAuth, upload.single('image'), async(req, res) => {
    try {
        const { name, description, price } = req.body;
        const image = req.file.filename; // Assuming you are using multer
        await Product.create({ name, description, price, image });
        res.redirect("/product");
    } catch (err) {
        console.error(err);
        res.send("Error adding product");
    }
});

router.get("/orderlist", isAuth, (req, res) => {
    res.render("orderlist", { user: req.session.user });
});

//Show Forgot Password page
router.get("/forgote", (req, res) => {
    res.render("forgot"); // create forgot.ejs
});

// Handle Forgot (verify user exists, then show reset page)
router.post("/forgote", async(req, res) => {
    const { username } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user) return res.send("User not found");
    // Save userId in session for reset
    req.session.resetUserId = user.id;
    res.redirect("/reset");
});

// Show Reset Page
router.get("/reset", (req, res) => {
    if (!req.session.resetUserId) return res.redirect("/forgote");
    res.render("reset"); // create reset.ejs
});

// Handle Reset (update password)
router.post("/reset", async(req, res) => {
    if (!req.session.resetUserId) return res.redirect("/forgote");
    const { password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    await User.update({ password: hashed }, { where: { id: req.session.resetUserId } });
    delete req.session.resetUserId;
    res.redirect("/login");
});
module.exports = router;