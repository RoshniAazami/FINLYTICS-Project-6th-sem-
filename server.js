require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

// Database connection
const connectDB = require("./config/db");

// Middleware
const logger = require("./middleware/logger");
const errorHandler = require("./middleware/errorHandler");

// Routes
const authRoutes = require("./routes/authRoutes");
const vaultRoutes = require("./routes/vaultRoutes");
const loanRoutes = require("./routes/loanRoutes");
const adminRoutes = require("./routes/adminRoutes");
const categoryRoutes = require("./routes/categoriesRoutes");

const app = express();

// Middleware
app.use(
  cors({
    // Exact frontend origins (not *), so the browser may send the login cookie
    origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json());
app.use(cookieParser()); // lets the server read the login cookie
app.use(logger);

// Test route
app.get("/", function (req, res) {
  res.send("FINLYTICS backend is running!");
});

// Authentication routes
app.use("/api", authRoutes);

// Vault + transaction routes (/api/vault/*, /api/transactions)
app.use("/api", vaultRoutes);

// Loan routes
app.use("/api/loans", loanRoutes);

// Admin and category routes
app.use("/api/admin", adminRoutes);
app.use("/api/categories", categoryRoutes);

// Error handler
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5001;

    app.listen(PORT, function () {
      console.log("FINLYTICS server running on http://localhost:" + PORT);
    });
  } catch (error) {
    console.error("Failed to start FINLYTICS backend:", error.message);

    process.exit(1);
  }
}

startServer();