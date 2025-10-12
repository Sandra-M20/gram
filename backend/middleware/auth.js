const jwt = require('jsonwebtoken');

module.exports = (requiredRole) => {
  return async (req, res, next) => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');
      if (!token) throw new Error('Authentication required');

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_fallback_secret');
      req.user = decoded;

      if (requiredRole && req.user.role !== requiredRole) {
        throw new Error('Insufficient permissions');
      }

      next();
    } catch (err) {
      res.status(401).json({ 
        error: err.message,
        solution: 'Please login again'
      });
    }
  };
};
