const jwt = require("jsonwebtoken");

// PASSWORD PROTECTION
// Checks the login token from the "access_token" cookie (set at login),
// or from the header "Authorization: Bearer <token>" for API tools like Postman.
// If it is valid, the next handlers can use req.user.id and req.user.role.
function protect(req, res, next) {
    const cookie = (req.headers.cookie || "").match(/(?:^|;\s*)access_token=([^;]+)/);
    const header = req.headers.authorization || "";
    const token = cookie ? cookie[1] : header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }

    let tokenData;

    try {
        tokenData = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            message: "Your login is invalid or expired. Please log in again."
        });
    }

    req.user = {
        id: tokenData.id,
        role: tokenData.role
    };

    next();
}

module.exports = protect;
