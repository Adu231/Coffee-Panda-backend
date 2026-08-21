import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const generateToken = (id, role, name, email) => {
  const secret = process.env.JWT_SECRET || 'cafe_secret_key_2026_jwt_token_auth';
  return jwt.sign({ id, role, name, email }, secret, { expiresIn: '30d' });
};

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required fields.',
      });
    }

    const lowerEmail = email.toLowerCase().trim();

    console.log(`[Registration API] User creation started for email: ${lowerEmail}`);

    // 1. Check duplicate user in MongoDB
    const existingUser = await User.findOne({ email: lowerEmail });
    if (existingUser) {
      console.log(`[Registration API] Rejected - User already exists in MongoDB: ${lowerEmail}`);
      return res.status(400).json({
        success: false,
        message: 'User with this email address already exists.',
      });
    }

    // 2. Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create & Save User Document in MongoDB
    const newUser = await User.create({
      name: name.trim(),
      email: lowerEmail,
      phone: phone ? phone.trim() : '',
      password: hashedPassword,
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });

    console.log(`[Registration API] User saved successfully in MongoDB Atlas! | User ID: ${newUser._id}`);

    // 4. Generate Token & Response
    const token = generateToken(newUser._id, newUser.role, newUser.name, newUser.email);

    return res.status(201).json({
      success: true,
      message: 'Customer account created successfully.',
      token,
      user: {
        id: newUser._id.toString(),
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        status: newUser.status,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.error(`❌ [Registration API Error] User creation failed:`, error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Database error during registration.',
    });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const lowerEmail = email.toLowerCase().trim();
    console.log(`[Login API] Lookup started for email: ${lowerEmail}`);

    // Query User strictly from MongoDB Atlas
    const user = await User.findOne({ email: lowerEmail });
    if (!user) {
      console.log(`[Login API] Login failed - User not found in MongoDB: ${lowerEmail}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    // Compare Password Hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log(`[Login API] Login failed - Incorrect password for user: ${lowerEmail}`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    console.log(`[Login API] Authentication successful in MongoDB Atlas! | User ID: ${user._id}`);
    const token = generateToken(user._id, user.role, user.name, user.email);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        savedAddresses: user.savedAddresses || [],
      },
    });
  } catch (error) {
    console.error(`❌ [Login API Error] Database query failed:`, error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Database error during login.',
    });
  }
};

// GET /api/auth/profile
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User profile not found in database.' });
    }
    return res.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        savedAddresses: user.savedAddresses || [],
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/auth/staff (Admin Only)
export const createStaff = async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const lowerEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: lowerEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'User with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const staffUser = await User.create({
      name: name.trim(),
      email: lowerEmail,
      phone: phone ? phone.trim() : '',
      password: hashedPassword,
      role: role || 'KITCHEN_STAFF',
      status: 'ACTIVE',
    });

    console.log(`[Staff API] Staff user created in MongoDB Atlas! | ID: ${staffUser._id}`);

    return res.status(201).json({
      success: true,
      message: 'Staff account created successfully.',
      staff: {
        id: staffUser._id.toString(),
        name: staffUser.name,
        email: staffUser.email,
        phone: staffUser.phone,
        role: staffUser.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
