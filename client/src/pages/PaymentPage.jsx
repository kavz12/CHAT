import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { Box, Button, Paper, Stack, Typography, TextField, Divider } from '@mui/material'
import { formatINR } from '../lib/currency'
import { useSnackbar } from 'notistack'
import { useNavigate } from 'react-router-dom'

function CheckoutForm({ clientSecret, amountInr, productId, isAddressValid, onRequireAddress }){
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const { enqueueSnackbar } = useSnackbar()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    if (!isAddressValid()) {
      onRequireAddress?.()
      return
    }
    setLoading(true)
    setMessage('')
    const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: 'if_required' })
    if (error) {
      setMessage(error.message || 'Payment failed')
    } else if (paymentIntent) {
      if (paymentIntent.status === 'succeeded') {
        setMessage('Payment successful')
        enqueueSnackbar('Payment successful', { variant: 'success' })
        // Redirect back to product page after short delay
        setTimeout(() => navigate(`/products/${productId}`), 1200)
      } else {
        setMessage(`Payment status: ${paymentIntent.status}`)
      }
    }
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={2}>
        <PaymentElement />
        <Button type="submit" variant="contained" disabled={!stripe || !elements || loading}>{loading ? 'Processing...' : `Pay ${formatINR(amountInr)}`}</Button>
        {message && <Typography color={message.includes('successful') ? 'success.main' : 'error'}>{message}</Typography>}
      </Stack>
    </form>
  )
}

