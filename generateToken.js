const jwt = require("jsonwebtoken");

// Creates the login token that the user sends back on every request
function generateToken(user) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing from .env");
    }

    const data = {
        id: user._id.toString(),
        role: user.role
    };

    return jwt.sign(data, process.env.JWT_SECRET, { expiresIn: "1h" });
}

module.exports = generateToken;
