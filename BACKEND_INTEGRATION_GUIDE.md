# Backend Integration Guide for Dynamic Pages

## Overview
Dynamic pages need backend APIs to handle user interactions, data persistence, and business logic. Here's the complete architecture.

---

## 1. DATABASE SCHEMA EXTENSIONS

### Authentication & Users
```sql
-- Customer/User Authentication
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  email TEXT NOT NULL,
  phone TEXT,
  password_hash TEXT,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'customer', -- 'customer', 'admin', 'staff'
  status TEXT DEFAULT 'active', -- 'active', 'inactive', 'banned'
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(shop_slug, email)
);

-- Session/JWT tokens
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  token TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Orders & Order Tracking
```sql
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  customer_id UUID REFERENCES customers(id),
  order_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, confirmed, processing, ready, out-for-delivery, delivered, cancelled
  items JSONB NOT NULL, -- [{name, quantity, price, custom_options}]
  total_amount DECIMAL NOT NULL,
  payment_status TEXT DEFAULT 'pending', -- pending, paid, failed, refunded
  delivery_address TEXT,
  special_instructions TEXT,
  estimated_delivery_time TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  message TEXT,
  timestamp TIMESTAMP DEFAULT NOW()
);
```

### Appointments & Scheduling
```sql
CREATE TABLE IF NOT EXISTS appointment_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  date DATE NOT NULL,
  time_start TIME NOT NULL,
  time_end TIME NOT NULL,
  service_type TEXT NOT NULL, -- 'consultation', 'haircut', 'facial', etc.
  provider_name TEXT, -- doctor/stylist name
  max_capacity INT DEFAULT 1,
  booked_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(shop_slug, date, time_start, service_type)
);

CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  slot_id UUID NOT NULL REFERENCES appointment_slots(id),
  customer_id UUID NOT NULL REFERENCES customers(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  service_type TEXT NOT NULL,
  status TEXT DEFAULT 'confirmed', -- confirmed, completed, cancelled, no-show
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Reviews & Testimonials
```sql
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  customer_id UUID REFERENCES customers(id),
  customer_name TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  content TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected, spam
  helpful_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Inventory & Products
```sql
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  name TEXT NOT NULL,
  category TEXT,
  description TEXT,
  price DECIMAL NOT NULL,
  currency TEXT DEFAULT 'INR',
  stock_quantity INT DEFAULT 0,
  sku TEXT,
  image_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  title TEXT,
  image_url TEXT NOT NULL,
  category TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Admin Workflow
```sql
CREATE TABLE IF NOT EXISTS admin_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_slug TEXT NOT NULL REFERENCES public.shops(slug),
  task_type TEXT NOT NULL, -- 'order_confirmation', 'refund_request', 'appointment_reminder'
  reference_id UUID, -- order_id, appointment_id, etc.
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending, completed, acknowledged
  priority TEXT DEFAULT 'normal', -- low, normal, high, urgent
  assigned_to TEXT, -- staff member name
  due_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 2. BACKEND API ENDPOINTS

### Authentication API

#### POST /api/auth/register
```json
// Request
{
  "shop_slug": "my-pharmacy",
  "email": "customer@example.com",
  "password": "secure_password",
  "name": "Raj Kumar",
  "phone": "9876543210"
}

// Response (201 Created)
{
  "success": true,
  "customer_id": "uuid",
  "token": "jwt_token_here",
  "expires_in": 2592000, // 30 days
  "customer": {
    "id": "uuid",
    "name": "Raj Kumar",
    "email": "customer@example.com",
    "role": "customer"
  }
}
```

#### POST /api/auth/login
```json
// Request
{
  "shop_slug": "my-pharmacy",
  "email": "customer@example.com",
  "password": "secure_password"
}

// Response (200 OK)
{
  "success": true,
  "token": "jwt_token_here",
  "expires_in": 2592000,
  "customer": {...}
}
```

#### POST /api/auth/logout
```json
// Request Header
Authorization: Bearer jwt_token_here

// Response (200 OK)
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Orders API

#### POST /api/orders
```json
// Request
{
  "shop_slug": "my-restaurant",
  "customer_id": "optional-if-logged-in",
  "customer_name": "Raj Kumar",
  "customer_phone": "9876543210",
  "items": [
    {
      "product_id": "uuid",
      "name": "Biryani",
      "quantity": 2,
      "price": 250,
      "custom_options": {"spice_level": "medium"}
    }
  ],
  "total_amount": 500,
  "delivery_address": "123 Main St, Delhi",
  "special_instructions": "Extra mint chutney",
  "delivery_type": "delivery|pickup" // or "dine-in" for restaurants
}

// Response (201 Created)
{
  "success": true,
  "order": {
    "id": "order-uuid",
    "order_number": "ORD-20260410-001",
    "status": "confirmed",
    "tracking_url": "https://site.com/orders/order-uuid/track",
    "estimated_delivery": "2026-04-10T19:30:00"
  }
}
```

#### GET /api/orders/:order_id
```json
// Response
{
  "order": {
    "id": "order-uuid",
    "order_number": "ORD-20260410-001",
    "status": "out-for-delivery",
    "items": [...],
    "tracking_history": [
      {"status": "confirmed", "timestamp": "...", "message": "Order confirmed"},
      {"status": "processing", "timestamp": "...", "message": "Being prepared"},
      {"status": "ready", "timestamp": "...", "message": "Ready for delivery"},
      {"status": "out-for-delivery", "timestamp": "...", "message": "On the way"}
    ],
    "current_location": {"lat": 28.7041, "lng": 77.1025},
    "estimated_delivery": "2026-04-10T19:30:00"
  }
}
```

#### POST /api/orders/:order_id/cancel
```json
// Request
{
  "reason": "Optional cancellation reason"
}

// Response
{
  "success": true,
  "message": "Order cancelled successfully",
  "refund_amount": 500,
  "refund_status": "processing"
}
```

### Appointments API

#### GET /api/appointments/available-slots
```json
// Request params
?shop_slug=my-clinic&date=2026-04-12&service_type=consultation

// Response
{
  "available_slots": [
    {"slot_id": "uuid", "time": "09:00", "provider": "Dr. Sharma"},
    {"slot_id": "uuid", "time": "09:30", "provider": "Dr. Sharma"},
    {"slot_id": "uuid", "time": "10:00", "provider": "Dr. Patel"}
  ]
}
```

#### POST /api/appointments/book
```json
// Request
{
  "shop_slug": "my-clinic",
  "slot_id": "slot-uuid",
  "customer_name": "Raj Kumar",
  "customer_phone": "9876543210",
  "customer_id": "optional",
  "notes": "I have medical history of..."
}

// Response (201 Created)
{
  "success": true,
  "appointment": {
    "id": "apt-uuid",
    "appointment_number": "APT-20260412-001",
    "date": "2026-04-12",
    "time": "09:00",
    "service_type": "consultation",
    "provider": "Dr. Sharma",
    "confirmation_token": "confirm-token-for-sms",
    "message": "Appointment confirmed! You'll receive an SMS reminder 24 hours before."
  }
}
```

#### GET /api/appointments/my-appointments
```json
// Request Header
Authorization: Bearer jwt_token

// Response
{
  "appointments": [
    {
      "id": "apt-uuid",
      "date": "2026-04-12",
      "time": "09:00",
      "service_type": "Haircut",
      "provider": "Priya Singh",
      "status": "confirmed",
      "can_cancel_until": "2026-04-11T09:00:00"
    }
  ]
}
```

#### POST /api/appointments/:appointment_id/cancel
```json
// Response
{
  "success": true,
  "message": "Appointment cancelled",
  "cancellation_policy": "No refund required for free booking"
}
```

### Reviews API

#### POST /api/reviews
```json
// Request
{
  "shop_slug": "my-pharmacy",
  "customer_id": "optional",
  "customer_name": "Raj Kumar",
  "rating": 5,
  "title": "Excellent service",
  "content": "Very helpful staff, good medicines selection",
  "order_id": "optional-linked-order"
}

// Response (201 Created)
{
  "success": true,
  "message": "Review submitted for moderation",
  "review": {
    "id": "review-uuid",
    "status": "pending"
  }
}
```

#### GET /api/reviews
```json
// Request params
?shop_slug=my-pharmacy&limit=10&status=approved

// Response
{
  "reviews": [
    {
      "id": "review-uuid",
      "customer_name": "Raj Kumar",
      "rating": 5,
      "title": "Excellent service",
      "content": "...",
      "helpful_count": 15,
      "created_at": "2026-03-15T10:30:00"
    }
  ],
  "average_rating": 4.8,
  "total_reviews": 142
}
```

#### POST /api/reviews/:review_id/helpful
```json
// Request
{
  "helpful": true // or false
}

// Response
{
  "success": true,
  "helpful_count": 16
}
```

### Admin API

#### GET /api/admin/dashboard
```json
// Request Header
Authorization: Bearer admin_jwt_token

// Response
{
  "dashboard": {
    "today_orders": 15,
    "pending_orders": 3,
    "pending_appointments": 2,
    "pending_reviews": 5,
    "pending_tasks": [
      {
        "id": "task-uuid",
        "type": "order_confirmation",
        "title": "ORD-20260410-001 needs confirmation",
        "priority": "high",
        "created_at": "2026-04-10T10:00:00"
      }
    ]
  }
}
```

#### POST /api/admin/tasks/:task_id/complete
```json
// Request
{
  "notes": "Order has been processed successfully"
}

// Response
{
  "success": true,
  "task": {
    "id": "task-uuid",
    "status": "completed"
  }
}
```

---

## 3. AUTHENTICATION & SESSION FLOW

### JWT Token Strategy
```javascript
// Backend implementation
const jwt = require('jsonwebtoken');

function generateToken(customerId, shopSlug) {
  return jwt.sign(
    {
      sub: customerId,
      shop: shopSlug,
      type: 'customer',
      iat: Date.now()
    },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
}

// Middleware to verify token
async function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.customer_id = decoded.sub;
    req.shop_slug = decoded.shop;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid token' });
  }
}
```

### Browser Storage Pattern
```javascript
// Frontend (React)
// Save token after login
localStorage.setItem('auth_token', response.token);
localStorage.setItem('shop_slug', response.shop_slug);

// Use in API calls
async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('auth_token');
  const shopSlug = localStorage.getItem('shop_slug');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
  
  const response = await fetch(
    `${BACKEND_URL}${endpoint}`,
    {
      ...options,
      headers: { ...headers, ...options.headers }
    }
  );
  
  if (response.status === 401) {
    // Token expired, redirect to login
    localStorage.removeItem('auth_token');
    window.location.href = `${shopSlug}/login`;
  }
  
  return response.json();
}

// Logout
function logout() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('shop_slug');
  window.location.href = `${shopSlug}/login`;
}
```

---

## 4. FRONTEND INTEGRATION PATTERNS

### Login Page Component
```jsx
// pages/LoginPage.jsx
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function LoginPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  async function handleLogin(email, password) {
    setLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shop_slug: slug, email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setError(data.error || 'Login failed');
        return;
      }
      
      // Save token and redirect
      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('shop_slug', slug);
      navigate(`/shops/${slug}/dashboard`);
      
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }
  
  return (
    // Login form JSX...
  );
}
```

### Order Tracking Component
```jsx
// components/OrderTracker.jsx
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function OrderTracker() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchOrder() {
      const response = await fetch(`${BACKEND_URL}/api/orders/${orderId}`);
      const data = await response.json();
      setOrder(data.order);
      setLoading(false);
    }
    
    // Poll every 10 seconds for updates
    fetchOrder();
    const interval = setInterval(fetchOrder, 10000);
    return () => clearInterval(interval);
  }, [orderId]);
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div className="order-tracker">
      <h2>Order {order.order_number}</h2>
      
      {/* Status Timeline */}
      <div className="timeline">
        {order.tracking_history.map((event, i) => (
          <div key={i} className={`status-item ${order.status === event.status ? 'active' : 'completed'}`}>
            <div className="status-dot"></div>
            <div className="status-info">
              <p className="status-name">{event.status}</p>
              <p className="status-time">{new Date(event.timestamp).toLocaleString()}</p>
              <p className="status-message">{event.message}</p>
            </div>
          </div>
        ))}
      </div>
      
      {/* Estimated Delivery */}
      <div className="delivery-info">
        <p>📦 Estimated Delivery: {new Date(order.estimated_delivery).toLocaleString()}</p>
      </div>
      
      {/* Cancel Button */}
      {order.status === 'pending' && (
        <button onClick={() => cancelOrder(order.id)}>Cancel Order</button>
      )}
    </div>
  );
}
```

### Appointment Booking Component
```jsx
// components/AppointmentBooking.jsx
import { useState } from 'react';
import { Calendar, Clock } from 'lucide-react';

export default function AppointmentBooking() {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  
  async function handleDateSelect(date) {
    setSelectedDate(date);
    setLoading(true);
    
    const response = await fetch(
      `${BACKEND_URL}/api/appointments/available-slots?` +
      `shop_slug=${shopSlug}&date=${date}&service_type=consultation`
    );
    
    const data = await response.json();
    setSlots(data.available_slots);
    setLoading(false);
  }
  
  async function handleBookAppointment() {
    const response = await fetch(`${BACKEND_URL}/api/appointments/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        shop_slug: shopSlug,
        slot_id: selectedSlot.slot_id,
        customer_name: formData.name,
        customer_phone: formData.phone,
        notes: formData.notes
      })
    });
    
    const data = await response.json();
    
    if (response.ok) {
      alert(`Appointment confirmed! ${data.appointment.appointment_number}`);
      // Redirect to confirmation page
    }
  }
  
  return (
    <div className="appointment-booking">
      {/* Calendar Picker */}
      <div className="date-picker">
        <Calendar />
        <input type="date" onChange={(e) => handleDateSelect(e.target.value)} />
      </div>
      
      {/* Slot Selection */}
      <div className="slots-grid">
        {slots.map(slot => (
          <button
            key={slot.slot_id}
            onClick={() => setSelectedSlot(slot)}
            className={`slot-card ${selectedSlot?.slot_id === slot.slot_id ? 'selected' : ''}`}
          >
            <Clock /> {slot.time}
            <p className="provider">{slot.provider}</p>
          </button>
        ))}
      </div>
      
      {/* Book Button */}
      <button onClick={handleBookAppointment} className="btn-primary">
        Confirm Appointment
      </button>
    </div>
  );
}
```

---

## 5. DATA FLOW EXAMPLE: RESTAURANT ORDER

```
User Journey → API Calls → Database Updates
==========================================

