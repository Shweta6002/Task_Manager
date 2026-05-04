const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token is invalid or expired' });
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized for this action`
      });
    }
    next();
  };
};

// Middleware to check if user is project admin or global admin
const requireProjectAccess = (adminOnly = false) => {
  return async (req, res, next) => {
    const Project = require('../models/Project');
    const projectId = req.params.projectId || req.body.project || req.params.id;

    try {
      const project = await Project.findById(projectId);
      if (!project) {
        return res.status(404).json({ success: false, message: 'Project not found' });
      }

      const isOwner = project.owner.toString() === req.user._id.toString();
      const member = project.members.find(m => m.user.toString() === req.user._id.toString());
      const isProjectAdmin = member && member.role === 'admin';
      const isGlobalAdmin = req.user.role === 'admin';

      if (adminOnly && !isOwner && !isProjectAdmin && !isGlobalAdmin) {
        return res.status(403).json({ success: false, message: 'Admin access required for this project' });
      }

      if (!adminOnly && !isOwner && !member && !isGlobalAdmin) {
        return res.status(403).json({ success: false, message: 'Not a member of this project' });
      }

      req.project = project;
      req.isProjectAdmin = isOwner || isProjectAdmin || isGlobalAdmin;
      next();
    } catch (err) {
      next(err);
    }
  };
};

module.exports = { protect, requireRole, requireProjectAccess };