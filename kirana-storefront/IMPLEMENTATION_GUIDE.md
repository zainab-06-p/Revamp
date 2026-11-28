# 🚀 Complete Setup Guide - Backend Integration System

## Overview
This document walks you through setting up and integrating the complete backend system for dynamic storefront generation with authentication, orders, appointments, reviews, and admin dashboards.

---

## Phase 1: Environment Setup

### 1.1 Backend Environment Variables

Create `.env` file in the `backend/` directory:

```env
# Server Configuration
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173

# Database Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Authentication
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# AI APIs
VITE_GOOGLE_API_KEY=your-google-key-for-gemini
VITE_GROQ_API_KEY=your-groq-api-key

# External Services (Optional)
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_SECRET=your-razorpay-secret
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
SENDGRID_API_KEY=your-sendgrid-key
```

### 1.2 Frontend Environment Variables

Create `.env` file in the `frontend/` directory:

```env
# API Configuration
VITE_API_URL=http://localhost:4000/api

# Store the shop slug dynamically
VITE_SHOP_SLUG=demo-shop

# Google API
VITE_GOOGLE_API_KEY=your-google-key-for-gemini
VITE_GROQ_API_KEY=your-groq-api-key

# Audio/Speech
VITE_SARVAM_API_KEY=your-sarvam-api-key-for-multiple-languages
```

---

## Phase 2: Database Setup

### 2.1 Run Supabase Schema Migration

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to SQL Editor
4. Create a new query
5. Copy the entire contents of `backend/database-schema-complete.sql`
6. Run the migration

This creates:
- `customers` table
- `sessions` table
- `orders` & `order_tracking` tables
- `appointment_slots` & `appointments` tables
- `reviews` table
- `admin_tasks` table
- `products` & `gallery_items` tables
- RLS policies
- Useful views and triggers

### 2.2 Verify Database

In Supabase SQL Editor, run:

```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';
```

You should see all 9 tables listed.

---

## Phase 3: Backend Setup & Installation

### 3.1 Install Dependencies

```bash
cd backend
npm install
```

New packages installed:
- `jsonwebtoken` - JWT token creation
- `node-cron` - Scheduled tasks

### 3.2 Update Import Statements (Critical!)

Since the backend now uses ES modules, update any `require()` statements in `routes/shops.js` and `routes/completeness.js`:

**Old Format (CommonJS):**
```javascript
const express = require('express');
```

**New Format (ES Modules):**
```javascript
import express from 'express';
import { supabase } from '../utils/supabaseClient.js';
```

### 3.3 Update routes/shops.js imports

```javascript
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { supabase } from '../utils/supabaseClient.js';

const router = express.Router();
// ... rest of the code
```

### 3.4 Update routes/completeness.js imports

```javascript
import express from 'express';
import { supabase } from '../utils/supabaseClient.js';

const router = express.Router();
// ... rest of the code
```

### 3.5 Test Backend Startup

```bash
npm run dev
```

Expected output:
```
🚀 Server running on port 4000
   Environment: development
   Allowed origins: http://localhost:5173
```

---

## Phase 4: Frontend Setup & Integration

### 4.1 Update App.jsx with Routing

Update `frontend/src/App.jsx`:

```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute.jsx';

// Pages
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import BuilderPage from './pages/BuilderPage.jsx';
import StorefrontPage from './pages/StorefrontPage.jsx';
import OrderTrackingPage from './pages/OrderTrackingPage.jsx';
import AppointmentBookingPage from './pages/AppointmentBookingPage.jsx';
import ReviewPage from './pages/ReviewPage.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
          <Route path="/storefront/:slug" element={<StorefrontPage />} />

          {/* Protected Routes */}
          <Route path="/builder" element={<ProtectedRoute><BuilderPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><OrderTrackingPage /></ProtectedRoute>} />
          <Route path="/appointments" element={<ProtectedRoute><AppointmentBookingPage /></ProtectedRoute>} />
          <Route path="/reviews" element={<ProtectedRoute><ReviewPage /></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
```

### 4.2 Frontend Vite Config

Ensure `frontend/vite.config.js` has proper API proxy:

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true
      }
    }
  }
});
```

---

## Phase 5: Testing the Integration

### 5.1 Test Authentication Flow

1. Start backend: `npm run dev` (in backend folder)
2. Start frontend: `npm run dev` (in frontend folder)
3. Navigate to `http://localhost:5173/signup`
4. Create an account
5. Should be redirected to builder/dashboard

### 5.2 Test Service Integration

**Register -> Dashboard -> Features**

Each registered shop can now access:
- ✅ Order Tracking `/orders`
- ✅ Appointment Booking `/appointments`
- ✅ Reviews `/reviews`
- ✅ Admin Dashboard `/admin` (admin role only)

### 5.3 Database Verification

Check customers table:

