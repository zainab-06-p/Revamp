# Complete Backend Integration Reference

## Overview
This guide shows how logging in, ordering, appointments, reviews, and admin functions integrate between frontend, backend APIs, and database.

---

## 🏗️ ARCHITECTURE LAYERS

```
┌─────────────────────────────────────────────────────┐
│           REACT FRONTEND (pages/components)        │
│   LoginPage, OrderCheckout, AppointmentBooking    │
└──────────────────────┬──────────────────────────────┘
                       │
                       ↓ HTTP Requests
┌─────────────────────────────────────────────────────┐
│         EXPRESS BACKEND (Node.js APIs)            │
│   auth routes, orders routes, appointments       │
└──────────────────────┬──────────────────────────────┘
                       │
                       ↓ SQL Queries
┌─────────────────────────────────────────────────────┐
│      SUPABASE POSTGRES DATABASE                    │
│  customers, orders, appointments, reviews tables  │
└─────────────────────────────────────────────────────┘
```

---

## 📋 QUICK FLOWS

### 1. USER REGISTRATION/LOGIN FLOW

```
User Form Input
    ↓
LoginPage.jsx (React component)
    ↓ calls
authService.login(email, password)
    ↓ calls
apiClient.post('/api/auth/login', data)
    ↓ HTTP POST
Express backend: POST /api/auth/login
    ↓ validates
Checks customers table for matching email
    ↓ validates
Compares password hash with bcrypt
    ↓ generates
JWT token valid for 30 days
    ↓ stores
Session in sessions table
    ↓ returns
{ token, customer_data }
    ↓
Frontend stores: localStorage.setItem('auth_token', token)
    ↓
Redirects to /dashboard with token in header
```

### 2. ORDER CREATION FLOW

```
User Adds Items → Cart State
    ↓
User Clicks "Place Order"
    ↓
OrderCheckoutPage validates form
    ↓
orderService.createOrder({items, address, customer_info})
    ↓
POST /api/orders → Express backend
    ↓
Backend SQL operations:
  1. INSERT into orders table → creates record
  2. INSERT into order_tracking table → "pending" status
  3. INSERT into admin_tasks table → "Order confirmation needed"
    ↓
Backend returns:
  {
    order_id: "uuid",
    order_number: "ORD-20260410-001",
    tracking_url: "http://site.com/orders/uuid/track"
  }
    ↓
Frontend navigates to /orders/uuid/track
    ↓
pollOrderStatus() starts polling GET /api/orders/uuid every 10 sec
    ↓
Real-time status updates appear on page
```

### 3. APPOINTMENT BOOKING FLOW

```
User Selects Date
    ↓
AppointmentBookingPage calls
appointmentService.getAvailableSlots(date)
    ↓
GET /api/appointments/available-slots?date=2026-04-12
    ↓
Backend queries appointment_slots table
    ↓
Filters: date matches, booked_count < max_capacity
    ↓
Returns: [
  {slot_id, time: "09:00", provider: "Dr. Sharma"},
  {slot_id, time: "09:30", provider: "Dr. Sharma"},
  ...
]
    ↓
User selects slot and fills form
    ↓
bookAppointment() call
    ↓
POST /api/appointments/book
    ↓
Backend operations:
  1. Fetch slot details from appointment_slots
  2. Check capacity (booked_count < max_capacity)
  3. INSERT into appointments table
  4. UPDATE appointment_slots SET booked_count = booked_count + 1
  5. INSERT into admin_tasks: "Appointment reminder"
    ↓
Returns: confirmation with appointment_number
    ↓
SMS sent to customer: "Appointment confirmed"
```

### 4. REVIEW SUBMISSION FLOW

```
User Leaves Review
    ↓
ReviewPage.jsx form
    ↓
submitReview({name, rating, title, content})
    ↓
POST /api/reviews
    ↓
Backend:
  1. INSERT into reviews table with status='pending'
  2. INSERT into admin_tasks: "Review moderation"
    ↓
Returns: {status: 'pending', message: 'submitted for moderation'}
    ↓
Admin views on dashboard:
  - Sees "5 pending reviews"
  - Clicks task to review content
  - Approves or rejects
    ↓
If approved:
  1. UPDATE reviews SET status='approved'
  2. Appears in GET /api/reviews (approved only)
```

### 5. ADMIN WORKFLOW

