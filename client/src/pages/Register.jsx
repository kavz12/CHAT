import React, { useState } from 'react'
import { TextField, Button, Paper, Typography, Stack } from '@mui/material'
import { useAuth } from '../context/AuthContext.jsx'
import { useNavigate, Link as RouterLink } from 'react-router-dom'

export default function Register(){
  const { register } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(name, email, password)
      navigate('/listings')
    } catch (e) {
      setError(e.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 420, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>Create Account</Typography>
      <Stack component="form" spacing={2} onSubmit={onSubmit}>
        <TextField label="Name" value={name} onChange={e=>setName(e.target.value)} fullWidth required />
        <TextField label="Email" value={email} onChange={e=>setEmail(e.target.value)} type="email" fullWidth required />
        <TextField label="Password" value={password} onChange={e=>setPassword(e.target.value)} type="password" fullWidth required />
        {error && <Typography color="error">{error}</Typography>}
        <Button type="submit" variant="contained" disabled={loading}>{loading ? 'Registering...' : 'Register'}</Button>
        <Button component={RouterLink} to="/login">Have an account? Login</Button>
      </Stack>
    </Paper>
  )
}
