const { Vault, Transaction } = require("../models/vault");
const { isValidAmount, isValidPin } = require("../utils/validators");

// ======================================
// OPEN A VAULT
// POST /api/vault/open   body: { pin }
// ======================================

async function openVault(req, res) {
  const pin = req.body.pin;

  if (!isValidPin(pin)) {
    return res.status(400).json({ message: 'PIN must be exactly 4 digits, like "1234".' });
  }

  const existingVault = await Vault.findOne({ userId: req.user.id });

  if (existingVault) {
    return res.status(409).json({ message: `You already have a vault. - ${existingVault._id}` });
  }

  // The Vault model hashes the PIN automatically before saving
  const vault = await Vault.create({ userId: req.user.id, pin: String(pin) });

  res.status(201).json({ message: "Vault opened!", balance: vault.balance, _id: vault._id });
}

// ======================================
// SEE BALANCE
// GET /api/vault
// ======================================

async function getVault(req, res) {
  const vault = await Vault.findOne({ userId: req.user.id });

  if (!vault) {
    return res.status(404).json({ message: "You don't have a vault yet. Open one first." });
  }

  // Only send safe fields back, never the PIN
  res.json({ balance: vault.balance, openedOn: vault.createdAt });
}

// ======================================
// CREDIT / DEBIT the vault (PIN checked by pinMiddleware)
// POST /api/vault/credit and /api/vault/debit   body: { amount, pin, description }
// ======================================

async function credit(req, res) {
  await moveVaultMoney(req, res, "CREDIT", "Deposit", "Money added to your vault.");
}

async function debit(req, res) {
  await moveVaultMoney(req, res, "DEBIT", "Withdrawal", "Money taken out of your vault.");
}

async function moveVaultMoney(req, res, type, defaultDescription, message) {
  const amount = req.body.amount;

  if (!isValidAmount(amount)) {
    return res.status(400).json({ message: "Amount must be a whole number greater than 0." });
  }

  const balance = await Transaction.move(req.vault.userId, amount, type, req.body.description || defaultDescription);

  if (balance === null) {
    return res.status(400).json({ message: "Not enough money in your vault." });
  }

  res.json({ message, balance });
}

// ======================================
// HISTORY (vault moves and income/expense records, newest first)
// GET /api/transactions   (also GET /api/vault/transactions)
// ======================================

async function getTransactions(req, res) {
  const transactions = await Transaction.find({ userId: req.user.id }).sort({ date: -1 });

  res.json({ success: true, transactions });
}

// ======================================
// RECORD INCOME OR EXPENSE (does not touch the vault)
// POST /api/transactions   body: { type, amount, category, title, description, date }
// ======================================

async function addTransaction(req, res) {
  const { title, description, amount, category, date } = req.body;
  const type = String(req.body.type).toLowerCase();

  // Only record types here, so this route can never move vault money without the PIN
  if (!["income", "expense"].includes(type)) {
    return res.status(400).json({ success: false, message: "Type must be income or expense." });
  }

  // Missing category or bad amount is rejected by the model (400 via errorHandler)
  const transaction = await Transaction.create({
    userId: req.user.id,
    type,
    amount: Number(amount),
    category,
    title: title || description || category,
    description: description || title || "",
    date: date || new Date(),
  });

  res.status(201).json({ success: true, message: "Transaction added successfully.", transaction });
}

module.exports = { openVault, getVault, credit, debit, getTransactions, addTransaction };
