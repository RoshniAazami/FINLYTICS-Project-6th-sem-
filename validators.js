// Amounts must be whole numbers above 0, like 500 (no decimals, no text)
function isValidAmount(amount) {
    return Number.isSafeInteger(amount) && amount > 0;
}

// A PIN must be exactly 4 digits, like "1234"
function isValidPin(pin) {
    return /^[0-9]{4}$/.test(pin);
}

module.exports = { isValidAmount, isValidPin };
