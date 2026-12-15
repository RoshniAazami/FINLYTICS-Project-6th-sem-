const express = require("express");

const protect = require("../middleware/authMiddleware");
const checkPin = require("../middleware/pinMiddleware");
const {
    openVault,
    getVault,
    credit,
    debit,
    getTransactions,
    addTransaction
} = require("../controllers/vaultController");

// Mounted at /api in server.js
const router = express.Router();

// Every vault and transaction route needs a logged-in user (password protection)
router.use(["/vault", "/transactions"], protect);

// Open a new vault and choose a 4-digit PIN
router.post("/vault/open", openVault);

// See balance and transaction history
router.get("/vault", getVault);
router.get("/vault/transactions", getTransactions);
router.get("/transactions", getTransactions);

// Moving money also needs the PIN (PIN protection)
router.post("/vault/credit", checkPin, credit);
router.post("/vault/debit", checkPin, debit);

// Save an income or expense record (no PIN, never touches the vault)
router.post("/transactions", addTransaction);

module.exports = router;
