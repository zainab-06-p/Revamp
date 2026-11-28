import express from 'express';
import { supabase } from '../utils/localDatabase.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// ============================================================================
// GET AVAILABLE SLOTS FOR DATE & SERVICE
// ============================================================================

router.get('/available-slots', async (req, res) => {
  try {
    const { shopSlug, date, serviceType } = req.query;

    if (!shopSlug || !date) {
      return res.status(400).json({
        error: 'shopSlug and date are required'
      });
    }

    let query = supabase
      .from('appointment_slots')
      .select('*')
      .eq('shop_slug', shopSlug)
      .eq('date', date);

    if (serviceType) {
      query = query.eq('service_type', serviceType);
    }

    const { data: slots, error } = await query
      .order('time_start', { ascending: true });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch slots' });
    }

    // Filter out fully booked slots
    const availableSlots = slots?.filter(slot => slot.booked_count < slot.max_capacity) || [];

    res.json({
      success: true,
      slots: availableSlots,
      count: availableSlots.length
    });
  } catch (error) {
    console.error('Get slots error:', error);
    res.status(500).json({ error: 'Failed to fetch available slots' });
  }
});

// ============================================================================
// BOOK APPOINTMENT
// ============================================================================

router.post('/book', verifyToken, async (req, res) => {
  try {
    const { shopSlug, slotId, serviceType, notes } = req.body;
    const customerId = req.user.customerId;

    if (!shopSlug || !slotId || !serviceType) {
      return res.status(400).json({
        error: 'Missing required fields: shopSlug, slotId, serviceType'
      });
    }

    // Get slot
    const { data: slot, error: slotError } = await supabase
      .from('appointment_slots')
      .select('*')
      .eq('id', slotId)
      .single();

    if (slotError || !slot) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    // Check availability
    if (slot.booked_count >= slot.max_capacity) {
      return res.status(400).json({ error: 'Slot is fully booked' });
    }

    // Get customer details
    const { data: customer } = await supabase
      .from('customers')
      .select('name, phone')
      .eq('id', customerId)
      .single();

    // Create appointment
    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert([
        {
          shop_slug: shopSlug,
          slot_id: slotId,
          customer_id: customerId,
          customer_name: customer?.name || '',
          customer_phone: customer?.phone || '',
          service_type: serviceType,
          status: 'confirmed',
          notes: notes || ''
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Appointment creation error:', error);
      return res.status(500).json({ error: 'Failed to book appointment' });
    }

    // Increment booked_count
    await supabase
      .from('appointment_slots')
      .update({ booked_count: slot.booked_count + 1 })
      .eq('id', slotId);

    // Create admin task for appointment confirmation
    await supabase.from('admin_tasks').insert([
      {
        shop_slug: shopSlug,
        task_type: 'appointment_reminder',
        reference_id: appointment.id,
        title: `New Appointment Booking - ${serviceType}`,
        description: `${customer?.name} booked appointment for ${slot.date} at ${slot.time_start}`,
        priority: 'normal',
        due_at: new Date(`${slot.date}T${slot.time_start}`).toISOString()
      }
    ]);

    res.status(201).json({
      success: true,
      appointment: {
        id: appointment.id,
        slot_id: appointment.slot_id,
        service_type: appointment.service_type,
        status: appointment.status,
        created_at: appointment.created_at
      },
      slot: {
        date: slot.date,
        time_start: slot.time_start,
        time_end: slot.time_end
      }
    });
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({ error: 'Server error booking appointment' });
  }
});

// ============================================================================
// GET MY APPOINTMENTS
// ============================================================================

router.get('/my-appointments', verifyToken, async (req, res) => {
  try {
    const customerId = req.user.customerId;
    const { shopSlug, status } = req.query;

    let query = supabase
      .from('appointments')
      .select(`
        id,
        service_type,
        status,
        notes,
        created_at,
        appointment_slots (
          date,
          time_start,
          time_end,
          provider_name
        )
      `)
      .eq('customer_id', customerId);

    if (shopSlug) {
      query = query.eq('shop_slug', shopSlug);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: appointments, error } = await query
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch appointments' });
    }

    res.json({
      success: true,
      appointments: appointments || [],
      count: appointments?.length || 0
    });
  } catch (error) {
    console.error('Get my appointments error:', error);
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// ============================================================================
// CANCEL APPOINTMENT
// ============================================================================

router.post('/:appointmentId/cancel', verifyToken, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const customerId = req.user.customerId;

    // Get appointment
    const { data: appointment } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', appointmentId)
      .single();

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.customer_id !== customerId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({ error: 'Appointment already cancelled' });
    }

    // Update appointment
    const { data: updated, error } = await supabase
      .from('appointments')
      .update({ status: 'cancelled' })
      .eq('id', appointmentId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to cancel appointment' });
    }

    // Decrement booked_count
    const { data: slot } = await supabase
      .from('appointment_slots')
      .select('booked_count')
      .eq('id', appointment.slot_id)
      .single();

    if (slot) {
      await supabase
        .from('appointment_slots')
        .update({ booked_count: Math.max(0, slot.booked_count - 1) })
        .eq('id', appointment.slot_id);
    }

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment: updated
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
});

// ============================================================================
// GET APPOINTMENT DETAILS
// ============================================================================

router.get('/:appointmentId', verifyToken, async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const customerId = req.user.customerId;

    const { data: appointment, error } = await supabase
      .from('appointments')
      .select(`
        *,
        appointment_slots (
          date,
          time_start,
          time_end,
          provider_name
        )
      `)
      .eq('id', appointmentId)
      .single();

    if (error || !appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    if (appointment.customer_id !== customerId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ error: 'Failed to fetch appointment' });
  }
});

// ============================================================================
// CREATE APPOINTMENT SLOTS (ADMIN ONLY)
// ============================================================================

router.post('/slots/create', verifyToken, async (req, res) => {
  try {
    const { shopSlug, date, time_start, time_end, serviceType, providerName, maxCapacity } = req.body;
    const customerId = req.user.customerId;

    // Check admin access
    const { data: customer } = await supabase
      .from('customers')
      .select('role')
      .eq('id', customerId)
      .single();

    if (customer?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    if (!shopSlug || !date || !time_start || !time_end || !serviceType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data: slot, error } = await supabase
      .from('appointment_slots')
      .insert([
        {
          shop_slug: shopSlug,
          date,
          time_start,
          time_end,
          service_type: serviceType,
          provider_name: providerName || '',
          max_capacity: maxCapacity || 1,
          booked_count: 0
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Slot creation error:', error);
      return res.status(500).json({ error: 'Failed to create slot' });
    }

    res.status(201).json({
      success: true,
      slot
    });
  } catch (error) {
    console.error('Create slot error:', error);
    res.status(500).json({ error: 'Server error creating slot' });
  }
});

export default router;
