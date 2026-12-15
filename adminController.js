const User = require("../models/user");
const Loan = require("../models/loan");
const Category = require("../models/categories");
const { Transaction } = require("../models/vault");

// All transactions (newest first) with the user's name added
async function findTransactions(filter = {}) {
    const list = await Transaction.find(filter)
        .populate("userId", "name")
        .sort({ date: -1 })
        .lean();

    return list.map(item => ({ ...item, userName: item.userId?.name || "Unknown" }));
}

function total(list, type) {
    return list
        .filter(item => item.type === type)
        .reduce((sum, item) => sum + item.amount, 0);
}

async function getAdminDashboard(req, res) {
    const transactions = await findTransactions();

    res.json({
        totalUsers: await User.countDocuments({ role: "USER" }),
        totalTransactions: transactions.length,
        totalIncome: total(transactions, "income"),
        totalExpenses: total(transactions, "expense"),
        recentTransactions: transactions.slice(0, 10)
    });
}

async function getUsers(req, res) {
    res.json(await User.find().select("-password"));
}

async function getUser(req, res) {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
}

async function getTransactions(req, res) {
    res.json(await findTransactions());
}

async function getIncome(req, res) {
    res.json(await findTransactions({ type: "income" }));
}

async function getExpenses(req, res) {
    res.json(await findTransactions({ type: "expense" }));
}

async function getReports(req, res) {
    const transactions = await findTransactions();

    res.json({
        totalIncome: total(transactions, "income"),
        totalExpenses: total(transactions, "expense"),
        totalTransactions: transactions.length
    });
}

async function getLoans(req, res) {
    res.json(await Loan.find().populate("userId", "name email").sort({ createdAt: -1 }));
}

// Categories that users added, plus categories used in their transactions
async function getCategories(req, res) {
    const result = {};

    for (const c of await Category.find()) {
        result[c.name + "|" + c.type] = { name: c.name, type: c.type, transactionCount: 0 };
    }

    for (const t of await Transaction.find({ type: { $in: ["income", "expense"] } })) {
        const name = t.category.toLowerCase();
        const key = name + "|" + t.type;
        result[key] ??= { name, type: t.type, transactionCount: 0 };
        result[key].transactionCount++;
    }

    res.json(Object.values(result));
}

module.exports = {
    getAdminDashboard, getUsers, getUser, getTransactions,
    getIncome, getExpenses, getReports, getLoans, getCategories
};