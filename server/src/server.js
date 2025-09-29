import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import chatRoutes from './routes/chat.js';
import paymentRoutes from './routes/payments.js';
import usersRoutes from './routes/users.js';
import Message from './models/Message.js';

const app = express();
const corsOptions = {
  origin: (origin, callback) => callback(null, true), // allow all origins in dev
  credentials: true
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
// Simple request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', usersRoutes);

const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: process.env.CLIENT_ORIGIN }
});

io.on('connection', (socket) => {
  // client should emit 'join' with userId
  socket.on('join', (userId) => {
    socket.data.userId = userId;
    socket.join(`user:${userId}`);
  });
  // client emits 'send_message' with { conversationId, senderId, body }
  socket.on('send_message', async ({ conversationId, senderId, body }) => {
    if (!conversationId || !senderId || !body) return;
    const msg = await Message.create({ conversation: conversationId, sender: senderId, body });
    io.to(`user:${senderId}`).emit('message_sent', msg);
    // naive broadcast to all; a real app should emit to participants only
    io.emit('new_message', msg);
  });
  // typing indicators (simplified broadcast)
  socket.on('typing', ({ conversationId, userId }) => {
    if (!conversationId || !userId) return;
    io.emit('typing', { conversationId, userId });
  });
  socket.on('stop_typing', ({ conversationId, userId }) => {
    if (!conversationId || !userId) return;
    io.emit('stop_typing', { conversationId, userId });
  });
});

const PORT = process.env.PORT || 5000;
const start = async () => {
  await connectDB(process.env.MONGO_URI);
  httpServer.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
};

start();
