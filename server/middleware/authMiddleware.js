import jwt from 'jsonwebtoken';

export const protect = (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'social_trend_predictor_jwt_secret_key_2026');
      req.user = decoded;
      return next();
    } catch (error) {
      return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
    }
  }

  return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
};

export const verifyToken = protect;

export const verifyAdminRole = (req, res, next) => {
  if (req.user && (req.user.role === 'Admin' || req.user.role === 'Super Administrator')) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Forbidden. Admin privileges required.' });
};
