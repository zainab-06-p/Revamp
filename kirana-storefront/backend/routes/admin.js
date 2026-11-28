import express from 'express';
import { supabase } from '../utils/localDatabase.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// ============================================================================
// MIDDLEWARE: CHECK ADMIN ACCESS
// ============================================================================

const checkAdmin = async (req, res, next) => {
  try {
    const customerId = req.user.customerId;
    const { data: customer } = await supabase
      .from('customers')
      .select('role, shop_slug')
      .eq('id', customerId)
      .single();

    if (!customer || customer.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    req.shopSlug = customer.shop_slug;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Authorization failed' });
  }
};

// ============================================================================
// GET DASHBOARD METRICS
// ============================================================================

router.get('/dashboard', verifyToken, checkAdmin, async (req, res) => {
  try {
    const shopSlug = req.shopSlug;

    // Get order stats
    const { data: orders } = await supabase
      .from('orders')
      .select('id, status, total_amount, payment_status, created_at')
      .eq('shop_slug', shopSlug);

    const { data: appointments } = await supabase
      .from('appointments')
      .select('id, status, created_at')
      .eq('shop_slug', shopSlug);

    const { data: reviews } = await supabase
      .from('reviews')
      .select('id, status, rating')
      .eq('shop_slug', shopSlug);

    const { data: tasks } = await supabase
      .from('admin_tasks')
      .select('id, status, priority')
      .eq('shop_slug', shopSlug);

    // Calculate metrics
    const metrics = {
      orders: {
        total: orders?.length || 0,
        pending: orders?.filter(o => o.status === 'pending').length || 0,
        processing: orders?.filter(o => o.status === 'processing').length || 0,
        completed: orders?.filter(o => o.status === 'delivered').length || 0,
        totalRevenue: orders?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0,
        paidRevenue: orders
          ?.filter(o => o.payment_status === 'paid')
          .reduce((sum, o) => sum + o.total_amount, 0) || 0
      },
      appointments: {
        total: appointments?.length || 0,
        confirmed: appointments?.filter(a => a.status === 'confirmed').length || 0,
        completed: appointments?.filter(a => a.status === 'completed').length || 0,
        cancelled: appointments?.filter(a => a.status === 'cancelled').length || 0
      },
      reviews: {
        total: reviews?.length || 0,
        pending: reviews?.filter(r => r.status === 'pending').length || 0,
        approved: reviews?.filter(r => r.status === 'approved').length || 0,
        avgRating:
          reviews?.filter(r => r.status === 'approved').length > 0
            ? (
                reviews
                  .filter(r => r.status === 'approved')
                  .reduce((sum, r) => sum + r.rating, 0) /
                reviews.filter(r => r.status === 'approved').length
              ).toFixed(1)
            : 0
      },
      tasks: {
        total: tasks?.length || 0,
        pending: tasks?.filter(t => t.status === 'pending').length || 0,
        completed: tasks?.filter(t => t.status === 'completed').length || 0,
        urgent: tasks?.filter(t => t.priority === 'urgent').length || 0
      }
    };

    res.json({
      success: true,
      metrics
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// ============================================================================
// GET PENDING TASKS
// ============================================================================

router.get('/tasks', verifyToken, checkAdmin, async (req, res) => {
  try {
    const shopSlug = req.shopSlug;
    const { status = 'pending', priority } = req.query;

    let query = supabase
      .from('admin_tasks')
      .select('*')
      .eq('shop_slug', shopSlug);

    if (status) {
      query = query.eq('status', status);
    }

    if (priority) {
      query = query.eq('priority', priority);
    }

    const { data: tasks, error } = await query
      .order('priority', { ascending: false })
      .order('due_at', { ascending: true })
      .limit(100);

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch tasks' });
    }

    res.json({
      success: true,
      tasks: tasks || [],
      count: tasks?.length || 0
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// ============================================================================
// MARK TASK AS COMPLETED
// ============================================================================

router.put('/tasks/:taskId/complete', verifyToken, checkAdmin, async (req, res) => {
  try {
    const { taskId } = req.params;
    const shopSlug = req.shopSlug;

    // Get task
    const { data: task } = await supabase
      .from('admin_tasks')
      .select('*')
      .eq('id', taskId)
      .eq('shop_slug', shopSlug)
      .single();

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Update task
    const { data: updated, error } = await supabase
      .from('admin_tasks')
      .update({ status: 'completed' })
      .eq('id', taskId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to complete task' });
    }

    res.json({
      success: true,
      task: updated
    });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({ error: 'Failed to complete task' });
  }
});

// ============================================================================
// ACKNOWLEDGE TASK
// ============================================================================

router.put('/tasks/:taskId/acknowledge', verifyToken, checkAdmin, async (req, res) => {
  try {
    const { taskId } = req.params;
    const shopSlug = req.shopSlug;

    const { data: updated, error } = await supabase
      .from('admin_tasks')
      .update({ status: 'acknowledged' })
      .eq('id', taskId)
      .eq('shop_slug', shopSlug)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to acknowledge task' });
    }

    res.json({
      success: true,
      task: updated
    });
  } catch (error) {
    console.error('Acknowledge task error:', error);
    res.status(500).json({ error: 'Failed to acknowledge task' });
  }
});

// ============================================================================
// GET RECENT ORDERS
// ============================================================================

router.get('/orders', verifyToken, checkAdmin, async (req, res) => {
  try {
    const shopSlug = req.shopSlug;
    const { status, limit = 20 } = req.query;

    let query = supabase
      .from('orders')
      .select('id, order_number, customer_name, status, total_amount, payment_status, created_at')
      .eq('shop_slug', shopSlug);

    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, error } = await query
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch orders' });
    }

    res.json({
      success: true,
      orders: orders || []
    });
  } catch (error) {
    console.error('Get admin orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// ============================================================================
// GET UPCOMING APPOINTMENTS
// ============================================================================

router.get('/appointments', verifyToken, checkAdmin, async (req, res) => {
  try {
    const shopSlug = req.shopSlug;
    const { days = 7 } = req.query;

    // Calculate date range
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + parseInt(days));

    const { data: appointments, error } = await supabase
      .from('appointments')
      .select(`
        id,
        customer_name,
        service_type,
        status,
        appointment_slots (
          date,
          time_start,
          provider_name
        )
      `)
      .eq('shop_slug', shopSlug)
      .gte('appointment_slots.date', today.toISOString().split('T')[0])
      .lte('appointment_slots.date', futureDate.toISOString().split('T')[0])
      .order('appointment_slots.date', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch appointments' });
    }

    res.json({
      success: true,
      appointments: appointments || []
    });
  } catch (error) {
    console.error('Get admin appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// ============================================================================
// GET CUSTOMERS
// ============================================================================

router.get('/customers', verifyToken, checkAdmin, async (req, res) => {
  try {
    const shopSlug = req.shopSlug;
    const { role, limit = 50 } = req.query;

    let query = supabase
      .from('customers')
      .select('id, email, name, phone, role, status, created_at')
      .eq('shop_slug', shopSlug);

    if (role) {
      query = query.eq('role', role);
    }

    const { data: customers, error } = await query
      .order('created_at', { ascending: false })
      .limit(parseInt(limit));

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch customers' });
    }

    res.json({
      success: true,
      customers: customers || [],
      count: customers?.length || 0
    });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

// ============================================================================
// UPDATE CUSTOMER ROLE/STATUS (ADMIN ONLY)
// ============================================================================

router.put('/customers/:customerId', verifyToken, checkAdmin, async (req, res) => {
  try {
    const { customerId } = req.params;
    const { role, status } = req.body;
    const shopSlug = req.shopSlug;

    const updateData = {};
    if (role) updateData.role = role;
    if (status) updateData.status = status;

    const { data: updated, error } = await supabase
      .from('customers')
      .update(updateData)
      .eq('id', customerId)
      .eq('shop_slug', shopSlug)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update customer' });
    }

    res.json({
      success: true,
      customer: updated
    });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

export default router;
