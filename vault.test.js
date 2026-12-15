const test = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");

const { Vault, Transaction } = require("../models/vault");

// Needs a local MongoDB; skipped if none is running.
test("credits and debits update the vault through the pre-save hook", async function (t) {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/vault_hook_test", { serverSelectionTimeoutMS: 1000 });
    } catch {
        return t.skip("no local MongoDB");
    }
    await mongoose.connection.dropDatabase();

    const userId = new mongoose.Types.ObjectId();
    await Vault.create({ userId, pin: "1234" });

    assert.equal(await Transaction.move(userId, 100, "CREDIT"), 100);
    assert.equal(await Transaction.move(userId, 50, "LOAN"), 150);
    assert.equal(await Transaction.move(userId, 30, "DEBIT"), 120);
    assert.equal(await Transaction.move(userId, 20, "REPAYMENT"), 100);
    assert.equal(await Transaction.move(userId, 500, "DEBIT"), null); // not enough money

    // Invalid amount is rejected before any money moves
    await assert.rejects(Transaction.move(userId, 0, "CREDIT"));

    assert.equal((await Vault.findOne({ userId })).balance, 100);
    assert.equal(await Transaction.countDocuments({ userId }), 4);

    // income/expense are records only: saved, vault untouched, category required
    await Transaction.create({ userId, type: "expense", amount: 40, category: "food" });
    assert.equal((await Vault.findOne({ userId })).balance, 100);
    await assert.rejects(Transaction.create({ userId, type: "income", amount: 40 }));

    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});
