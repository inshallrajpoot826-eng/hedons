const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

// Verifies the JWT (sent as an httpOnly cookie or Bearer header) and attaches req.user.
const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.hedons_token;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, please log in.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ message: 'Not authorized, user not found.' });
    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'This account has been blocked.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Not authorized, invalid or expired token.' });
  }
});

// Must be used after `protect`. Restricts a route to admin accounts only.
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Admin access required.' });
};

module.exports = { protect, adminOnly };
