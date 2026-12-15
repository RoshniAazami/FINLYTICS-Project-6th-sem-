const { Vault } = require("../models/vault");

const MAX_WRONG_PINS = 3;
const LOCK_MINUTES = 15;

// PIN PROTECTION
// Every route that moves money uses this after "protect".
// It checks req.body.pin against the vault's PIN.
// If correct, the vault is put on req.vault for the controller.
async function checkPin(req, res, next) {
    const pin = req.body.pin;

    if (!pin) {
        return res.status(400).json({
            message: "PIN is required."
        });
    }

    const vault = await Vault.findOne({ userId: req.user.id });

    if (!vault) {
        return res.status(404).json({
            message: "You don't have a vault yet. Open one first."
        });
    }

    // Too many wrong PINs, so the vault is locked for a while
    if (vault.lockedUntil && vault.lockedUntil > new Date()) {
        return res.status(423).json({
            message: "Vault is locked because of too many wrong PINs. Try again later."
        });
    }

    const pinMatches = await vault.comparePin(pin);

    if (!pinMatches) {
        vault.wrongPinAttempts = vault.wrongPinAttempts + 1;

        if (vault.wrongPinAttempts >= MAX_WRONG_PINS) {
            vault.lockedUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
            vault.wrongPinAttempts = 0;
        }

        await vault.save();

        // 403, not 401: the user IS logged in, only the PIN is wrong
        return res.status(403).json({
            message: "Wrong PIN."
        });
    }

    // Correct PIN, so forget any earlier wrong tries
    if (vault.wrongPinAttempts > 0) {
        vault.wrongPinAttempts = 0;
        await vault.save();
    }

    req.vault = vault;

    next();
}

module.exports = checkPin;
