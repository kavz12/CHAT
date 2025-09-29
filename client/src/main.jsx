import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import App from './pages/App.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Listings from './pages/Listings.jsx'
import CreateListing from './pages/CreateListing.jsx'
import AppLayout from './components/AppLayout.jsx'
import ProductDetail from './pages/ProductDetail.jsx'
import { SnackbarProvider } from 'notistack'
import ChatPage from './pages/ChatPage.jsx'
import PaymentPage from './pages/PaymentPage.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SnackbarProvider maxSnack={3} autoHideDuration={2500} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <AuthProvider>
          <AppLayout>
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/listings" element={<Listings />} />
              <Route path="/sell" element={<CreateListing />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/products/:id/pay" element={<PaymentPage />} />
              <Route path="/chat" element={<ChatPage />} />
            </Routes>
          </AppLayout>
        </AuthProvider>
      </SnackbarProvider>
    </BrowserRouter>
  </React.StrictMode>
)
