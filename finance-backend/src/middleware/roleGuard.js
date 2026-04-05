const ROLE_LEVELS = {
  viewer:  1,
  analyst: 2,
  admin:   3,
};

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Not authenticated.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Required role: ${roles.join(' or ')}.`,
      });
    }

    next();
  };
}

function minRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Not authenticated.',
      });
    }

    const requiredLevel = ROLE_LEVELS[role];
    const userLevel     = ROLE_LEVELS[req.user.role];

    if (!userLevel || userLevel < requiredLevel) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Minimum required role: ${role}.`,
      });
    }

    next();
  };
}

module.exports = { allowRoles, minRole, ROLE_LEVELS };