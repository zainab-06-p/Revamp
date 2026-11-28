/**
 * MAIN SERVER INTEGRATION
 * How to integrate all the new routes into your Express backend
 */

// ============================================================================
// backend/server.js - Updated
// ============================================================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Import route modules
const shopsRouter = require('./routes/shops');
const authRouter = require('./routes/auth');      // New
const ordersRouter = require('./routes/orders');  // New
const appointmentsRouter = require('./routes/appointments'); // New
const reviewsRouter = require('./routes/reviews'); // New
const adminRouter = require('./routes/admin'); // New

const app = express();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security headers
app.use(helmet());

// CORS configuration - Allow all origins for now
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ============================================================================
// ROUTES
// ============================================================================

// Existing routes
app.use('/api/shops', shopsRouter);

// New integrated routes
app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/admin', adminRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);

  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation error',
      details: err.message
    });
  }

  // Authentication errors
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Default error
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================================================
// SERVER START
// ============================================================================

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📍 Frontend: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
  console.log(`🗄️  Database: ${process.env.SUPABASE_URL?.split('/').pop()}`);
});




// ============================================================================
// DETAILED FILE STRUCTURE FOR NEW ROUTES
// ============================================================================

/**
 * backend/routes/auth.js
 * 
 * Contains:
 * - POST /api/auth/register
 * - POST /api/auth/login
 * - POST /api/auth/logout
 * - POST /api/auth/refresh-token
 * - POST /api/auth/forgot-password
 * - POST /api/auth/reset-password
 */

/**
 * backend/routes/orders.js
 * 
 * Contains:
 * - POST /api/orders - Create new order
 * - GET /api/orders/:order_id - Get order details
 * - GET /api/orders - List orders (with filters)
 * - POST /api/orders/:order_id/cancel - Cancel order
 * - PUT /api/orders/:order_id/status - Update status (admin)
 * - POST /api/orders/payment-link - Generate payment link
 * - POST /webhooks/razorpay - Payment confirmation webhook
 */

/**
 * backend/routes/appointments.js
 * 
 * Contains:
 * - GET /api/appointments/available-slots - Get available slots
 * - POST /api/appointments/book - Book appointment
 * - GET /api/appointments/my-appointments - List my appointments
 * - POST /api/appointments/:id/cancel - Cancel appointment
 * - GET /api/appointments/:id/confirmation - Get confirmation
 * - POST /api/appointments/send-reminder - Send SMS reminder
 */

/**
 * backend/routes/reviews.js
 * 
 * Contains:
 * - POST /api/reviews - Submit review
 * - GET /api/reviews - Get reviews (with pagination)
 * - GET /api/reviews/:id - Get single review
 * - POST /api/reviews/:id/helpful - Mark as helpful
 * - PUT /api/reviews/:id - Edit review (owner)
 * - DELETE /api/reviews/:id - Delete review (owner/admin)
 * - POST /api/admin/reviews/:id/approve - Approve review
 */

/**
 * backend/routes/admin.js
 * 
 * Contains:
 * - GET /api/admin/dashboard - Admin dashboard
 * - GET /api/admin/tasks - List admin tasks
 * - POST /api/admin/tasks/:id/complete - Complete task
 * - GET /api/admin/orders - List all orders
 * - GET /api/admin/customers - List customers
 * - GET /api/admin/analytics - Analytics and reports
 */

// ============================================================================
// ENVIRONMENT VARIABLES (.env)
// ============================================================================

/**
Required environment variables:

PORT=4000
NODE_ENV=development

# Frontend
FRONTEND_URL=http://localhost:5173

# Database
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-key

# Authentication
JWT_SECRET=your-secret-key-min-32-chars

# Payment (Optional)
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret

# SMS (Optional)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE=+1234567890

# Email (Optional)
SENDGRID_API_KEY=your-sendgrid-api-key

# AI/Image APIs
GEMINI_API_KEY=your-gemini-key
PEXELS_API_KEY=your-pexels-key
SARVAM_API_KEY=your-sarvam-key
*/

// ============================================================================
// PACKAGE.JSON DEPENDENCIES
// ============================================================================

/**
Add these to your package.json:

{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "@supabase/supabase-js": "^2.38.0",
    "@google/generative-ai": "^0.3.0",
    "dotenv": "^16.3.1",
    "jsonwebtoken": "^9.1.0",
    "bcrypt": "^5.1.0",
    "node-cron": "^3.0.2",
    "node-fetch": "^3.3.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
*/

