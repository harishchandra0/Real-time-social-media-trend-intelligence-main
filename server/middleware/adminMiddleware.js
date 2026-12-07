export const admin = (req, res, next) => {
  if (req.user && (req.user.role === 'Admin' || req.user.role === 'Super Administrator')) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Forbidden. Admin privileges required.' });
};
