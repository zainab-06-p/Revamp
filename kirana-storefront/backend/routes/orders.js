import express from 'express';
import jwt from 'jsonwebtoken';
import { supabase } from '../utils/localDatabase.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// ============================================================================
// CREATE ORDER
// ============================================================================

router.post('/create', verifyToken, async (req, res) => {
  try {
    const { shopSlug, items, total_amount, delivery_address, customer_name, customer_phone, special_instructions } = req.body;
    const customerId = req.user.customerId;

    // Validation
    if (!shopSlug || !items || !total_amount || !customer_name || !customer_phone) {
      return res.status(400).json({
        error: 'Missing required fields'
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items must be a non-empty array' });
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;

    // Create order
    const { data: order, error } = await supabase
      .from('orders')
      .insert([
        {
          shop_slug: shopSlug,
          customer_id: customerId,
          order_number: orderNumber,
          items,
          total_amount,
          delivery_address: delivery_address || '',
          customer_name,
          customer_phone,
          special_instructions: special_instructions || '',
          status: 'pending',
          payment_status: 'pending'
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Order creation error:', error);
      return res.status(500).json({ error: 'Failed to create order' });
    }

    // Create initial tracking record
    await supabase.from('order_tracking').insert([
      {
        order_id: order.id,
        status: 'pending',
        message: 'Order received. Awaiting confirmation.'
      }
    ]);

    // Create admin task for order confirmation
    await supabase.from('admin_tasks').insert([
      {
        shop_slug: shopSlug,
        task_type: 'order_confirmation',
        reference_id: order.id,
        title: `New Order #${orderNumber}`,
        description: `Order from ${customer_name} for ₹${total_amount}`,
        priority: 'high'
      }
    ]);

    res.status(201).json({
      success: true,
      order: {
        id: order.id,
        order_number: order.order_number,
        status: order.status,
        total_amount: order.total_amount,
        created_at: order.created_at
      }
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Server error creating order' });
  }
});

// ============================================================================
// GET ORDER DETAILS
// ============================================================================

router.get('/:orderId', verifyToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const customerId = req.user.customerId;

    // Get order
    const { data: order, error } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (error || !order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check authorization (customer can only see own orders)
    if (order.customer_id !== customerId) {
      return res.status(403).json({ error: 'Not authorized to view this order' });
    }

    // Get tracking history
    const { data: tracking } = await supabase
      .from('order_tracking')
      .select('*')
      .eq('order_id', orderId)
      .order('timestamp', { ascending: false });

    res.json({
      success: true,
      order: {
        ...order,
        tracking: tracking || []
      }
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

// ============================================================================
// LIST CUSTOMER'S ORDERS
// ============================================================================

router.get('/', verifyToken, async (req, res) => {
  try {
    const customerId = req.user.customerId;
    const { shopSlug, status } = req.query;

    let query = supabase
      .from('orders')
      .select('id, order_number, status, total_amount, created_at, updated_at')
      .eq('customer_id', customerId);

    if (shopSlug) {
      query = query.eq('shop_slug', shopSlug);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, error } = await query
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch orders' });
    }

    res.json({
      success: true,
      orders: orders || [],
      count: orders?.length || 0
    });
  } catch (error) {
    console.error('List orders error:', error);
    res.status(500).json({ error: 'Failed to list orders' });
  }
});

// ============================================================================
// CANCEL ORDER
// ============================================================================

router.post('/:orderId/cancel', verifyToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const customerId = req.user.customerId;

    // Get order
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.customer_id !== customerId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Can only cancel pending, confirmed orders
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({
        error: `Cannot cancel order with status: ${order.status}`
      });
    }

    // Update order status
    const { data: updated, error } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to cancel order' });
    }

    // Add tracking record
    await supabase.from('order_tracking').insert([
      {
        order_id: orderId,
        status: 'cancelled',
        message: 'Order cancelled by customer'
      }
    ]);

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      order: updated
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

// ============================================================================
// UPDATE ORDER STATUS (ADMIN ONLY)
// ============================================================================

router.put('/:orderId/status', verifyToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const customerId = req.user.customerId;

    // Check if user is admin
    const { data: customer } = await supabase
      .from('customers')
      .select('role')
      .eq('id', customerId)
      .single();

    if (customer?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const validStatuses = ['pending', 'confirmed', 'processing', 'ready', 'out-for-delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Update order
    const { data: updated, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update order status' });
    }

    // Add tracking record
    const statusMessages = {
      pending: 'Order received',
      confirmed: 'Order confirmed',
      processing: 'Preparing your order',
      ready: 'Order ready for pickup/delivery',
      'out-for-delivery': 'Order is on the way',
      delivered: 'Order delivered',
      cancelled: 'Order cancelled'
    };

    await supabase.from('order_tracking').insert([
      {
        order_id: orderId,
        status,
        message: statusMessages[status] || status
      }
    ]);

    res.json({
      success: true,
      order: updated
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// ============================================================================
// MARK PAYMENT AS COMPLETED
// ============================================================================

router.post('/:orderId/payment-complete', verifyToken, async (req, res) => {
  try {
    const { orderId } = req.params;
    const customerId = req.user.customerId;

    // Verify order belongs to customer
    const { data: order } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single();

    if (!order || order.customer_id !== customerId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Update payment status
    const { data: updated, error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid' })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update payment status' });
    }

    // Auto-confirm order once payment is received
    if (order.status === 'pending') {
      await supabase
        .from('orders')
        .update({ status: 'confirmed' })
        .eq('id', orderId);

      await supabase.from('order_tracking').insert([
        {
          order_id: orderId,
          status: 'confirmed',
          message: 'Payment received. Order confirmed!'
        }
      ]);
    }

    res.json({
      success: true,
      message: 'Payment recorded successfully',
      order: updated
    });
  } catch (error) {
    console.error('Payment complete error:', error);
    res.status(500).json({ error: 'Failed to record payment' });
  }
});

export default router;
