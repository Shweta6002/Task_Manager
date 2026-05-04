const User = require('../models/User');

// @GET /api/users (admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ success: true, count: users.length, data: users });
  } catch (err) { next(err); }
};

// @GET /api/users/search?email=
exports.searchUsers = async (req, res, next) => {
  try {
    const { email, name } = req.query;
    const filter = {};
    if (email) filter.email = { $regex: email, $options: 'i' };
    if (name) filter.name = { $regex: name, $options: 'i' };

    const users = await User.find(filter).select('name email avatar role').limit(10);
    res.json({ success: true, data: users });
  } catch (err) { next(err); }
};

// @PUT /api/users/:id/role (admin only)
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['admin', 'member'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, data: user });
  } catch (err) { next(err); }
};

// @DELETE /api/users/:id (admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) { next(err); }
};