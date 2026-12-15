const test = require("node:test");
const assert = require("node:assert");

const { isValidAmount, isValidPin } = require("../utils/validators");

test("amount rules", function () {
    assert.equal(isValidAmount(500), true);
    assert.equal(isValidAmount(0), false);
    assert.equal(isValidAmount(-5), false);
    assert.equal(isValidAmount(10.5), false);
    assert.equal(isValidAmount("500"), false);
    assert.equal(isValidAmount(undefined), false);
});

test("PIN rules", function () {
    assert.equal(isValidPin("1234"), true);
    assert.equal(isValidPin("123"), false);
    assert.equal(isValidPin("12345"), false);
    assert.equal(isValidPin("12a4"), false);
    assert.equal(isValidPin(undefined), false);
});
