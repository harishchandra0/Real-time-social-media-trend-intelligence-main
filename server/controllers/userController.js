import { User } from '../models/User.js';

let mockUsers = [
  { id: 'USR-101', name: 'Alex Morgan', email: 'admin@trendpredictor.com', role: 'Super Admin', status: 'Active', joined: '2026-01-15' },
  { id: 'USR-102', name: 'Sarah Jenkins', email: 'sarah.j@socialtrend.edu', role: 'Lead Data Analyst', status: 'Active', joined: '2026-02-01' },
  { id: 'USR-103', name: 'David Chen', email: 'd.chen@socialtrend.edu', role: 'Data Engineer', status: 'Active', joined: '2026-02-14' },
  { id: 'USR-104', name: 'Emily Taylor', email: 'emily.t@socialtrend.edu', role: 'Research Fellow', status: 'Inactive', joined: '2026-03-10' }
];

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    if (users && users.length > 0) {
      return res.json(users);
    }
    res.json(mockUsers);
  } catch (error) {
    res.json(mockUsers);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const { name, email, role = 'Data Analyst' } = req.body;
    const newUser = {
      id: `USR-${Math.floor(105 + Math.random() * 895)}`,
      name: name || 'New Analyst',
      email: email || 'analyst@socialtrend.edu',
      role,
      status: 'Active',
      joined: new Date().toISOString().slice(0, 10)
    };
    mockUsers.unshift(newUser);
    res.status(201).json({ success: true, user: newUser, message: 'User created successfully' });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = mockUsers.find((u) => u.id === id);
    if (user) {
      user.status = user.status === 'Active' ? 'Inactive' : 'Active';
      return res.json({ success: true, user, message: `Status updated to ${user.status}` });
    }
    res.status(404).json({ success: false, message: 'User not found' });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    mockUsers = mockUsers.filter((u) => u.id !== id);
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};
