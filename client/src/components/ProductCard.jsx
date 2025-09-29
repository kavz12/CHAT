import React from 'react'
import { Card, CardContent, CardMedia, Typography, Stack } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { formatINR } from '../lib/currency'

export default function ProductCard({ product }){
  const img = product.images?.[0]
  return (
    <Card component={RouterLink} to={`/products/${product._id}`} sx={{ textDecoration: 'none' }}>
      {img && <CardMedia component="img" height="160" image={img} alt={product.title} />}
      <CardContent>
        <Stack spacing={0.5}>
          <Typography variant="subtitle1" fontWeight={600}>{product.title}</Typography>
          <Typography variant="body2" color="text.secondary">
            {product.location || '—'}
          </Typography>
          <Typography variant="h6">{formatINR(product.price)}</Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}
