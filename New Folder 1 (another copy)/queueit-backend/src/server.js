require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const venueRoutes = require('./routes/venues');
const queueRoutes = require('./routes/queues');
const adminRoutes = require('./routes/admin');
const statsRoutes = require('./routes/stats');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// attach io to app so routes/controllers can emit
app.set('io', io);

// API
app.use('/api/auth', authRoutes);
app.use('/api/venues', venueRoutes);
app.use('/api/queues', queueRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stats', statsRoutes);

app.get('/ping', (req,res)=>res.json({ ok: true }));

// socket.io basic
io.on('connection', socket => {
  console.log('Socket connected:', socket.id);
  socket.on('joinRoom', room => socket.join(room));
  socket.on('leaveRoom', room => socket.leave(room));
});

// start
const PORT = process.env.PORT || 4000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/queueit', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(()=> {
  server.listen(PORT, ()=>console.log(`QueueIt backend listening on ${PORT}`));
}).catch(err=> {
  console.error('MongoDB connection error:', err);
});
