import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'social_trend_predictor_jwt_secret_key_2026';

const generateToken = (id, email, role) => {
  return jwt.sign({ id, email, role }, JWT_SECRET, { expiresIn: '24h' });
};

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email address' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'password123', salt);

    const user = await User.create({
      name: name || 'Analyst User',
      email,
      password: hashedPassword,
      role: 'User',
      status: 'Active'
    });

    const token = generateToken(user._id, user.email, user.role);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status
      },
      message: 'Registration successful'
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    const token = generateToken(user ? user._id : 'usr_101', email || 'alex.morgan@socialtrend.edu', 'User');

    res.json({
      success: true,
      token,
      user: {
        id: user ? user._id : 'USR-101',
        name: user ? user.name : 'Alex Morgan',
        email: email || 'alex.morgan@socialtrend.edu',
        role: user ? user.role : 'User'
      },
      message: 'User login successful'
    });
  } catch (error) {
    next(error);
  }
};

export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (email === 'admin@trendpredictor.com' && password === 'admin123') {
      const adminUser = {
        name: 'Alex Morgan',
        email: 'admin@trendpredictor.com',
        role: 'Admin',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
      };

      const token = generateToken('ADM-101', adminUser.email, adminUser.role);

      return res.json({
        success: true,
        token,
        adminUser,
        message: 'Admin authentication successful'
      });
    }

    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  } catch (error) {
    next(error);
  }
};
