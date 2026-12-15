const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// ======================================
// VAULT: one per user, holds the balance
// ======================================

const vaultSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
        balance: { type: Number, default: 0 },
        pin: { type: String, required: true }, // stored hashed, never the real 4 digits
        wrongPinAttempts: { type: Number, default: 0 }, // too many -> vault gets locked
        lockedUntil: { type: Date, default: null } // locked while this is in the future
    },
    { timestamps: true }
);

// Hash the PIN whenever it is set or changed
vaultSchema.pre("save", async function () {
    if (!this.isModified("pin")) return;
    this.pin = await bcrypt.hash(this.pin, 10);
});

// Usage: await vault.comparePin("1234") -> true or false
vaultSchema.methods.comparePin = async function (typedPin) {
    return bcrypt.compare(String(typedPin), this.pin);
};

const Vault = mongoose.model("Vault", vaultSchema);

// ======================================
// TRANSACTION: one line of history
// Vault types move money: CREDIT and LOAN put it in, DEBIT and REPAYMENT take it out.
// income and expense are plain records and never touch the vault.
// ======================================

const MONEY_IN = ["CREDIT", "LOAN"];
const MONEY_OUT = ["DEBIT", "REPAYMENT"];
const RECORDS = ["income", "expense"];
const NOT_ENOUGH = "Not enough money in your vault.";

const transactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        type: { type: String, enum: [...MONEY_IN, ...MONEY_OUT, ...RECORDS], required: true },
        amount: { type: Number, required: true, min: 0.01 },
        title: { type: String, trim: true },
        description: { type: String, trim: true, default: "" },
        category: { type: String, trim: true, required: isRecord },
        date: { type: Date, default: Date.now },
        balanceAfter: Number // set by the hook below, vault types only
    },
    { timestamps: true }
);

function isRecord() {
    return RECORDS.includes(this.type);
}

// Before a new vault transaction is saved, apply it to the user's vault.
// The $gte filter makes a debit fail instead of going below 0.
transactionSchema.pre("save", async function () {
    if (!this.isNew || isRecord.call(this)) return;

    const isCredit = MONEY_IN.includes(this.type);
    const filter = isCredit ? { userId: this.userId } : { userId: this.userId, balance: { $gte: this.amount } };

    const vault = await Vault.findOneAndUpdate(
        filter,
        { $inc: { balance: isCredit ? this.amount : -this.amount } },
        { returnDocument: "after" }
    );

    if (!vault) throw this.invalidate("amount", NOT_ENOUGH);

    this.balanceAfter = vault.balance;
});

// Usage: await Transaction.move(userId, 100, "DEBIT", "Rent") -> new balance, or null if not enough money
// ponytail: balance change and history line are two separate writes; use a MongoDB session if they must never disagree.
transactionSchema.statics.move = async function (userId, amount, type, description) {
    try {
        const transaction = await this.create({ userId, type, amount, description });
        return transaction.balanceAfter;
    } catch (err) {
        if (err.errors?.amount?.message === NOT_ENOUGH) return null;
        throw err;
    }
};

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = { Vault, Transaction };
