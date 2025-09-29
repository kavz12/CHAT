import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { Box, Stack, Typography, Chip, Grid, Paper, Button } from '@mui/material'
import { formatINR } from '../lib/currency'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProductDetail(){
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/api/products/${id}`)
        setProduct(res.data)
      } catch (e) {
        setError('Failed to load product')
      }
    }
    load()
  }, [id])

  if (error) return <Typography color="error">{error}</Typography>
  if (!product) return <Typography>Loading...</Typography>

  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={7}>
        <Paper sx={{ p: 2 }}>
          {product.images && product.images.length > 0 ? (
            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto' }}>
              {product.images.map((src, idx) => (
                <Box key={idx} component="img" src={src} alt={product.title} sx={{ width: 300, height: 200, objectFit: 'cover', borderRadius: 1 }} />
              ))}
            </Box>
          ) : (
            <Box sx={{ width: '100%', height: 240, bgcolor: '#f5f5f5' }} />
          )}
        </Paper>
      </Grid>
      <Grid item xs={12} md={5}>
        <Paper sx={{ p: 2 }}>
          <Stack spacing={1}>
            <Typography variant="h5">{product.title}</Typography>
            <Typography variant="h6">{formatINR(product.price)}</Typography>
            <Stack direction="row" spacing={1}>
              {product.category && <Chip label={product.category} />}
              {product.location && <Chip label={product.location} />}
              <Chip label={product.status} color={product.status === 'active' ? 'success' : 'default'} />
            </Stack>
            <Typography sx={{ mt: 2 }}>{product.description}</Typography>
            {product.seller && (
              <Typography variant="body2" color="text.secondary">Seller: {product.seller.name} ({product.seller.email})</Typography>
            )}
            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button variant="outlined" onClick={async () => {
                if (!user) { navigate('/login'); return }
                if (!product?.seller?._id) return
                const res = await api.post('/api/chat/conversations', { otherUserId: product.seller._id })
                navigate(`/chat?c=${res.data._id}`)
              }}>Chat with Seller</Button>
              <Button variant="contained" onClick={() => navigate(`/products/${product._id}/pay`)} disabled={product.status !== 'active'}>
                Pay Now
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Grid>
    </Grid>
  )
}
