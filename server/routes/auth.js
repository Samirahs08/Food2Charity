const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const uri = process.env.DB_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

let usersCollection;

async function connect() {
  if (!usersCollection) {
    await client.connect();
    const db = client.db('foodbridge');
    usersCollection = db.collection('users');
    await usersCollection.createIndex({ email: 1 }, { unique: true });
  }
  return usersCollection;
}

const router = require('express').Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const col = await connect();
    const { name, email, password, role, phone, location } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password and role are required.' });
    }

    const existing = await col.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered.' });

    const hashed = await bcrypt.hash(password, 12);
    const newUser = {
      name,
      email,
      password: hashed,
      role,           // 'donor' | 'receiver' | 'admin'
      phone: phone || '',
      location: location || '',
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=059669&color=fff`,
      createdAt: new Date()
    };

    const result = await col.insertOne(newUser);
    const user = { ...newUser, _id: result.insertedId };
    delete user.password;

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Email already registered.' });
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const col = await connect();
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await col.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ message: 'Invalid email or password.' });

    const safeUser = { ...user };
    delete safeUser.password;

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: safeUser });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login.' });
  }
});

// GET /api/auth/me  — requires Bearer token
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const col = await connect();
    const user = await col.findOne(
      { _id: new ObjectId(decoded.id) },
      { projection: { password: 0 } }
    );
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (err) {
    res.status(403).json({ message: 'Invalid or expired token.' });
  }
});

// PATCH /api/auth/profile — update user profile
router.patch('/profile', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const col = await connect();

    const updates = {};
    const { name, phone, location, photoURL } = req.body;
    if (name) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (location !== undefined) updates.location = location;
    if (photoURL !== undefined) updates.photoURL = photoURL;
    updates.updatedAt = new Date();

    await col.updateOne({ _id: new ObjectId(decoded.id) }, { $set: updates });
    const user = await col.findOne({ _id: new ObjectId(decoded.id) }, { projection: { password: 0 } });
    res.json({ user });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ message: 'Failed to update profile.' });
  }
});

// PATCH /api/auth/password — change password
router.patch('/password', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const col = await connect();
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: 'Current and new password are required.' });

    const user = await col.findOne({ _id: new ObjectId(decoded.id) });
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return res.status(401).json({ message: 'Current password is incorrect.' });

    const hashed = await bcrypt.hash(newPassword, 12);
    await col.updateOne({ _id: new ObjectId(decoded.id) }, { $set: { password: hashed, updatedAt: new Date() } });
    res.json({ success: true });
  } catch (err) {
    console.error('Password change error:', err);
    res.status(500).json({ message: 'Failed to change password.' });
  }
});

// DELETE /api/auth/account — delete account
router.delete('/account', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const col = await connect();
    await col.deleteOne({ _id: new ObjectId(decoded.id) });
    res.json({ success: true });
  } catch (err) {
    console.error('Account deletion error:', err);
    res.status(500).json({ message: 'Failed to delete account.' });
  }
});

// POST /api/auth/seed-admin — create default admin account if none exists
router.post('/seed-admin', async (req, res) => {
  try {
    const col = await connect();
    
    // Check if any admin already exists
    const existingAdmin = await col.findOne({ role: 'admin' });
    if (existingAdmin) {
      return res.json({ 
        message: 'Admin account already exists.', 
        email: existingAdmin.email,
        alreadyExists: true 
      });
    }

    const hashed = await bcrypt.hash('admin123', 12);
    const adminUser = {
      name: 'Admin',
      email: 'admin@food2charity.com',
      password: hashed,
      role: 'admin',
      phone: '',
      location: 'Platform HQ',
      photoURL: 'https://ui-avatars.com/api/?name=Admin&background=7c3aed&color=fff',
      createdAt: new Date(),
    };

    await col.insertOne(adminUser);
    res.status(201).json({ 
      message: 'Admin account created!', 
      email: 'admin@food2charity.com', 
      password: 'admin123',
      note: 'Please change this password after first login.'
    });
  } catch (err) {
    console.error('Seed admin error:', err);
    res.status(500).json({ message: 'Failed to seed admin account.' });
  }
});

module.exports = router;