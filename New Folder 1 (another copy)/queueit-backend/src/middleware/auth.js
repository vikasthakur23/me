const jwt = require('jsonwebtoken');
const User = require('../models/User');
const secret = process.env.JWT_SECRET || 'change_this_secret';

async function auth(req,res,next){
  const authHeader = req.headers.authorization;
  if(!authHeader) return res.status(401).json({ message: 'No token' });
  const token = authHeader.split(' ')[1];
  try{
    const data = jwt.verify(token, secret);
    const user = await User.findById(data.id);
    if(!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  }catch(e){
    return res.status(401).json({ message: 'Invalid token' });
  }
}

function requireRole(role){
  return (req,res,next)=>{
    if(!req.user) return res.status(401).json({ message: 'No user' });
    if(req.user.role !== role && req.user.role !== 'superadmin') return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

module.exports = { auth, requireRole };
