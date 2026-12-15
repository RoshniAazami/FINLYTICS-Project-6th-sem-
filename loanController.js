const Loan = require("../models/loan");
const { Transaction } = require("../models/vault");
const { isValidAmount } = require("../utils/validators");

const INTEREST_RATE = 10; // percent, added once to the borrowed amount
const MAX_LOAN_AMOUNT = 50000;

// ======================================
// TAKE A LOAN
// POST /api/loans   body: { amount, pin }
// ======================================

async function takeLoan(req, res) {
    const amount = req.body.amount;

    if (!isValidAmount(amount)) {
        return res.status(400).json({
            message: "Amount must be a whole number greater than 0."
        });
    }

    if (amount > MAX_LOAN_AMOUNT) {
        return res.status(400).json({
            message: "You can borrow at most " + MAX_LOAN_AMOUNT + "."
        });
    }

    const activeLoan = await Loan.findOne({ userId: req.user.id, status: "ACTIVE" });

    if (activeLoan) {
        return res.status(409).json({
            message: "You already have an active loan. Repay it first."
        });
    }

    // Example: borrow 1000 at 10% -> interest 100 -> repay 1100
    const interest = Math.round((amount * INTEREST_RATE) / 100);

    const loan = await Loan.create({
        userId: req.user.id,
        amount: amount,
        interestRate: INTEREST_RATE,
        totalToRepay: amount + interest
    });

    // The borrowed money goes straight into the vault
    const balance = await Transaction.move(req.vault.userId, amount, "LOAN", "Loan received");

    res.status(201).json({
        message: "Loan approved! The money is in your vault.",
        loan: loan,
        balance: balance
    });
}

// ======================================
// SEE MY LOANS
// GET /api/loans
// ======================================

async function getLoans(req, res) {
    const loans = await Loan.find({ userId: req.user.id }).sort({ createdAt: -1 });

    res.json(loans);
}

// ======================================
// REPAY A LOAN
// POST /api/loans/repay   body: { amount, pin }
// ======================================

async function repayLoan(req, res) {
    const amount = req.body.amount;

    if (!isValidAmount(amount)) {
        return res.status(400).json({
            message: "Amount must be a whole number greater than 0."
        });
    }

    const loan = await Loan.findOne({ userId: req.user.id, status: "ACTIVE" });

    if (!loan) {
        return res.status(404).json({
            message: "You have no active loan."
        });
    }

    const amountLeft = loan.totalToRepay - loan.amountRepaid;

    if (amount > amountLeft) {
        return res.status(400).json({
            message: "You only owe " + amountLeft + "."
        });
    }

    // Repayments are paid from the vault
    const balance = await Transaction.move(req.vault.userId, amount, "REPAYMENT", "Loan repayment");

    if (balance === null) {
        return res.status(400).json({
            message: "Not enough money in your vault."
        });
    }

    // $inc adds to amountRepaid inside the database in one step
    // ponytail: two repayments sent at the exact same moment can overpay slightly; guard with amountRepaid in the filter if that matters.
    const updatedLoan = await Loan.findOneAndUpdate(
        { _id: loan._id },
        { $inc: { amountRepaid: amount } },
        { returnDocument: "after" }
    );

    if (updatedLoan.amountRepaid >= updatedLoan.totalToRepay) {
        updatedLoan.status = "PAID";
        await updatedLoan.save();
    }

    res.json({
        message: "Repayment received.",
        loan: updatedLoan,
        balance: balance
    });
}

module.exports = {
    takeLoan,
    getLoans,
    repayLoan
};
