import React, { useEffect, useMemo, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api'
import { Box, List, ListItemButton, ListItemText, Paper, Stack, TextField, Button, Typography, Divider, Chip } from '@mui/material'
import { useLocation } from 'react-router-dom'

const socketUrl = import.meta.env.VITE_API_BASE?.replace(/\/$/, '') || 'http://localhost:5000'

export default function ChatPage(){
  const { user } = useAuth()
  const locationHook = useLocation()
  const [conversations, setConversations] = useState([])
  const [active, setActive] = useState(null)
  const [messages, setMessages] = useState([])
  const [body, setBody] = useState('')
  const [typingUser, setTypingUser] = useState(null)
  const socketRef = useRef(null)
  const listRef = useRef(null)

  const canChat = Boolean(user)

  useEffect(() => {
    if (!canChat) return
    const s = io(socketUrl)
    socketRef.current = s
    s.on('connect', () => {
      s.emit('join', user.id)
    })
    s.on('new_message', (msg) => {
      if (msg.conversation === active?._id) {
        setMessages(m => [...m, msg])
        scrollToBottom()
      }
    })
    s.on('typing', ({ conversationId, userId }) => {
      if (conversationId === active?._id && userId !== user.id) setTypingUser(userId)
    })
    s.on('stop_typing', ({ conversationId, userId }) => {
      if (conversationId === active?._id && userId !== user.id) setTypingUser(null)
    })
    return () => { s.disconnect() }
  }, [canChat, active?._id])

  useEffect(() => {
    if (!canChat) return
    api.get('/api/chat/conversations').then(res => {
      setConversations(res.data)
      // If URL has ?c=<id>, preselect it
      const params = new URLSearchParams(locationHook.search)
      const cid = params.get('c')
      if (cid){
        const conv = res.data.find(c => c._id === cid)
        if (conv) loadMessages(conv)
      }
    })
  }, [canChat])

  const loadMessages = async (conv) => {
    setActive(conv)
    const res = await api.get(`/api/chat/conversations/${conv._id}/messages`)
    setMessages(res.data)
    setTimeout(scrollToBottom, 50)
  }

  const send = async () => {
    if (!body.trim() || !active) return
    const s = socketRef.current
    s?.emit('send_message', { conversationId: active._id, senderId: user.id, body })
    // also POST to persist through REST path (keeps parity with server emit)
    await api.post(`/api/chat/conversations/${active._id}/messages`, { body })
    setBody('')
  }

  const onType = (e) => {
    setBody(e.target.value)
    const s = socketRef.current
    if (active) s?.emit('typing', { conversationId: active._id, userId: user.id })
    if (active) setTimeout(() => s?.emit('stop_typing', { conversationId: active._id, userId: user.id }), 800)
  }

  const scrollToBottom = () => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }

  if (!canChat) return <Typography>Please login to use chat.</Typography>

  return (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ height: { xs: 'auto', md: '70vh' } }}>
      <Paper sx={{ width: { xs: '100%', md: 340 }, height: { xs: 280, md: '100%' }, overflow: 'auto' }}>
        <List>
          {conversations.length === 0 && (
            <ListItemButton disabled>
              <ListItemText primary="No conversations yet" secondary="Start a chat from a product page" />
            </ListItemButton>
          )}
          {conversations.map(c => (
            <ListItemButton key={c._id} selected={active?._id===c._id} onClick={()=>loadMessages(c)}>
              <ListItemText primary={`Conversation ${c._id.slice(-5)}`} secondary={new Date(c.updatedAt || c.createdAt).toLocaleString()} />
            </ListItemButton>
          ))}
        </List>
      </Paper>
      <Paper sx={{ flex: 1, height: { xs: 420, md: '100%' }, display: 'flex', flexDirection: 'column' }}>
        <Box ref={listRef} sx={{ flex: 1, overflowY: 'auto', p: 2, bgcolor: 'background.default' }}>
          {messages.map(m => (
            <Stack key={m._id} direction="row" justifyContent={m.sender===user.id? 'flex-end':'flex-start'}>
              <Box sx={{ bgcolor: m.sender===user.id? 'primary.main':'grey.200', color: m.sender===user.id? 'primary.contrastText':'text.primary', px: 1.5, py: 1, borderRadius: 2, m: 0.5, maxWidth: '70%' }}>
                <Typography variant="body2">{m.body}</Typography>
              </Box>
            </Stack>
          ))}
          {typingUser && <Chip size="small" label="Typing..." />}
        </Box>
        <Divider />
        <Stack direction="row" spacing={1} sx={{ p: 1 }}>
          <TextField placeholder="Type a message" value={body} onChange={onType} fullWidth disabled={!active} />
          <Button variant="contained" onClick={send} disabled={!active || !body.trim()}>Send</Button>
        </Stack>
      </Paper>
    </Stack>
  )
}
