const User = require("../User");

// Simple session auth middleware - requires express-session
const requireAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    // Attach user object to request (similar to your current setup)
    User.findById(req.session.userId)
      .select("-password")
      .then((user) => {
        if (!user) {
          return res.status(401).json({ message: "User not found" });
        }
        req.user = user;
        next();
      })
      .catch((err) => res.status(500).json({ message: err.message }));
  } else {
    res.status(401).json({ message: "Unauthorized - Please log in" });
  }
};

// Optional auth - attaches user if logged in, but doesn't block
const optionalAuth = (req, res, next) => {
  if (req.session && req.session.userId) {
    User.findById(req.session.userId)
      .select("-password")
      .then((user) => {
        if (user) req.user = user;
        next();
      })
      .catch(() => next());
  } else {
    next();
  }
};

// Admin check middleware
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  if (req.user.userRole !== "admin" && req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

module.exports = { requireAuth, optionalAuth, requireAdmin };