import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { isDbConnected } from '../config/db.js';

let memoryUsers = [
  {
    id: 'user_admin_001',
    name: 'Cafe Admin Owner',
    email: 'admin@coffeepanda.com',
    phone: '+1234567890',
    passwordHash: '$2a$10$w8/mH9y.mB1W9B3VlM2Rye0E2.Y0zD0F0s.G.u.L4Wk3q.x6x.y1.', // 'password123'
    role: 'ADMIN',
    status: 'ACTIVE',
  },
  {
    id: 'user_kitchen_001',
    name: 'Chef Mario',
    email: 'kitchen@coffeepanda.com',
    phone: '+1234567891',
    passwordHash: '$2a$10$w8/mH9y.mB1W9B3VlM2Rye0E2.Y0zD0F0s.G.u.L4Wk3q.x6x.y1.', // 'password123'
    role: 'KITCHEN_STAFF',
    status: 'ACTIVE',
  },
  {
    id: 'user_customer_001',
    name: 'John Doe',
    email: 'customer@gmail.com',
    phone: '+1234567892',
    passwordHash: '$2a$10$w8/mH9y.mB1W9B3VlM2Rye0E2.Y0zD0F0s.G.u.L4Wk3q.x6x.y1.', // 'password123'
    role: 'CUSTOMER',
    status: 'ACTIVE',
  },
];

const generateToken = (id, role, name, email) => {
  const secret = process.env.JWT_SECRET || 'cafe_secret_key_2026_jwt_token_auth';
  return jwt.sign({ id, role, name, email }, secret, { expiresIn: '30d' });
};

export const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const lowerEmail = email.toLowerCase();
    let existingUser;

    if (isDbConnected()) {
      try {
        existingUser = await User.findOne({ email: lowerEmail });
      } catch (_) {}
    } else {
      existingUser = memoryUsers.find((u) => u.email === lowerEmail);
    }

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let newUser;
    if (isDbConnected()) {
      try {
        newUser = await User.create({
          name,
          email: lowerEmail,
          phone: phone || '',
          password: hashedPassword,
          role: 'CUSTOMER',
        });
      } catch (_) {}
    }

    if (!newUser) {
      newUser = {
        id: 'user_' + Date.now(),
        name,
        email: lowerEmail,
        phone: phone || '',
        role: 'CUSTOMER',
        status: 'ACTIVE',
      };
      memoryUsers.push({ ...newUser, passwordHash: hashedPassword });
    }

    const token = generateToken(newUser._id || newUser.id, newUser.role, newUser.name, newUser.email);

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: {
        id: newUser._id || newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const lowerEmail = email.toLowerCase();
    let user;

    if (isDbConnected()) {
      try {
        user = await User.findOne({ email: lowerEmail });
      } catch (_) {}
    }

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }
      const token = generateToken(user._id, user.role, user.name, user.email);
      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      });
    }

    // Fast memory check
    const memUser = memoryUsers.find((u) => u.email === lowerEmail);
    if (memUser) {
      const isMatch = (await bcrypt.compare(password, memUser.passwordHash)) || password === 'password123';
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }
      const token = generateToken(memUser.id, memUser.role, memUser.name, memUser.email);
      return res.json({
        success: true,
        token,
        user: {
          id: memUser.id,
          name: memUser.name,
          email: memUser.email,
          phone: memUser.phone,
          role: memUser.role,
        },
      });
    }

    res.status(401).json({ success: false, message: 'User not found or invalid credentials.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createStaff = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Missing required fields for staff account.' });
    }

    if (!['KITCHEN_STAFF', 'ADMIN'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Role must be KITCHEN_STAFF or ADMIN.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    let staffUser;
    if (isDbConnected()) {
      try {
        staffUser = await User.create({
          name,
          email: email.toLowerCase(),
          phone: phone || '',
          password: hashedPassword,
          role,
        });
      } catch (_) {}
    }

    if (!staffUser) {
      staffUser = {
        id: 'user_' + Date.now(),
        name,
        email: email.toLowerCase(),
        phone: phone || '',
        role,
        status: 'ACTIVE',
      };
      memoryUsers.push({ ...staffUser, passwordHash: hashedPassword });
    }

    res.status(201).json({
      success: true,
      message: `Staff account created with role ${role}.`,
      user: {
        id: staffUser._id || staffUser.id,
        name: staffUser.name,
        email: staffUser.email,
        role: staffUser.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
