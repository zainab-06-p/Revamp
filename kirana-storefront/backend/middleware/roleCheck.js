// backend/middleware/roleCheck.js
// Middleware for role-based access control

export function checkAdminRole(req, res, next) {
  // First verify token was already checked (done by verifyToken middleware)
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized: No user found. Please login first.' 
    });
  }

  // Check if user has admin or owner role
  if (req.user.role !== 'admin' && req.user.role !== 'owner') {
    return res.status(403).json({ 
      error: 'Forbidden: Admin access required. You are not authorized to access this resource.',
      userRole: req.user.role,
      userId: req.user.id
    });
  }

  // User is authorized, continue to next middleware/route
  next();
}

export function checkCustomerRole(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized: No user found. Please login first.' 
    });
  }

  if (req.user.role !== 'customer') {
    return res.status(403).json({ 
      error: 'Forbidden: Customer access required.',
      userRole: req.user.role
    });
  }

  next();
}

export function checkStaffRole(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized: No user found. Please login first.' 
    });
  }

  // Staff can be either admin, owner, or staff
  const validRoles = ['admin', 'owner', 'staff'];
  if (!validRoles.includes(req.user.role)) {
    return res.status(403).json({ 
      error: 'Forbidden: Staff access required.',
      userRole: req.user.role
    });
  }

  next();
}