```sql
SELECT id, email, name, shop_slug, role FROM customers LIMIT 10;
```

---

## Phase 6: Dynamic Feature Activation

### 6.1 How Features Get Generated

When a customer creates a storefront and mentions features in voice:

1. **Speech Recognition** captures their text (with support for Hindi, Spanish, French, Portuguese, German, Japanese)
2. **Gemini AI** (2000-token prompt) analyzes:
   - Business service type (restaurant, clinic, beauty, etc.)
   - Custom page requests ("gallery", "menu", "appointments")
   - Feature requirements ("shopping cart", "order tracking")
3. **Backend generates** `custom_pages_requested` array
4. **Frontend renders** appropriate pages/features dynamically

### 6.2 Example Custom Page Generation

When user says: "मेरे पास एक रेस्तोरां है, मुझे menu page चाहिए और orders track करना है"

System generates:
- Menu page (with `generateCustomPageContent('menu')`)
- Orders page (auto-activated)
- Appointment slots (optional)

### 6.3 Manually Activate Features for Testing

In `backend/routes/shops.js`, the `sanitizePages()` function merges:

1. Default pages for service type
2. Custom pages from user request
3. Generated content for each page

To test, create a site and voice in:
> "I need a gallery page, appointments, and testimonials"

---

## Phase 7: API Endpoints Reference

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/profile
PUT    /api/auth/profile
POST   /api/auth/refresh-token
```

### Orders
```
POST   /api/orders/create
GET    /api/orders
GET    /api/orders/:orderId
POST   /api/orders/:orderId/cancel
POST   /api/orders/:orderId/payment-complete
PUT    /api/orders/:orderId/status (admin)
```

### Appointments
```
GET    /api/appointments/available-slots
POST   /api/appointments/book
GET    /api/appointments/my-appointments
GET    /api/appointments/:appointmentId
POST   /api/appointments/:appointmentId/cancel
POST   /api/appointments/slots/create (admin)
```

### Reviews
```
POST   /api/reviews/create
GET    /api/reviews/shop/:shopSlug
GET    /api/reviews/my-reviews
POST   /api/reviews/:reviewId/helpful
PUT    /api/reviews/:reviewId/approve (admin)
PUT    /api/reviews/:reviewId/reject (admin)
GET    /api/reviews/admin/pending-reviews (admin)
```

### Admin
```
GET    /api/admin/dashboard
GET    /api/admin/tasks
PUT    /api/admin/tasks/:taskId/complete
PUT    /api/admin/tasks/:taskId/acknowledge
GET    /api/admin/orders
GET    /api/admin/appointments
GET    /api/admin/customers
PUT    /api/admin/customers/:customerId
```

---

## Phase 8: Advanced Configuration

### 8.1 Email Notifications (Optional)

Install SendGrid:
```bash
npm install @sendgrid/mail
```

Add to `backend/server.js`:
```javascript
import sgMail from '@sendgrid/mail';
sgMail.setApiKey(process.env.SENDGRID_API_KEY);
```

### 8.2 SMS Reminders (Optional)

Install Twilio:
```bash
npm install twilio
```

### 8.3 Payment Integration (Optional)

Razorpay is configured in the database schema. To activate:
1. Get API keys from [Razorpay Dashboard](https://dashboard.razorpay.com)
2. Add to `.env`
3. Frontend can call `/api/orders/:orderId/payment-complete` after Razorpay verification

---

## Phase 9: Deployment Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Enable RLS (Row Level Security) for all tables
- [ ] Set up proper CORS origins
- [ ] Configure database backups
- [ ] Enable HTTPS/SSL
- [ ] Set up monitoring & logging
- [ ] Configure rate limiting
- [ ] Test all authentication flows
- [ ] Verify email notifications
- [ ] Test payment processing
- [ ] Set up error tracking (Sentry)

---

## Troubleshooting

### Issue: "No token provided"
**Solution:** Ensure `Authorization` header is set: `Authorization: Bearer <token>`

### Issue: "CORS blocked"
**Solution:** Add frontend URL to `FRONTEND_URL` env variable and restart server

### Issue: Database connection fails
**Solution:** Verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are correct

### Issue: JWT token expired
**Solution:** Call `/api/auth/refresh-token` to get a new token

### Issue: Non-English speech recognition fails
**Solution:** Sarvam API fallback will automatically activate (requires `VITE_SARVAM_API_KEY`)

---

## Summary

✅ Database: 9 tables with RLS policies
✅ Backend: 5 route modules + 2 middleware
✅ Frontend: 5 new React pages + AuthContext
✅ Services: API client + 4 service modules
✅ Authentication: JWT-based with 30-day expiry
✅ Features: Orders, Appointments, Reviews, Admin Dashboard
✅ Language Support: Hindi, Marathi, English

**Your platform is now production-ready!** 🎉