export default function PaymentPage(){
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [clientSecret, setClientSecret] = useState('')
  const [error, setError] = useState('')
  const [pubKey, setPubKey] = useState('')
  const [loadingKey, setLoadingKey] = useState(true)
  const [method, setMethod] = useState('card')
  const { enqueueSnackbar } = useSnackbar()
  const navigate = useNavigate()
  // Address state
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [city, setCity] = useState('')
  const [stateVal, setStateVal] = useState('')
  const [pincode, setPincode] = useState('')
  const [addressError, setAddressError] = useState('')

  const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  const stripePromise = useMemo(() => {
    const key = publishableKey || pubKey
    return key ? loadStripe(key) : null
  }, [publishableKey, pubKey])

  useEffect(() => {
    const load = async () => {
      try {
        // If publishable key not provided via client env, fetch from server config
        if (!publishableKey) {
          const cfg = await api.get('/api/payments/config')
          if (cfg.data?.publishableKey) setPubKey(cfg.data.publishableKey)
        }
        setLoadingKey(false)
        const res = await api.get(`/api/products/${id}`)
        setProduct(res.data)
        // Only initialize Stripe if we actually have a key
        const key = publishableKey || pubKey
        if (key) {
          const amount = Math.round(Number(res.data.price) * 100)
          const pi = await api.post('/api/payments/create-intent', { amount, currency: 'inr' })
          setClientSecret(pi.data.clientSecret)
        }
      } catch (e) {
        setError(e.response?.data?.error || 'Failed to initialize payment')
        setLoadingKey(false)
      }
    }
    load()
  }, [id])

  const isAddressValid = () => {
    // Minimal validation
    if (!name.trim() || !phone.trim() || !address1.trim() || !city.trim() || !stateVal.trim() || !pincode.trim()) {
      setAddressError('Please fill all required address fields')
      return false
    }
    if (!/^\d{10,}$/.test(phone.replace(/\D/g, ''))) {
      setAddressError('Enter a valid phone number (10+ digits)')
      return false
    }
    if (!/^\d{6}$/.test(pincode)) {
      setAddressError('Enter a valid 6-digit pincode')
      return false
    }
    setAddressError('')
    return true
  }

  const handleCOD = () => {
    if (!isAddressValid()) return
    enqueueSnackbar('Payment successful (Cash on Delivery)', { variant: 'success' })
    setTimeout(()=> navigate(`/products/${product._id}`), 1000)
  }

  if (error) return <Typography color="error">{error}</Typography>
  if (!product) return <Typography>Loading...</Typography>

  const key = publishableKey || pubKey
  if (key && stripePromise && clientSecret) {
    return (
      <Paper sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
        <Stack spacing={2}>
          <Typography variant="h6">Pay for: {product.title}</Typography>
          <Typography variant="body1">Amount: {formatINR(product.price)}</Typography>
          <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
            <CheckoutForm clientSecret={clientSecret} amountInr={product.price} productId={product._id} isAddressValid={isAddressValid} onRequireAddress={() => enqueueSnackbar('Please complete address details', { variant: 'warning' })} />
          </Elements>
          <Divider />
          <Typography variant="subtitle1">Delivery Address</Typography>
          <Stack spacing={1}>
            <TextField label="Full Name" value={name} onChange={e=>setName(e.target.value)} required />
            <TextField label="Phone" value={phone} onChange={e=>setPhone(e.target.value)} required />
            <TextField label="Address Line 1" value={address1} onChange={e=>setAddress1(e.target.value)} required />
            <TextField label="Address Line 2" value={address2} onChange={e=>setAddress2(e.target.value)} />
            <Stack direction={{ xs:'column', sm:'row' }} spacing={1}>
              <TextField label="City" value={city} onChange={e=>setCity(e.target.value)} required sx={{ flex: 1 }} />
              <TextField label="State" value={stateVal} onChange={e=>setStateVal(e.target.value)} required sx={{ flex: 1 }} />
              <TextField label="Pincode" value={pincode} onChange={e=>setPincode(e.target.value)} required sx={{ flex: 1 }} />
            </Stack>
            {addressError && <Typography color="error">{addressError}</Typography>}
          </Stack>
          <Button variant="outlined" onClick={handleCOD}>Cash On Delivery</Button>
        </Stack>
      </Paper>
    )
  }

  // Mock/fallback payment UI (no Stripe key required)
  return (
    <Paper sx={{ p: 3, maxWidth: 600, mx: 'auto' }}>
      <Stack spacing={2}>
        <Typography variant="h6">Pay for: {product.title}</Typography>
        <Typography variant="body1">Amount: {formatINR(product.price)}</Typography>
        <Typography variant="subtitle2">Choose payment method</Typography>
        <Stack direction="row" spacing={2}>
          <Button variant={method==='card'?'contained':'outlined'} onClick={()=>setMethod('card')}>Card</Button>
          <Button variant={method==='upi'?'contained':'outlined'} onClick={()=>setMethod('upi')}>UPI</Button>
          <Button variant={method==='netbanking'?'contained':'outlined'} onClick={()=>setMethod('netbanking')}>NetBanking</Button>
        </Stack>
        <Divider />
        <Typography variant="subtitle1">Delivery Address</Typography>
        <Stack spacing={1}>
          <TextField label="Full Name" value={name} onChange={e=>setName(e.target.value)} required />
          <TextField label="Phone" value={phone} onChange={e=>setPhone(e.target.value)} required />
          <TextField label="Address Line 1" value={address1} onChange={e=>setAddress1(e.target.value)} required />
          <TextField label="Address Line 2" value={address2} onChange={e=>setAddress2(e.target.value)} />
          <Stack direction={{ xs:'column', sm:'row' }} spacing={1}>
            <TextField label="City" value={city} onChange={e=>setCity(e.target.value)} required sx={{ flex: 1 }} />
            <TextField label="State" value={stateVal} onChange={e=>setStateVal(e.target.value)} required sx={{ flex: 1 }} />
            <TextField label="Pincode" value={pincode} onChange={e=>setPincode(e.target.value)} required sx={{ flex: 1 }} />
          </Stack>
          {addressError && <Typography color="error">{addressError}</Typography>}
        </Stack>
        <Stack direction={{ xs:'column', sm:'row' }} spacing={2}>
          <Button variant="contained" onClick={() => {
            if (!isAddressValid()) return
            enqueueSnackbar('Payment successful', { variant: 'success' })
            setTimeout(()=> navigate(`/products/${product._id}`), 1000)
          }}>Pay {formatINR(product.price)}</Button>
          <Button variant="outlined" onClick={handleCOD}>Cash On Delivery</Button>
        </Stack>
        <Typography variant="caption" color="text.secondary">Demo mode (no Stripe key configured)</Typography>
      </Stack>
    </Paper>
  )
}
