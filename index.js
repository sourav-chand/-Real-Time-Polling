const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
const prisma = require('./models/prisma');
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for now, refine in production
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

const userRoutes = require('./routes/userRoutes');
const pollRoutes = require('./routes/pollRoutes');
const voteRoutes = require('./routes/voteRoutes')(io);
app.use('/users', userRoutes);
app.use('/polls', pollRoutes);
app.use('/votes', voteRoutes);

// Basic route
app.get('/', (req, res) => {
  res.send('Polling Application API');
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('a user connected');

  socket.on('joinPoll', (pollId) => {
    socket.join(pollId);
    console.log(`User joined poll room: ${pollId}`);
  });

  socket.on('leavePoll', (pollId) => {
    socket.leave(pollId);
    console.log(`User left poll room: ${pollId}`);
  });

  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});

module.exports = app;