1. USER SELECTS ITEMS
   └─ Frontend stores in cart state

2. USER CLICKS "ORDER NOW"
   ├─ Frontend validates: items, address, payment method
   └─ Sends POST /api/orders

3. BACKEND RECEIVES ORDER
   ├─ Creates order record in database
   ├─ Reduces product stock
   ├─ Creates order_tracking entry: "pending"
   ├─ Creates admin_task: "Order confirmation needed"
   └─ Returns order_number & tracking_url

4. FRONTEND DISPLAYS CONFIRMATION
   ├─ Shows order_number
   ├─ Provides tracking URL
   └─ Starts polling GET /api/orders/:order_id

5. ADMIN RECEIVES NOTIFICATION
   ├─ Dashboard shows pending task
   ├─ Reviews order details
   └─ Clicks "Confirm & Start Preparation"

6. BACKEND UPDATES ORDER
   ├─ Updates order status: "processing"
   ├─ Adds tracking event: "Order received, preparing..."
   ├─ Marks admin task as "completed"
   └─ Sends SMS to customer

7. FRONTEND UPDATES IN REAL-TIME
   ├─ Status changes on order tracking page
   ├─ Shows live progress bar
   └─ Updates estimated delivery time

8. ADMIN MARKS AS READY
   ├─ Updates status: "ready"
   ├─ Sends SMS: "Your order is ready for pickup"
   └─ Creates delivery_personnel_task (if delivery)

