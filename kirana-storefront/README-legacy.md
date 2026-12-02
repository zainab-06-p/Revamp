# Kirana Storefront Builder

Voice-first website generation for local business owners worldwide. Owners can speak in Hindi, Spanish, French, Portuguese, German, or Japanese and get a live shareable multi-page website URL with QR in their language.

## Stack

- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Node.js + Express (ES Modules)
- **Database:** Supabase PostgreSQL (9 tables with RLS)
- **Authentication:** JWT tokens (30-day expiry)
- **AI:** Google Gemini 2.5-flash (2000-token output)
- **Language Support:** Hindi (hi), Spanish (es), French (fr), Portuguese (pt), German (de), Japanese (ja), English (en) + audio fallback
- **QR:** qrcode package

## Project Structure

```
kirana-storefront/
├── frontend/                    # React 18 + Vite
│   ├── src/
│   │   ├── services/           # API clients & service layer
│   │   │   ├── apiClient.js
│   │   │   ├── authService.js
│   │   │   ├── orderService.js
│   │   │   ├── appointmentService.js
│   │   │   ├── reviewService.js
│   │   │   └── speechService.js
│   │   ├── contexts/           # Global state management
│   │   │   └── AuthContext.jsx
│   │   ├── components/         # Reusable components
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── [others]
│   │   └── pages/             # Feature pages
│   │       ├── LoginPage.jsx
│   │       ├── SignupPage.jsx
│   │       ├── OrderTrackingPage.jsx
│   │       ├── AppointmentBookingPage.jsx
│   │       ├── ReviewPage.jsx
│   │       └── [others]
│   ├── package.json
│   └── vite.config.js
│
├── backend/                    # Express.js + Supabase
│   ├── routes/
│   │   ├── auth.js            # Authentication (register, login, profile)
│   │   ├── orders.js          # Order management
│   │   ├── appointments.js    # Appointment booking
│   │   ├── reviews.js         # Review system
│   │   ├── admin.js           # Admin dashboard
│   │   ├── shops.js           # Shop creation (existing)
│   │   └── completeness.js    # Site completeness scoring
│   ├── middleware/
│   │   ├── auth.js            # JWT verification, rate limiting
│   │   └── errorHandler.js    # Global error handling
│   ├── utils/
│   │   ├── supabaseClient.js
│   │   └── slugify.js
│   ├── database-schema-complete.sql  # Full DB migrations
│   ├── server.js              # Express app setup
│   ├── package.json
│   └── .env                   # Environment configuration
│
└── IMPLEMENTATION_GUIDE.md    # Complete setup walkthrough


## What It Generates

### Website Generation
- AI extracts structured business data from voice transcript (multiple languages with audio fallback)
- Service-aware requirement planning: Restaurant → Menu+Orders, Clinic → Appointments+Reviews, Beauty → Gallery+Bookings
- Multi-page website blueprint (Home, Catalog, About, Contact + Custom Pages)
- Themeable storefront (multiple color themes available)
- Auto-filled section images and feature highlights
- Public share URL + QR code for physical promotion

### Backend Features (NEW!)
- **Authentication:** JWT-based login/signup with 30-day token expiry
- **Order Management:** Create, track, cancel orders with real-time status updates
- **Appointment System:** Slot management, booking, cancellation with capacity tracking
- **Review System:** 5-star ratings with moderation, helpful votes, statistics
- **Admin Dashboard:** Tasks, metrics, customer management, order/appointment overview
- **Security:** Rate limiting, XSS prevention, CORS, RLS database policies

### Dynamic Modules
```
Section Types:
- hero, highlights, gallery, info-cards
- offer-strip, testimonials, faq, cta
- contact-card, appointment-form, review-wall
- auth-panel, admin-panel, menu-grid
- order-tracker, map-embed, upload-gallery
```

Custom Page Templates (Generated on Request):
- **Gallery** - Photo upload & display (beauty, boutique, clinics)
- **Menu** - Grid of menu items (restaurants, cloud kitchens)
- **Services** - Service info cards (clinics, beauty, pharmacies)
- **Offers** - Promotions & discounts (all services)
- **Team** - Staff profiles (all services)
- **FAQ** - Frequently asked questions (all services)
- **Testimonials** - Customer reviews wall (all services)
- **Location** - Map embed + contact (all services)

## Features

### ✨ Voice-First Interface
- Speech recognition in Hindi, Marathi, English
- Audio fallback via Sarvam API when browser recognition fails
- Natural language understanding for service detection
- Custom feature request parsing

### 🔐 Full Authentication
- User registration & login
- JWT token management
- Profile management
- Admin role support

### 📦 Order Management
- Create and track orders
- Real-time status updates
- Order history
- Payment confirmation workflow

### 📅 Appointment Booking
- Calendar-based slot selection
- Multiple service types
- Capacity management
- Cancellation support

### ⭐ Review System
- 5-star ratings
- Review moderation
- Helpful vote tracking
- Rating statistics & distribution

### 👨‍💼 Admin Dashboard
- Orders overview
- Appointment schedule
- Pending reviews
- Customer management
- Task workflow system

## API Endpoints

### Authentication
```
POST   /api/auth/register       - Create account
POST   /api/auth/login          - Sign in
POST   /api/auth/logout         - Sign out
GET    /api/auth/profile        - Get user info
PUT    /api/auth/profile        - Update profile
POST   /api/auth/refresh-token  - Extend session
```

### Orders
```
POST   /api/orders/create                - Create order
GET    /api/orders                       - List orders
GET    /api/orders/:orderId              - Get details
POST   /api/orders/:orderId/cancel       - Cancel order
POST   /api/orders/:orderId/payment-complete - Mark paid
PUT    /api/orders/:orderId/status       - Update status (admin)
```

### Appointments
```
GET    /api/appointments/available-slots - Get free slots
POST   /api/appointments/book            - Book appointment
GET    /api/appointments/my-appointments - List bookings
GET    /api/appointments/:appointmentId  - Get details
POST   /api/appointments/:appointmentId/cancel - Cancel
POST   /api/appointments/slots/create    - Create slots (admin)
```

### Reviews
```
POST   /api/reviews/create              - Submit review
GET    /api/reviews/shop/:shopSlug      - Get public reviews
GET    /api/reviews/my-reviews          - Get my reviews
POST   /api/reviews/:reviewId/helpful   - Mark helpful
PUT    /api/reviews/:reviewId/approve   - Approve (admin)
PUT    /api/reviews/:reviewId/reject    - Reject (admin)
```

### Admin
```
GET    /api/admin/dashboard             - Get metrics
GET    /api/admin/tasks                 - Get tasks
PUT    /api/admin/tasks/:taskId/complete - Mark complete
GET    /api/admin/orders                - Get recent orders
GET    /api/admin/appointments          - Get upcoming
GET    /api/admin/customers             - Get customer list
PUT    /api/admin/customers/:customerId - Update customer
```

## Getting Started

### Prerequisites
- Node.js 16+
- npm or yarn
- Supabase project
- Google Gemini API key
- Sarvam API key (optional, for non-English language audio)

### Installation

1. **Clone and Install**
```bash
cd backend && npm install
cd ../frontend && npm install
```

2. **Setup Environment**
Create `.env` files in both directories (see IMPLEMENTATION_GUIDE.md)

3. **Database Migration**
Run `backend/database-schema-complete.sql` in Supabase

4. **Start Development**
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

5. **Access Application**
- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api
- Health check: http://localhost:4000/health

### Documentation
- **IMPLEMENTATION_GUIDE.md** - Complete setup walkthrough (9 phases)
- **IMPLEMENTATION_COMPLETE.md** - What's been implemented
- **kirana-storefront-builder-spec.md** - Original specification

- `order-tracker`
- `map-embed`
- `upload-gallery`

## 1) Database Setup

Run [supabase-schema.sql](supabase-schema.sql) in your Supabase SQL editor.

Important: if you created the table earlier, run the latest schema again so new columns
(`theme`, `hero_image_url`, `site_features`, `site_pages`, `site_plan`) are added.

## 2) Environment Setup

Create:

- [frontend/.env](frontend/.env) from [frontend/.env.example](frontend/.env.example)
- [backend/.env](backend/.env) from [backend/.env.example](backend/.env.example)

Required keys:

- Supabase URL + anon key (frontend)
- Supabase URL + service role key (backend)
- Gemini API key (backend)
- Groq API key (backend, optional fallback when Gemini is busy)
- Pexels API key (backend, optional but recommended for better relevant images)

## 3) Run Locally

Terminal 1:

- cd backend
- npm install
- npm run dev

Terminal 2:

- cd frontend
- npm install
- npm run dev

Frontend: http://localhost:5173
Backend: http://localhost:4000

## API Endpoints

- POST /api/shops
- PUT /api/shops/:slug
- GET /api/shops/:slug
- POST /api/completeness
- GET /health

## Notes

- Speech recognition uses the Web Speech API in supported browsers.
- Marathi/Hindi quality can be improved using Sarvam key.
- Gemini key remains on backend only.
- If Gemini is temporarily busy, backend automatically uses a safe extraction fallback.
- If `GROQ_API_KEY` is set, backend uses Groq as AI fallback before deterministic local fallback.
- Website images use Pexels search when `PEXELS_API_KEY` is set; otherwise fallback images are used.
