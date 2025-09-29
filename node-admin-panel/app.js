// const express = require("express");
// const session = require("express-session");
// const bodyParser = require("body-parser");
// const sequelize = require("./db");
// const authRoutes = require("./routes/auth");
// const adminRoutes = require("./routes/admin");
// const indexRoutes = require("./routes/index");
// const buttonRoutes = require("./routes/button");
// const dropdownsRoutes = require("./routes/dropdowns");
// const typographyRoutes = require("./routes/typography");

// const app = express();

// // Middleware
// app.use(bodyParser.urlencoded({ extended: true }));
// app.use(session({ secret: "secret123", resave: false, saveUninitialized: false, cookie: { maxAge: 600 * 60 * 60 } }));

// app.set("view engine", "ejs");
// app.use(express.static("public"));

// // Routes
// app.use("/", authRoutes);
// app.use("/admin", adminRoutes);
// app.use("/index", indexRoutes); // http://localhost:3000/index
// app.use("/button", buttonRoutes); // http://localhost:3000/index
// app.use("/dropdowns", dropdownsRoutes); // http://localhost:3000/index
// app.use("/typography", typographyRoutes); // http://localhost:3000/index

// // app.use("/index", indexRoutes);
// // console.log("weew", adminRoutes);


// // Sync Database
// sequelize.sync().then(() => console.log("✅ Database Synced"));

// app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));
const express = require("express");
const bodyParser = require("body-parser");
const sequelize = require("./db");
const bcrypt = require("bcryptjs");
const flash = require("connect-flash");
const session = require("express-session");

const mainRoutes = require("./routes/main");
const User = require("./models/User");

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: "secret123",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 600 * 60 * 60 }
}));


app.use(flash());

// Make flash messages available in all views
app.use((req, res, next) => {
    res.locals.error = req.flash("error");
    res.locals.success = req.flash("success");
    next();
});
app.set("view engine", "ejs");
app.use(express.static("public"));

// Use one routes file
app.use("/", mainRoutes);


sequelize.sync().then(async() => {
    console.log("✅ Database Synced");

    const adminUser = await User.findOne({ where: { username: "admin" } });
    if (!adminUser) {
        const hashed = await bcrypt.hash("admin123", 10);
        await User.create({
            username: "admin",
            password: hashed,
            role: "admin" // 👈 set role here
        });
        console.log("👤 Default admin created → username: admin | password: admin123 | role: admin");
    }
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));