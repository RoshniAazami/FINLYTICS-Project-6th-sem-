const express = require("express");
const protect = require("../middleware/authMiddleware");
const admin = require("../controllers/adminController");

const router = express.Router();

// Must be logged in AND be an admin
router.use(protect, function (req, res, next) {
    if (req.user.role !== "ADMIN") {
        return res.status(403).json({ message: "Admins only." });
    }
    next();
});

router.get("/dashboard", admin.getAdminDashboard);
router.get("/users", admin.getUsers);
router.get("/users/:id", admin.getUser);
router.get("/transactions", admin.getTransactions);
router.get("/income", admin.getIncome);
router.get("/expenses", admin.getExpenses);
router.get("/reports", admin.getReports);
router.get("/loans", admin.getLoans);
router.get("/categories", admin.getCategories);

module.exports = router;