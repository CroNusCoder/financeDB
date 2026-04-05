const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const User   = require('../models/user');
const { ConflictError, UnauthorizedError } = require('../utils/errors');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

async function register({ name, email, password, role }) {
  if (User.emailExists(email)) {
    throw new ConflictError('Email already registered');
  }

  const hashed = await bcrypt.hash(password, 10);
  const user   = User.create({ name, email, password: hashed, role });
  const token  = generateToken(user);

  return { user, token };
}

async function login({ email, password }) {
  const user = User.findByEmail(email);

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (user.status === 'inactive') {
    throw new UnauthorizedError('Account is inactive. Contact an admin.');
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Strip password before returning
  const { password: _, ...safeUser } = user;
  const token = generateToken(safeUser);

  return { user: safeUser, token };
}

module.exports = { register, login };