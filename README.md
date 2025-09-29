# MERN Classifieds (OLX-like)

A classifieds platform built with the MERN stack.

## Features
- User auth (JWT)
- Product listings with search/filter
- Real-time chat (Socket.io)
- Stripe payments (test mode)

## Prerequisites
- Node.js 18+
- MongoDB (Atlas or local)
- Stripe test API key

## Setup

### 1) Backend
```bash
cd server
cp .env.example .env
# Edit .env and set values
npm install
npm run dev
```
Server runs at http://localhost:5000

### 2) Frontend
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Frontend runs at http://localhost:5173

## Environment
- `server/.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/mern_classifieds
JWT_SECRET=supersecretjwt
CLIENT_ORIGIN=http://localhost:5173
STRIPE_SECRET_KEY=sk_test_...
```

- `client/.env`
```
VITE_API_BASE=http://localhost:5000
```

## Notes
- Stripe routes are for test mode only. Do not use real cards outside test environment.
- This is a starter scaffold; extend validation, error handling, and security before production.
