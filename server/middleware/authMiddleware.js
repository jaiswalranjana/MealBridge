const jwt = require("jsonwebtoken");

const protect = (requiredRole) => {
  return (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
          message: "Access denied. Please login first."
        });
      }

      const token = authHeader.split(" ")[1];

      if (!process.env.JWT_SECRET) {
        return res.status(500).json({
          message: "Server authentication is not configured."
        });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      if (requiredRole) {
        const allowedRoles = Array.isArray(requiredRole)
          ? requiredRole
          : [requiredRole];

        if (!allowedRoles.includes(decoded.role)) {
          return res.status(403).json({
            message: "You are not authorized to access this resource."
          });
        }
      }

      req.user = decoded;
      next();
    } catch {
      return res.status(401).json({
        message: "Invalid or expired token."
      });
    }
  };
};

module.exports = protect;
