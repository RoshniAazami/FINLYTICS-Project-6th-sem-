
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Admin = require("./models/admin");

async function createAdmin() {
    try {
        await connectDB();

        console.log("Connected database:", mongoose.connection.name);

        const admin = await Admin.create({
            name: "Roshni Aazami",
            email: "admin@gmail.com",
            password: "admin@123"
        });

        console.log("Admin created:", admin.email);

    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();
