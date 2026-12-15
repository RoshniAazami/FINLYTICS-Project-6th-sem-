require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const User = require("./models/user");

async function resetAdminPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected!");

        const email = "admin@gmail.com";
        const newPassword = "admin@123";

        let admin = await User.findOne({ email: email.toLowerCase() });

        if (!admin) {
            // No account yet, so create one
            admin = new User({
                name: "Roshni Aazami",
                email: email,
                password: newPassword,
                role: "ADMIN"
            });
            console.log("Admin not found, creating a new one...");
        } else {
            admin.password = newPassword; // the model hashes this on save
            admin.role = "ADMIN";
        }

        await admin.save();
        console.log("Done! You can log in with:", email);
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

resetAdminPassword();