```
Admin logs in with admin role
    ↓
AdminDashboard page loads
    ↓
GET /api/admin/dashboard?shop_slug=my-restaurant
    ↓
Backend queries:
  - count(orders) where created_at > today
  - count(orders) where status='pending'
  - count(appointments) where status='confirmed'
  - count(reviews) where status='pending'
    ↓
Shows dashboard with pending tasks:
  [
    {type: 'order_confirmation', title: 'ORD-001', priority: 'high'},
    {type: 'review_moderation', title: 'New 5-star review'},
    {type: 'appointment_reminder', title: 'Send reminder SMS'}
  ]
    ↓
Admin clicks task → Shows details
    ↓
Admin clicks "Confirm" or "Complete"
    ↓
POST /api/admin/tasks/:id/complete
    ↓
Backend:
  1. UPDATE admin_tasks SET status='completed'
  2. If order_confirmation:
     - UPDATE orders SET status='confirmed'
     - Send SMS to customer
  3. If review_moderation:
     - UPDATE reviews SET status='approved'
```

---

## 📖 FILE ORGANIZATION

```
backend/
├── server.js (main entry point)
├── routes/
│   ├── shops.js (existing)
│   ├── auth.js (NEW) ← login, signup, logout
│   ├── orders.js (NEW) ← create, track, cancel orders
│   ├── appointments.js (NEW) ← book, list appointments
│   ├── reviews.js (NEW) ← submit, display, moderate reviews
│   └── admin.js (NEW) ← dashboard, task management
├── services/
│   ├── scheduler.js (NEW) ← cron jobs for reminders
│   └── notifications.js (NEW) ← SMS, email
├── middleware/
│   ├── auth.js (NEW) ← JWT verification
│   └── errorHandler.js (NEW) ← error handling
└── utils/
    ├── database.js (NEW) ← DB helpers
    └── validators.js (NEW) ← input validation

frontend/
├── pages/
│   ├── LoginPage.jsx (NEW)
│   ├── SignupPage.jsx (NEW)
│   ├── OrderCheckoutPage.jsx (NEW)
│   ├── OrderTrackingPage.jsx (NEW)
│   ├── AppointmentBookingPage.jsx (NEW)
│   ├── MyAppointmentsPage.jsx (NEW)
│   ├── ReviewPage.jsx (NEW)
│   ├── DashboardPage.jsx (NEW)
│   └── AdminDashboardPage.jsx (NEW)
├── services/
│   ├── apiClient.js (NEW) ← HTTP client
│   ├── authService.js (NEW)
│   ├── orderService.js (NEW)
│   ├── appointmentService.js (NEW)
│   ├── reviewService.js (NEW)
│   └── adminService.js (NEW)
├── components/
│   ├── OrderTracker.jsx (NEW)
│   ├── AppointmentSlotPicker.jsx (NEW)
│   ├── ReviewList.jsx (NEW)
│   ├── AdminTaskList.jsx (NEW)
│   └── AuthGuard.jsx (NEW)
└── context/
    └── AuthContext.jsx (NEW) ← global auth state
```

---

## 🗄️ DATABASE TABLE RELATIONSHIPS

```
customers
├─ id (UUID)
├─ shop_slug FK→ shops.slug
├─ email UNIQUE
├─ password_hash
├─ name
├─ role (customer/admin/staff)
└─ created_at

orders
├─ id (UUID)
├─ shop_slug FK→ shops.slug
├─ customer_id FK→ customers.id
├─ order_number UNIQUE
├─ status (pending/confirmed/processing/delivered)
├─ items (JSONB)
├─ total_amount
└─ created_at

order_tracking
├─ id
├─ order_id FK→ orders.id
├─ status
└─ timestamp

appointments
├─ id
├─ shop_slug FK→ shops.slug
├─ slot_id FK→ appointment_slots.id
├─ customer_id FK→ customers.id
├─ status (confirmed/completed/cancelled)
└─ created_at

appointment_slots
├─ id
├─ shop_slug FK→ shops.slug
├─ date
├─ time_start, time_end
├─ max_capacity
└─ booked_count

reviews
├─ id
├─ shop_slug FK→ shops.slug
├─ customer_id FK→ customers.id
├─ rating (1-5)
├─ content
├─ status (pending/approved/rejected)
└─ helpful_count

admin_tasks
├─ id
├─ shop_slug FK→ shops.slug
├─ task_type (order_confirmation/appointment_reminder/review_moderation)
├─ reference_id (points to orders/appointments/reviews)
├─ status (pending/completed)
└─ priority

sessions
├─ id
├─ customer_id FK→ customers.id
├─ token (JWT)
└─ expires_at
```

---

## 🔑 KEY IMPLEMENTATION DETAILS

### Authentication Strategy
- **Frontend**: Stores JWT in `localStorage`
- **Requests**: Include `Authorization: Bearer <token>` header
- **Backend**: Validates token with `authenticate` middleware
- **Expiry**: 30 days (refresh tokens optional for later)

