const express = require("express");
const jwt = require("jsonwebtoken");
const { findUserByEmail, createUser } = require("../db");

const router = express.Router();

// BUG FIX #2: JWT_SECRET was "secret-key" here but "secret_key" in middleware/auth.js
// They must match. Using a shared constant or env variable is the right approach.
const JWT_SECRET = process.env.JWT_SECRET || "shopit_jwt_secret_key";

// POST /api/auth/register
router.post("/register", (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const existingUser = findUserByEmail(email);
  if (existingUser) {
    return res.status(409).json({ error: "User with this email already exists" });
  }

  const user = createUser(name, email, password);

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.status(201).json({
    message: "User registered successfully",
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
});

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  // BUG FIX #3: Typo "user.pasword" instead of "user.password" — login ALWAYS failed
  if (user.password !== password) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  res.json({
    message: "Login successful",
    user: { id: user.id, name: user.name, email: user.email },
    token,
  });
});

module.exports = router;
