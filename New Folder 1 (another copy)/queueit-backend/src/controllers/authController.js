const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const secret = process.env.JWT_SECRET || 'change_this_secret';

function generateToken(id){
  return jwt.sign({ id }, secret, { expiresIn: '30d' });
}

exports.signup = async (req,res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { name, email, password } = req.body;
  try{
    const existing = await User.findOne({ email });
    if(existing) return res.status(400).json({ message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: 'user' });
    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role }});
  }catch(e){
    res.status(500).json({ message: e.message });
  }
};

exports.login = async (req,res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { email, password } = req.body;
  try{
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash || '');
    if(!ok) return res.status(400).json({ message: 'Invalid credentials' });
    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role }});
  }catch(e){
    res.status(500).json({ message: e.message });
  }
};

exports.guest = async (req,res) => {
  try{
    const name = req.body.name || 'Guest';
    const user = await User.create({ name, role: 'user' });
    const token = generateToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, role: user.role }});
  }catch(e){
    res.status(500).json({ message: e.message });
  }
};
