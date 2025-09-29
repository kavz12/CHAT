import React, { useState } from 'react'
import { Paper, Stack, TextField, Button, Typography } from '@mui/material'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api'
import { useNavigate } from 'react-router-dom'

export default function CreateListing(){
  const { user } = useAuth()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [images, setImages] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!user) { setError('Please login to create a listing'); return }
    setLoading(true)
    try {
      const payload = {
        title,
        description,
        price: Number(price),
        category,
        location,
        images: images.split(',').map(s=>s.trim()).filter(Boolean)
      }
      await api.post('/api/products', payload)
      navigate('/listings')
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to create listing')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 640, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>Create a Listing</Typography>
      <Stack component="form" spacing={2} onSubmit={onSubmit}>
        <TextField label="Title" value={title} onChange={e=>setTitle(e.target.value)} fullWidth required />
        <TextField label="Description" value={description} onChange={e=>setDescription(e.target.value)} fullWidth multiline minRows={3} />
        <TextField label="Price" value={price} onChange={e=>setPrice(e.target.value)} type="number" fullWidth required />
        <TextField label="Category" value={category} onChange={e=>setCategory(e.target.value)} fullWidth />
        <TextField label="Location" value={location} onChange={e=>setLocation(e.target.value)} fullWidth />
        <TextField label="Image URLs (comma separated)" value={images} onChange={e=>setImages(e.target.value)} fullWidth />
        {error && <Typography color="error">{error}</Typography>}
        <Button type="submit" variant="contained" disabled={loading}>{loading ? 'Saving...' : 'Create Listing'}</Button>
      </Stack>
    </Paper>
  )
}
