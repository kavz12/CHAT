import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

const router = express.Router();

// Ensure conversation between two users exists
router.post('/conversations', requireAuth, async (req, res) => {
  const { otherUserId } = req.body;
  let conv = await Conversation.findOne({ participants: { $all: [req.user.id, otherUserId] } });
  if (!conv) conv = await Conversation.create({ participants: [req.user.id, otherUserId], lastMessageAt: new Date() });
  res.json(conv);
});

// List conversations of current user
router.get('/conversations', requireAuth, async (req, res) => {
  const list = await Conversation.find({ participants: req.user.id }).sort({ updatedAt: -1 });
  res.json(list);
});

// Get messages for conversation
router.get('/conversations/:id/messages', requireAuth, async (req, res) => {
  const msgs = await Message.find({ conversation: req.params.id }).sort({ createdAt: 1 });
  res.json(msgs);
});

// Post a message
router.post('/conversations/:id/messages', requireAuth, async (req, res) => {
  const { body } = req.body;
  const msg = await Message.create({ conversation: req.params.id, sender: req.user.id, body });
  await Conversation.findByIdAndUpdate(req.params.id, { lastMessageAt: new Date() });
  // Emitting via Socket.io handled in socket setup
  res.status(201).json(msg);
});

export default router;
