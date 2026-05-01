/**
 * Role-based Authorization Middleware
 * Protects endpoints based on user role
 */

export const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    // Make sure user is authenticated first
    if (!req.userid) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Check if user has required role
    if (!allowedRoles.includes(req.userrole)) {
      return res.status(403).json({ 
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
        userRole: req.userrole,
        requiredRoles: allowedRoles
      });
    }

    next();
  };
};

// Shorthand middleware for specific roles
export const isAdmin = checkRole(['admin']);
export const isModerator = checkRole(['moderator', 'admin']);
export const isUser = checkRole(['user', 'moderator', 'admin']);
