  const User = require("../models/user");
  const generateToken = require("../utils/generateToken");

  // ======================================
  // SIGNUP
  // POST /api/signup   body: { name, email, password }
  // ======================================

  // The login token lives in this cookie. httpOnly: page JavaScript can't read it, so XSS can't steal it;
  // the browser sends it on every API call (frontend uses credentials: "include").
  // sameSite "lax" works because the frontend calls the API on the same hostname (only the port differs).
  // ponytail: frontend and API on different domains would need sameSite "none" + HTTPS.
  const COOKIE = {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    maxAge: 60 * 60 * 1000, // 1 hour, same as the token
  };

  // Sets the login cookie and sends back the user's public info (never the token)
  function sendUser(res, status, message, user) {
    res.cookie("access_token", generateToken(user), COOKIE);

    res.status(status).json({
      message,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  }

  async function signup(req, res) {
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill in all fields.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered.",
      });
    }

    // The User model hashes the password automatically before saving
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: password,
    });

    sendUser(res, 201, "Signup successful!", user);
  }

  // ======================================
  // LOGIN
  // POST /api/login   body: { email, password }
  // ======================================

  async function login(req, res) {
    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await user.comparePassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    sendUser(res, 200, "Login successful!", user);
  }

  // ======================================
  // LOGOUT
  // POST /api/logout   (JavaScript can't delete an httpOnly cookie, so the server does)
  // ======================================

  function logout(req, res) {
    res.clearCookie("access_token", COOKIE);
    res.json({ message: "Logged out." });
  }

  module.exports = { signup, login, logout };
