# 🚀 Quick Start Guide

Get your backend + frontend system running in 15 minutes!

## Prerequisites
- Node.js 16+
- Supabase account (free at supabase.com)
- Google Gemini API key
- 30 minutes free time

## Step 1: Database Setup (5 min)

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Create new project or select existing
3. Go to **SQL Editor**
4. Click **New Query**
5. Copy all text from `backend/database-schema-complete.sql`
6. Paste it and click **Run**
7. Wait for completion ✅

Get your credentials:
- Click **Settings** → **API**
- Copy `URL` and `service_role` key

## Step 2: Backend Setup (5 min)

1. **Create `.env` file** in `backend/`:

```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173

SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-key-here

JWT_SECRET=super-secret-change-in-production

VITE_GOOGLE_API_KEY=your-google-key
VITE_GROQ_API_KEY=your-groq-key
```

2. **Install & Start**:

```bash
cd backend
npm install
npm run dev
```

Expected:
```
🚀 Server running on port 4000
   Environment: development
```

✅ Backend ready!

## Step 3: Frontend Setup (5 min)

1. **Create `.env` file** in `frontend/`:

```env
VITE_API_URL=http://localhost:4000/api
VITE_SHOP_SLUG=demo-shop
```

2. **Install & Start**:

```bash
cd frontend
npm install
npm run dev
```

Expected:
```
  VITE v5.0.0  ready in 234 ms

  ➜  Local:   http://localhost:5173/
```

✅ Frontend ready!

## Step 4: Test It! (5 min)

1. Open http://localhost:5173 in browser
2. Click **Signup**
3. Fill form:
   - Email: test@example.com
   - Password: password123
   - Name: Test User
   - Phone: 9876543210
4. Click **Create Account**
5. Should redirect to dashboard ✅

## Test Features

### Test Orders
- Go to **My Orders** page
- See order tracking interface

### Test Appointments
- Go to **Book Appointment**
- Select date, service, time slot
- Submit (requires admin to create slots first)

### Test Reviews
- Go to **Reviews**
- Submit a review with rating
- See it in pending status

## Common Issues

### ❌ "CORS blocked"
**Fix:** Restart backend after adding FRONTEND_URL to .env

### ❌ "No token provided"
**Fix:** Make sure you're logged in (check localStorage in DevTools)

### ❌ "Database connection failed"
**Fix:** Verify SUPABASE_URL and SERVICE_ROLE_KEY in .env

### ❌ "Port 4000 already in use"
**Fix:** Change PORT in .env or: `lsof -i :4000` then kill process

## Next Steps

### Development
- Modify pages in `frontend/src/pages/`
- Update routes in `backend/routes/`
- Add new services in `frontend/src/services/`

### Deployment
- Full guide in `IMPLEMENTATION_GUIDE.md`
- Deploy frontend to Vercel
- Deploy backend to Railway/Render
- Point to production database

### Customization
- Add payment integration (Razorpay)
- Add email notifications (SendGrid)
- Add SMS reminders (Twilio)
- Add more page templates
- Create mobile app

## File Structure Quick Reference

```
Backend Services:
├── routes/auth.js           ← User accounts
├── routes/orders.js         ← Order tracking
├── routes/appointments.js   ← Bookings
├── routes/reviews.js        ← Ratings
└── routes/admin.js          ← Dashboard

Frontend Pages:
├── pages/LoginPage.jsx          ← Sign in
├── pages/SignupPage.jsx         ← Register
├── pages/OrderTrackingPage.jsx  ← Orders
├── pages/AppointmentBookingPage.jsx ← Book
└── pages/ReviewPage.jsx         ← Reviews

Configuration:
├── backend/.env            ← Backend config
├── frontend/.env           ← Frontend config
└── backend/database-schema-complete.sql ← DB
```

## Useful Commands

```bash
# Backend
npm run dev              # Start dev server
npm run build            # Production build

# Frontend
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview build

# Database
# In Supabase → SQL Editor
SELECT * FROM customers;        # List users
SELECT * FROM orders;           # List orders
SELECT * FROM admin_tasks;      # List tasks
```

## API Endpoints (for testing)

### Register
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "phone": "9876543210",
    "shopSlug": "demo-shop"
  }'
```

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "shopSlug": "demo-shop"
  }'
```

### Get Profile
```bash
curl -X GET http://localhost:4000/api/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Environment Quick Setup

### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click **Create API Key**
3. Copy and paste into `.env`

### Supabase
1. Go to [Supabase](https://supabase.com)
2. Create project
3. Wait 2 minutes for setup
4. Get URL and key from Settings → API

## Monitoring

### Check Backend Health
```bash
curl http://localhost:4000/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-20T10:30:00.000Z",
  "uptime": 125.456
}
```

### View Logs
- Backend: Terminal where `npm run dev` is running
- Frontend: Browser DevTools Console
- Database: Supabase Dashboard → Logs

## Support

For detailed setup instructions, see:
- **IMPLEMENTATION_GUIDE.md** - Complete 9-phase setup
- **IMPLEMENTATION_COMPLETE.md** - What's implemented
- **README.md** - Full feature list

## Success! 🎉

Your platform is now running locally with:
- ✅ User authentication
- ✅ Order management
- ✅ Appointment booking
- ✅ Review system
- ✅ Admin dashboard
- ✅ Full database setup

Ready to build amazing things! 💪

