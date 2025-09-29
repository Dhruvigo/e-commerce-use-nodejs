// models/User.js
const { DataTypes } = require("sequelize");
const sequelize = require("../db");

const User = sequelize.define("User", {
    username: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: false,
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    role: {
        type: DataTypes.STRING, // 👈 Must be STRING not INTEGER
        allowNull: false,
        defaultValue: "user",
    },
    Status: {
        type: DataTypes.STRING, // 👈 Must be STRING not INTEGER
        allowNull: false,
        defaultValue: "Active",
    }
});

module.exports = User;