// ============================================================================
// HELPER FUNCTIONS / UTILITIES
// ============================================================================

/**
 * backend/utils/notifications.js
 * Helper functions for sending notifications
 */

const twilio = require('twilio');
const sgMail = require('@sendgrid/mail');

function initNotifications() {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

async function sendSMS(phone, message) {
  try {
    if (!process.env.TWILIO_ACCOUNT_SID) {
      console.warn('SMS not configured');
      return;
    }

    const client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE,
      to: phone
    });

    console.log(`SMS sent to ${phone}`);
  } catch (error) {
    console.error('SMS error:', error);
  }
}

async function sendEmail(to, subject, html) {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.warn('Email not configured');
      return;
    }

    await sgMail.send({
      to,
      from: process.env.MAIL_FROM || 'noreply@example.com',
      subject,
      html
    });

    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Email error:', error);
  }
}

module.exports = { sendSMS, sendEmail, initNotifications };




// ============================================================================
// SCHEDULED TASKS / CRON JOBS
// ============================================================================

/**
 * backend/services/scheduler.js
 * Run periodic tasks like appointment reminders, order status updates, etc.
 */

const cron = require('node-cron');
const { sendSMS, sendEmail } = require('../utils/notifications');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

function initScheduler() {
  // Send appointment reminders (24 hours before)
  cron.schedule('0 9 * * *', async () => {
    console.log('Running appointment reminder job...');
    
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const { data: appointments } = await supabase
      .from('appointments')
      .select('a.*, c.customer_phone, s.date, s.time_start', {
        count: 'exact'
      })
      .rightJoin('appointment_slots', 's', 'a.slot_id', 's.id')
      .rightJoin('customers', 'c', 'a.customer_id', 'c.id')
      .eq('s.date', tomorrowStr)
      .eq('a.status', 'confirmed');

    for (const apt of appointments || []) {
      await sendSMS(
        apt.customer_phone,
        `Reminder: You have an appointment tomorrow at ${apt.time_start}. Reply CANCEL to cancel.`
      );
    }
  });

  // Auto-update order status (mark as ready after 30 mins in "processing")
  cron.schedule('*/5 * * * *', async () => {
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);

    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .eq('status', 'processing')
      .lt('updated_at', thirtyMinsAgo);

    for (const order of orders || []) {
      // Only auto-update if no manual intervention needed
      if (!order.special_instructions?.includes('manual')) {
        await supabase
          .from('orders')
          .update({ status: 'ready' })
          .eq('id', order.id);

        // Notify customer
        await sendSMS(
          order.customer_phone,
          `Your order ${order.order_number} is ready for pickup!`
        );
      }
    }
  });

  console.log('✅ Scheduler initialized');
}

module.exports = { initScheduler };




// ============================================================================
// TESTING - API EXAMPLES
// ============================================================================

/**
 * Test these endpoints using curl or Postman
 */

// Register
/*
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-pharmacy",
    "email": "user@example.com",
    "password": "password123",
    "name": "Raj Kumar",
    "phone": "9876543210"
  }'
*/

// Login
/*
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-pharmacy",
    "email": "user@example.com",
    "password": "password123"
  }'
*/

// Create Order
/*
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-restaurant",
    "customer_name": "Raj Kumar",
    "customer_phone": "9876543210",
    "items": [
      {"name": "Biryani", "quantity": 2, "price": 250}
    ],
    "total_amount": 500,
    "delivery_address": "123 Main St",
    "special_instructions": "Extra spice"
  }'
*/

// Get Available Appointments
/*
curl -X GET "http://localhost:4000/api/appointments/available-slots?shop_slug=my-clinic&date=2026-04-12&service_type=consultation"
*/

// Book Appointment
/*
curl -X POST http://localhost:4000/api/appointments/book \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-clinic",
    "slot_id": "slot-uuid",
    "customer_name": "Raj Kumar",
    "customer_phone": "9876543210",
    "notes": "I have allergies to..."
  }'
*/

// Submit Review
/*
curl -X POST http://localhost:4000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "shop_slug": "my-pharmacy",
    "customer_name": "Raj Kumar",
    "rating": 5,
    "title": "Excellent service",
    "content": "Very helpful staff"
  }'
*/

module.exports = { /* ... */ };
