const express = require("express");

const protect = require("../middleware/authMiddleware");
const checkPin = require("../middleware/pinMiddleware");
const {
    takeLoan,
    getLoans,
    repayLoan
} = require("../controllers/loanController");

const router = express.Router();

// Every loan route needs a logged-in user (password protection)
router.use(protect);

// See all my loans
router.get("/", getLoans);

// Taking and repaying a loan moves money, so it also needs the PIN
router.post("/", checkPin, takeLoan);
router.post("/repay", checkPin, repayLoan);

module.exports = router;
