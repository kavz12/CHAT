import React from 'react'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import Link from '@mui/material/Link'
import { useAuth } from '../context/AuthContext.jsx'

export default function AppLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Link component={RouterLink} to="/" color="inherit" underline="none">
              MERN Classifieds
            </Link>
          </Typography>
          <Button color="inherit" component={RouterLink} to="/listings">Browse</Button>
          <Button color="inherit" component={RouterLink} to="/sell">Sell</Button>
          <Button color="inherit" component={RouterLink} to="/chat">Chat</Button>
          {user ? (
            <>
              <Typography variant="body2" sx={{ mx: 2 }}>Hi, {user.name}</Typography>
              <Button color="inherit" onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={RouterLink} to="/login">Login</Button>
              <Button color="inherit" component={RouterLink} to="/register">Register</Button>
            </>
          )}
        </Toolbar>
      </AppBar>
      <Container sx={{ my: 3 }}>
        {children}
      </Container>
    </Box>
  )
}