9. DELIVERY PERSON PICKS UP
   ├─ Scans order QR code via app
   ├─ Status: "out-for-delivery"
   ├─ GPS location sent to customer
   └─ Real-time tracking on map

10. CUSTOMER RECEIVES ORDER
    ├─ Admin marks: "delivered"
    ├─ Sends satisfaction survey
    ├─ Requests review after 1 hour
    └─ Order complete
```

---

## 6. PAYMENT INTEGRATION

### Razorpay Integration
```javascript
// Backend endpoint
app.post('/api/orders/payment-link', authenticateToken, async (req, res) => {
  const { orderId, amount } = req.body;
  
  const response = await fetch('https://api.razorpay.com/v1/payment_links', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: amount * 100, // in paise
      currency: 'INR',
      accept_partial: false,
      first_min_partial_amount: 0,
      reference_id: orderId,
      description: `Order ${orderId}`,
      customer_notify: 1,
      notify: {
        sms: true,
        email: true
      },
      reminder_enable: true,
      notes: {
        shop_slug: req.shop_slug
      },
      callback_url: `${FRONTEND_URL}/orders/${orderId}/payment-success`,
      callback_method: 'get'
    })
  });
  
  const paymentLink = await response.json();
  
  res.json({
    payment_link: paymentLink.short_url,
    payment_id: paymentLink.id
  });
});