### Real-time Updates
- **Orders**: Poll GET `/api/orders/{id}` every 10 seconds
- **Appointments**: Poll GET `/api/appointments/my-appointments`
- **Future**: WebSockets for instant notifications

### Data Flow Validation
```javascript
Frontend Form
    ↓
Input validation (required fields, formats)
    ↓
API call with data
    ↓
Backend: Type checking + SQL injection prevention
    ↓
Database: Constraints + Unique indexes
    ↓
Response: Only approved fields returned
```

### Error Handling
```javascript
// Frontend catch block
} catch (err) {
  if (err.message.includes('401')) {
    // Token expired → redirect to login
  } else if (err.message.includes('400')) {
    // Validation error → show form error
  } else {
    // Server error → show generic error
  }
}
```

---

## 🚀 IMPLEMENTATION CHECKLIST

### Phase 1: Core Auth
- [ ] Create customers table
- [ ] Create sessions table
- [ ] Implement POST /api/auth/register
- [ ] Implement POST /api/auth/login
- [ ] Create AuthContext in React
- [ ] Create LoginPage & SignupPage
- [ ] Add auth guard middleware

### Phase 2: Orders
- [ ] Create orders & order_tracking tables
- [ ] Implement POST /api/orders (create order)
- [ ] Implement GET /api/orders/:id (get order)
- [ ] Implement OrderTrackingPage with polling
- [ ] Add order cancellation

### Phase 3: Appointments
- [ ] Create appointment_slots & appointments tables
- [ ] Implement GET /api/appointments/available-slots
- [ ] Implement POST /api/appointments/book
- [ ] Create AppointmentBookingPage (calendar + slot picker)
- [ ] Add SMS reminders (cron job)

### Phase 4: Reviews & Admin
- [ ] Create reviews table
- [ ] Implement POST /api/reviews (submit)
- [ ] Implement GET /api/reviews (list)
- [ ] Create admin_tasks table
- [ ] Implement GET /api/admin/dashboard
- [ ] Create AdminDashboardPage

### Phase 5: Advanced
- [ ] Payment gateway (Razorpay)
- [ ] Staff assignment for appointments
- [ ] Inventory management
- [ ] Analytics dashboard
- [ ] WebSocket real-time updates

---

## 📝 TESTING EXAMPLES

### Test User Registration
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-pharmacy",
    "email": "test@example.com",
    "password": "test123",
    "name": "Test User",
    "phone": "9876543210"
  }'
```

### Test Order Creation
```bash
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-restaurant",
    "customer_name": "Raj",
    "customer_phone": "9876543210",
    "items": [{"name": "Biryani", "quantity": 2, "price": 250}],
    "total_amount": 500,
    "delivery_address": "123 Main St"
  }'
```

### Test Appointment Booking
```bash
curl -X POST http://localhost:4000/api/appointments/book \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-clinic",
    "slot_id": "slot-uuid",
    "customer_name": "Raj",
    "customer_phone": "9876543210"
  }'
```

---

## 🔒 Security Checklist

✅ Hash passwords with bcrypt (10+ rounds)
✅ Validate all inputs server-side
✅ Use HTTPS in production
✅ JWT tokens with expiry
✅ Rate limiting on auth endpoints
✅ SQL prepared statements (Supabase handles this)
✅ CORS properly configured
✅ No sensitive data in localStorage
✅ Admin operations require role check
✅ Audit logging for critical operations
✅ Sanitize all output to prevent XSS
✅ CSRF tokens for state-changing operations

---

## 📚 RELATED DOCUMENTATION FILES

1. **BACKEND_INTEGRATION_GUIDE.md** - Full database schema & API specs
2. **SAMPLE_BACKEND_ROUTES.js** - Working Express route implementations
3. **BACKEND_SERVER_SETUP.js** - Server configuration & integration
4. **FRONTEND_INTEGRATION.jsx** - React components & service calls

---

## 💡 KEY TAKEAWAYS

1. **Every dynamic page needs backend storage**: Login needs customers table, orders need orders table, etc.

2. **JWT tokens maintain sessions**: No cookies needed, stateless authentication

3. **Admin tasks manage workflows**: Tasks auto-created, admins complete them, system responds

4. **Polling provides real-time feel**: For orders, poll every 10 sec; for appointments, poll when needed

5. **Notifications keep users informed**: SMS for appointment reminders, order status updates

6. **Database constraints ensure data integrity**: Unique constraints, foreign keys, NOT NULL

7. **Error handling needs to be thoughtful**: Token expiry → redirect to login; validation errors → show in form

---

For more details, see the comprehensive guides in the related documentation files!
