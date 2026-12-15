require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Loan = require("./models/loan");
const { Transaction } = require("./models/vault");

async function check() {
    await connectDB();
    console.log("Server:", mongoose.connection.host);
    console.log("Database:", mongoose.connection.name);
    console.log("Transactions:", await Transaction.countDocuments());
    console.log("Loans:", await Loan.countDocuments());

    // Deletes only when you type: node check-db.js delete
    if (process.argv[2] === "delete") {
        await Transaction.deleteMany({});
        await Loan.deleteMany({});
        console.log("All transactions and loans deleted.");
    }

    await mongoose.disconnect();
}

check();