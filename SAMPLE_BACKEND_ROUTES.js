/**
 * SAMPLE BACKEND IMPLEMENTATIONS
 * Real Express.js routes for authentication, orders, appointments, reviews
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const router = express.Router();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Authentication middleware
async function authenticate(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.customer_id = decoded.sub;
    req.shop_slug = decoded.shop;
    req.role = decoded.role;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Admin authorization middleware
function requireAdmin(req, res, next) {
  if (req.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// ============================================================================
// AUTHENTICATION ROUTES
// ============================================================================

router.post('/auth/register', async (req, res) => {
  try {
    const { shop_slug, email, password, name, phone } = req.body;

    // Validate input
    if (!shop_slug || !email || !password || !name) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if email already exists
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('shop_slug', shop_slug)
      .eq('email', email)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Create customer
    const { data: customer, error } = await supabase
      .from('customers')
      .insert([{
        shop_slug,
        email,
        password_hash,
        name,
        phone,
        role: 'customer'
      }])
      .select()
      .single();

    if (error) throw error;

    // Generate JWT token
    const token = jwt.sign(
      {
        sub: customer.id,
        shop: shop_slug,
        role: 'customer',
        email
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      success: true,
      token,
      expires_in: 2592000, // 30 days in seconds
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        role: customer.role
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/auth/login', async (req, res) => {
  try {
    const { shop_slug, email, password } = req.body;

    if (!shop_slug || !email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Fetch customer
    const { data: customer, error } = await supabase
      .from('customers')
      .select('*')
      .eq('shop_slug', shop_slug)
      .eq('email', email)
      .single();

    if (error || !customer) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, customer.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (customer.status === 'inactive') {
      return res.status(403).json({ error: 'Account is inactive' });
    }

    // Generate JWT
    const token = jwt.sign(
      {
        sub: customer.id,
        shop: shop_slug,
        role: customer.role,
        email: customer.email
      },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    // Store session
    await supabase
      .from('sessions')
      .insert([{
        customer_id: customer.id,
        shop_slug,
        token,
        expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      }]);

    res.json({
      success: true,
      token,
      expires_in: 2592000,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        role: customer.role
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/auth/logout', authenticate, async (req, res) => {
  try {
    // Revoke session
    await supabase
      .from('sessions')
      .delete()
      .eq('token', req.headers.authorization?.split(' ')[1]);

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Logout failed' });
  }
});

// ============================================================================
// ORDERS ROUTES
// ============================================================================

router.post('/orders', async (req, res) => {
  try {
    const { 
      shop_slug,
      customer_id,
      customer_name,
      customer_phone,
      items,
      total_amount,
      delivery_address,
      special_instructions,
      delivery_type
    } = req.body;

    // Validate required fields
    if (!shop_slug || !items || !total_amount || !customer_name || !customer_phone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Generate order number
    const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact' })
      .eq('shop_slug', shop_slug)
      .gte('created_at', new Date().toISOString().split('T')[0]);
    
    const order_number = `ORD-${today}-${String((count || 0) + 1).padStart(3, '0')}`;

    // Create order
    const { data: order, error } = await supabase
      .from('orders')
      .insert([{
        shop_slug,
        customer_id,
        order_number,
        status: 'pending',
        items,
        total_amount,
        payment_status: 'pending',
        delivery_address,
        special_instructions,
        estimated_delivery_time: new Date(Date.now() + 45 * 60 * 1000) // 45 min
      }])
      .select()
      .single();

    if (error) throw error;

    // Add tracking entry
    await supabase
      .from('order_tracking')
      .insert([{
        order_id: order.id,
        status: 'pending',
        message: 'Order received. Waiting for confirmation.'
      }]);

    // Create admin task
    await supabase
      .from('admin_tasks')
      .insert([{
        shop_slug,
        task_type: 'order_confirmation',
        reference_id: order.id,
        title: `New Order ${order_number}`,
        description: `${customer_name} ordered for ₹${total_amount}`,
        status: 'pending',
        priority: 'high',
        created_at: new Date()
      }]);

    // Send SMS notification (optional)
    // await sendSMS(customer_phone, `Order confirmed! ${order_number}. Track: ${trackingUrl}`);

    res.status(201).json({
      success: true,
      order: {
        id: order.id,
        order_number,
        status: order.status,
        tracking_url: `${process.env.FRONTEND_URL}/orders/${order.id}/track`,
        estimated_delivery: order.estimated_delivery_time
      }
    });
  } catch (err) {
    console.error('Order creation error:', err);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

router.get('/orders/:order_id', async (req, res) => {
  try {
    const { order_id } = req.params;

    // Fetch order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', order_id)
      .single();

    if (orderError || !order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Fetch tracking history
    const { data: tracking } = await supabase
      .from('order_tracking')
      .select('*')
      .eq('order_id', order_id)
      .order('timestamp', { ascending: true });

    res.json({
      order: {
        id: order.id,
        order_number: order.order_number,
        status: order.status,
        items: order.items,
        total_amount: order.total_amount,
        delivery_address: order.delivery_address,
        created_at: order.created_at,
        tracking_history: tracking,
        estimated_delivery: order.estimated_delivery_time
      }
    });
  } catch (err) {
    console.error('Order fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

router.post('/orders/:order_id/cancel', async (req, res) => {
  try {
    const { order_id } = req.params;
    const { reason } = req.body;

    // Check if order can be cancelled
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('id', order_id)
      .single();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (['delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ error: `Cannot cancel ${order.status} order` });
    }

    // Update order status
    const { data: updated } = await supabase
      .from('orders')
      .update({
        status: 'cancelled',
        payment_status: order.payment_status === 'paid' ? 'refunded' : 'cancelled'
      })
      .eq('id', order_id)
      .select()
      .single();

    // Add tracking entry
    await supabase
      .from('order_tracking')
      .insert([{
        order_id,
        status: 'cancelled',
        message: `Order cancelled. Reason: ${reason || 'Customer request'}`
      }]);

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      refund_amount: updated.payment_status === 'refunded' ? updated.total_amount : 0,
      refund_status: updated.payment_status
    });
  } catch (err) {
    console.error('Order cancellation error:', err);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

// Update order status (admin only)
router.put('/orders/:order_id/status', authenticate, requireAdmin, async (req, res) => {
  try {
    const { order_id } = req.params;
    const { status, notes } = req.body;

    const validStatuses = [
      'pending', 'confirmed', 'processing', 'ready',
      'out-for-delivery', 'delivered', 'cancelled'
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Update order
    const { data: order } = await supabase
      .from('orders')
      .update({ status, updated_at: new Date() })
      .eq('id', order_id)
      .select()
      .single();

    // Add tracking entry
    await supabase
      .from('order_tracking')
      .insert([{
        order_id,
        status,
        message: notes || `Order status updated to ${status}`
      }]);

    // Send notification to customer
    // await notifyCustomer(order.customer_id, `Order ${status}`, trackingUrl);

    res.json({
      success: true,
      order: {
        id: order.id,
        status: order.status,
        updated_at: order.updated_at
      }
    });
  } catch (err) {
    console.error('Order status update error:', err);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// ============================================================================
// APPOINTMENTS ROUTES
// ============================================================================

router.get('/appointments/available-slots', async (req, res) => {
  try {
    const { shop_slug, date, service_type } = req.query;

    if (!shop_slug || !date) {
      return res.status(400).json({ error: 'shop_slug and date required' });
    }

    // Fetch available slots
    const { data: slots } = await supabase
      .from('appointment_slots')
      .select('id, time_start, time_end, service_type, provider_name, max_capacity, booked_count')
      .eq('shop_slug', shop_slug)
      .eq('date', date)
      .eq('service_type', service_type || 'consultation')
      .gt('max_capacity', supabase.raw('booked_count'))
      .order('time_start', { ascending: true });

    const formattedSlots = slots.map(slot => ({
      slot_id: slot.id,
      time: slot.time_start.substring(0, 5), // HH:MM
      provider: slot.provider_name,
      available: slot.max_capacity - slot.booked_count
    }));

    res.json({ available_slots: formattedSlots });
  } catch (err) {
    console.error('Slot fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
});

router.post('/appointments/book', async (req, res) => {
  try {
    const {
      shop_slug,
      slot_id,
      customer_name,
      customer_phone,
      customer_id,
      notes
    } = req.body;

    if (!slot_id || !customer_name || !customer_phone) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Fetch slot details
    const { data: slot } = await supabase
      .from('appointment_slots')
      .select('*')
      .eq('id', slot_id)
      .single();

    if (!slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    // Check availability
    if (slot.booked_count >= slot.max_capacity) {
      return res.status(400).json({ error: 'Slot is fully booked' });
    }

    // Create appointment
    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert([{
        shop_slug,
        slot_id,
        customer_id,
        customer_name,
        customer_phone,
        service_type: slot.service_type,
        status: 'confirmed',
        notes
      }])
      .select()
      .single();

    if (error) throw error;

    // Increment booked count
    await supabase
      .from('appointment_slots')
      .update({ booked_count: slot.booked_count + 1 })
      .eq('id', slot_id);

    // Generate confirmation token
    const confirmToken = jwt.sign(
      { apt_id: appointment.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Create admin task
    await supabase
      .from('admin_tasks')
      .insert([{
        shop_slug,
        task_type: 'appointment_reminder',
        reference_id: appointment.id,
        title: `New Appointment: ${customer_name}`,
        description: `${slot.service_type} with ${slot.provider_name} on ${slot.date} at ${slot.time_start}`,
        status: 'pending',
        priority: 'normal',
        due_at: new Date(new Date(slot.date).getTime() - 24 * 60 * 60 * 1000)
      }]);

    res.status(201).json({
      success: true,
      appointment: {
        id: appointment.id,
        appointment_number: `APT-${Date.now()}`,
        date: slot.date,
        time: slot.time_start.substring(0, 5),
        service_type: slot.service_type,
        provider: slot.provider_name,
        confirmation_token: confirmToken,
        message: 'Appointment confirmed! An SMS reminder will be sent 24 hours before.'
      }
    });
  } catch (err) {
    console.error('Appointment booking error:', err);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

router.get('/appointments/my-appointments', authenticate, async (req, res) => {
  try {
    const { data: appointments } = await supabase
      .from('appointments')
      .select('a.*, s.date, s.time_start, s.time_end, s.provider_name', {
        count: 'exact'
      })
      .rightJoin('appointment_slots', 's', 'a.slot_id', 's.id')
      .eq('a.customer_id', req.customer_id)
      .order('s.date', { ascending: true });

    const formatted = appointments.map(apt => ({
      id: apt.id,
      date: apt.date,
      time: apt.time_start?.substring(0, 5),
      service_type: apt.service_type,
      provider: apt.provider_name,
      status: apt.status,
      can_cancel_until: new Date(new Date(apt.date).getTime() - 24 * 60 * 60 * 1000)
    }));

    res.json({ appointments: formatted });
  } catch (err) {
    console.error('Fetch appointments error:', err);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// ============================================================================
// REVIEWS ROUTES
// ============================================================================

router.post('/reviews', async (req, res) => {
  try {
    const {
      shop_slug,
      customer_id,
      customer_name,
      rating,
      title,
      content,
      order_id
    } = req.body;

    if (!shop_slug || !customer_name || !rating || !content) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Create review
    const { data: review, error } = await supabase
      .from('reviews')
      .insert([{
        shop_slug,
        customer_id,
        customer_name,
        rating,
        title,
        content,
        status: 'pending' // Needs admin approval
      }])
      .select()
      .single();

    if (error) throw error;

    // Create admin task for moderation
    await supabase
      .from('admin_tasks')
      .insert([{
        shop_slug,
        task_type: 'review_moderation',
        reference_id: review.id,
        title: `New Review: ${title}`,
        description: `${customer_name} left a ${rating}-star review`,
        status: 'pending',
        priority: 'low'
      }]);

    res.status(201).json({
      success: true,
      message: 'Review submitted for moderation',
      review: {
        id: review.id,
        status: review.status
      }
    });
  } catch (err) {
    console.error('Review creation error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

router.get('/reviews', async (req, res) => {
  try {
    const { shop_slug, limit = 10, status = 'approved' } = req.query;

    if (!shop_slug) {
      return res.status(400).json({ error: 'shop_slug required' });
    }

    const { data: reviews, count } = await supabase
      .from('reviews')
      .select('*', { count: 'exact' })
      .eq('shop_slug', shop_slug)
      .eq('status', status)
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : 0;

    res.json({
      reviews,
      average_rating: parseFloat(avgRating),
      total_reviews: count
    });
  } catch (err) {
    console.error('Reviews fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

router.post('/reviews/:review_id/helpful', async (req, res) => {
  try {
    const { review_id } = req.params;
    const { helpful } = req.body;

    // Increment helpful count
    const { data: review } = await supabase
      .from('reviews')
      .update({
        helpful_count: supabase.raw(helpful ? 'helpful_count + 1' : 'helpful_count - 1')
      })
      .eq('id', review_id)
      .select('helpful_count')
      .single();

    res.json({
      success: true,
      helpful_count: review.helpful_count
    });
  } catch (err) {
    console.error('Helpful update error:', err);
    res.status(500).json({ error: 'Failed to update helpful count' });
  }
});

// ============================================================================
// ADMIN ROUTES
// ============================================================================

router.get('/admin/dashboard', authenticate, requireAdmin, async (req, res) => {
  try {
    const { shop_slug } = req.query;

    // Fetch today's orders
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const { count: todayOrders } = await supabase
      .from('orders')
      .select('id', { count: 'exact' })
      .eq('shop_slug', shop_slug)
      .gte('created_at', todayStart);

    const { count: pendingOrders } = await supabase
      .from('orders')
      .select('id', { count: 'exact' })
      .eq('shop_slug', shop_slug)
      .eq('status', 'pending');

    const { count: pendingAppointments } = await supabase
      .from('appointments')
      .select('id', { count: 'exact' })
      .eq('shop_slug', shop_slug)
      .eq('status', 'confirmed');

    const { count: pendingReviews } = await supabase
      .from('reviews')
      .select('id', { count: 'exact' })
      .eq('shop_slug', shop_slug)
      .eq('status', 'pending');

    const { data: pendingTasks } = await supabase
      .from('admin_tasks')
      .select('*')
      .eq('shop_slug', shop_slug)
      .eq('status', 'pending')
      .order('priority', { ascending: true })
      .limit(10);

    res.json({
      dashboard: {
        today_orders: todayOrders || 0,
        pending_orders: pendingOrders || 0,
        pending_appointments: pendingAppointments || 0,
        pending_reviews: pendingReviews || 0,
        pending_tasks: pendingTasks || []
      }
    });
  } catch (err) {
    console.error('Dashboard fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

router.post('/admin/tasks/:task_id/complete', authenticate, requireAdmin, async (req, res) => {
  try {
    const { task_id } = req.params;
    const { notes } = req.body;

    const { data: task } = await supabase
      .from('admin_tasks')
      .update({
        status: 'completed',
        updated_at: new Date()
      })
      .eq('id', task_id)
      .select()
      .single();

    res.json({
      success: true,
      task: {
        id: task.id,
        status: task.status
      }
    });
  } catch (err) {
    console.error('Task completion error:', err);
    res.status(500).json({ error: 'Failed to complete task' });
  }
});

module.exports = router;