// Webhook for payment success
app.post('/webhooks/razorpay', async (req, res) => {
  const { payment_link_id, status } = req.body;
  
  if (status === 'issued') { // Payment successful
    // Update order payment_status to 'paid'
    // Create admin task: "Process payment"
  }
  
  res.json({ received: true });
});
```

---

## 7. NOTIFICATION SYSTEM

### SMS & Email Notifications
```javascript
// SMS via Twilio
async function sendOrderUpdateSMS(phone, orderNumber, status) {
  await twilio.messages.create({
    body: `Your order ${orderNumber} status: ${status}. Track: ${trackingUrl}`,
    from: process.env.TWILIO_PHONE,
    to: phone
  });
}

// Email via SendGrid
async function sendAppointmentConfirmation(email, appointment) {
  await sgMail.send({
    to: email,
    from: 'no-reply@example.com',
    subject: `Appointment Confirmed - ${appointment.appointment_number}`,
    html: `
      <h2>Your appointment is confirmed</h2>
      <p>Date: ${appointment.date}</p>
      <p>Time: ${appointment.time}</p>
      <p>Service: ${appointment.service_type}</p>
      <p>Provider: ${appointment.provider}</p>
    `
  });
}

// In-app notifications
async function notifyCustomer(customerId, message, action_url) {
  // Store in notifications table
  // WebSocket push to connected clients
}
```

---

## 8. IMPLEMENTATION PLAN

### Phase 1: Core Auth & Orders
- [ ] Implement registration/login endpoints
- [ ] Create JWT middleware
- [ ] Build orders API (create, fetch, cancel)
- [ ] Add order tracking with status updates
- [ ] Frontend login and order placement UI

### Phase 2: Appointments & Reviews
- [ ] Build appointment slot management
- [ ] Implement appointment booking API
- [ ] Add reviews submission and display
- [ ] Build appointment reminder system

### Phase 3: Admin & Notifications
- [ ] Create admin dashboard API
- [ ] Implement task management
- [ ] Add SMS/email notifications
- [ ] Build real-time updates with WebSockets

### Phase 4: Advanced Features
- [ ] Payment gateway integration
- [ ] Inventory management
- [ ] Staff scheduling
- [ ] Analytics & reporting

---

## 9. SECURITY CONSIDERATIONS

✅ Always validate and sanitize input (SQL injection, XSS prevention)
✅ Use HTTPS for all API calls
✅ Hash passwords with bcrypt (salt rounds: 10+)
✅ Rate limit auth endpoints (max 5 attempts per minute)
✅ Implement CORS properly
✅ Validate JWT tokens server-side
✅ Never store sensitive data in localStorage (consider httpOnly cookies)
✅ Use environment variables for secrets
✅ Add CSRF tokens for state-changing operations
✅ Log all admin actions for audit trail
✅ Sanitize all output to prevent XSS
✅ Validate file uploads (size, type, scan for malware)
