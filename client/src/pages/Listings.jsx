import React, { useEffect, useState } from 'react'
import { TextField, Button, Grid, Stack, Typography, FormControl, InputLabel, Select, MenuItem } from '@mui/material'
import { api } from '../lib/api'
import ProductCard from '../components/ProductCard.jsx'

export default function Listings() {
  const [q, setQ] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [categories, setCategories] = useState([])
  const [locations, setLocations] = useState([])
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')

  const search = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await api.get('/api/products', { params: { q, category: category || undefined, location: location || undefined } })
      setItems(res.data.items)
    } catch (e) {
      setError('Failed to load listings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { search() }, [])

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [cats, locs] = await Promise.all([
          api.get('/api/products/meta/categories'),
          api.get('/api/products/meta/locations')
        ])
        setCategories(cats.data.categories)
        setLocations(locs.data.locations)
      } catch {}
    }
    loadMeta()
  }, [])

  return (
    <Stack spacing={2}>
      <Typography variant="h5">Browse Listings</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField label="Search" value={q} onChange={e=>setQ(e.target.value)} fullWidth />
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel id="cat-label">Category</InputLabel>
          <Select labelId="cat-label" label="Category" value={category} onChange={(e)=>setCategory(e.target.value)}>
            <MenuItem value=""><em>All</em></MenuItem>
            {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 160 }}>
          <InputLabel id="loc-label">Location</InputLabel>
          <Select labelId="loc-label" label="Location" value={location} onChange={(e)=>setLocation(e.target.value)}>
            <MenuItem value=""><em>All</em></MenuItem>
            {locations.map(l => <MenuItem key={l} value={l}>{l}</MenuItem>)}
          </Select>
        </FormControl>
        <Button variant="contained" onClick={search} disabled={loading}>{loading ? 'Searching...' : 'Search'}</Button>
      </Stack>
      {error && <Typography color="error">{error}</Typography>}
      <Grid container spacing={2}>
        {items.map(p => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={p._id}>
            <ProductCard product={p} />
          </Grid>
        ))}
      </Grid>
    </Stack>
  )
}
