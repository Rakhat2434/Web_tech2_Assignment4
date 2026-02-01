// server/middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Extract JWT from Authorization header.
 * Supports: "Bearer <token>" (case-insensitive for Bearer)
 */
function getTokenFromHeader(req) {
  const auth = req.headers.authorization;
  if (!auth) return null;

  const parts = auth.split(' ').filter(Boolean);
  if (parts.length !== 2) return null;

  const [scheme, token] = parts;
  if (!scheme || !token) return null;

  if (scheme.toLowerCase() !== 'bearer') return null;
  return token;
}

/**
 * Verify JWT and return decoded payload or throw.
 */
function verifyToken(token) {
  if (!process.env.JWT_SECRET) {
    // Это не ломает prod, но в dev сразу понятно что не так
    throw new Error('JWT_SECRET is not set in .env');
  }
  return jwt.verify(token, process.env.JWT_SECRET);
}

/**
 * Protect route - requires valid JWT.
 * Attaches: req.user, req.userId, req.token
 */
exports.protect = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized',
        message: 'No token provided (Authorization: Bearer <token>)',
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (e) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
        message: e.name === 'TokenExpiredError'
          ? 'Token expired'
          : 'Token is invalid',
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized',
        message: 'User not found',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: 'Account disabled',
        message: 'User account is deactivated',
      });
    }

    req.user = user;
    req.userId = user._id;
    req.token = token;

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Optional auth:
 * If token exists and valid -> attach req.user
 * If token missing/invalid -> continue without user
 */
exports.optionalAuth = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req);
    if (!token) return next();

    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
        req.userId = user._id;
        req.token = token;
      }
    } catch (e) {
      // ignore invalid/expired token silently
    }

    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Role based access (admin/user)
 * Usage: authorize('admin') or authorize('admin','user')
 * Requires protect() before authorize()
 */
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized',
        message: 'User not authenticated. Use protect() before authorize().',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden',
        message: `Role '${req.user.role}' is not allowed. Required: ${roles.join(', ')}`,
      });
    }

    next();
  };
};
