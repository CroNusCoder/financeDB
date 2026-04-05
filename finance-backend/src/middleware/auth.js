const jwt = require('jsonwebtoken');
const User = require('../models/user');

function auth(req, res, next) {
  try {
    // Expect: Authorization: Bearer <token>
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.',
      });
    }

    const token = header.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data — catches deactivated accounts mid-session
    const user = User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User no longer exists.',
      });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({
        success: false,
        error: 'Account is inactive. Contact an admin.',
      });
    }

    // Attach user to request so downstream handlers can use it
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired. Please log in again.',
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token.',
      });
    }
    next(err);
  }
}

module.exports = auth;