import express from 'express';
import { supabase } from '../utils/localDatabase.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// ============================================================================
// CREATE REVIEW
// ============================================================================

router.post('/create', verifyToken, async (req, res) => {
  try {
    const { shopSlug, rating, title, content } = req.body;
    const customerId = req.user.customerId;

    // Validation
    if (!shopSlug || !rating || !content) {
      return res.status(400).json({
        error: 'Missing required fields: shopSlug, rating, content'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Get customer name
    const { data: customer } = await supabase
      .from('customers')
      .select('name')
      .eq('id', customerId)
      .single();

    // Create review
    const { data: review, error } = await supabase
      .from('reviews')
      .insert([
        {
          shop_slug: shopSlug,
          customer_id: customerId,
          customer_name: customer?.name || 'Anonymous',
          rating,
          title: title || '',
          content,
          status: 'pending'
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Review creation error:', error);
      return res.status(500).json({ error: 'Failed to create review' });
    }

    // Create admin task for review moderation
    await supabase.from('admin_tasks').insert([
      {
        shop_slug: shopSlug,
        task_type: 'review_moderation',
        reference_id: review.id,
        title: `New Review from ${customer?.name || 'Guest'}`,
        description: `${rating} star review: "${content.substring(0, 100)}..."`,
        priority: 'normal'
      }
    ]);

    res.status(201).json({
      success: true,
      review: {
        id: review.id,
        rating: review.rating,
        status: review.status,
        created_at: review.created_at
      },
      message: 'Review submitted. Awaiting approval.'
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Server error creating review' });
  }
});

// ============================================================================
// GET APPROVED REVIEWS FOR SHOP
// ============================================================================

router.get('/shop/:shopSlug', async (req, res) => {
  try {
    const { shopSlug } = req.params;
    const { sortBy = 'recent' } = req.query;

    let query = supabase
      .from('reviews')
      .select(
        'id, customer_name, rating, title, content, helpful_count, created_at'
      )
      .eq('shop_slug', shopSlug)
      .eq('status', 'approved');

    // Sorting
    if (sortBy === 'rating-high') {
      query = query.order('rating', { ascending: false });
    } else if (sortBy === 'rating-low') {
      query = query.order('rating', { ascending: true });
    } else if (sortBy === 'helpful') {
      query = query.order('helpful_count', { ascending: false });
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const { data: reviews, error } = await query.limit(100);

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch reviews' });
    }

    // Calculate stats
    const totalReviews = reviews?.length || 0;
    const avgRating =
      totalReviews > 0
        ? (
            reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
          ).toFixed(1)
        : 0;
    const ratingDistribution = {
      5: reviews?.filter(r => r.rating === 5).length || 0,
      4: reviews?.filter(r => r.rating === 4).length || 0,
      3: reviews?.filter(r => r.rating === 3).length || 0,
      2: reviews?.filter(r => r.rating === 2).length || 0,
      1: reviews?.filter(r => r.rating === 1).length || 0
    };

    res.json({
      success: true,
      reviews: reviews || [],
      stats: {
        totalReviews,
        avgRating: parseFloat(avgRating),
        ratingDistribution
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// ============================================================================
// GET MY REVIEWS
// ============================================================================

router.get('/my-reviews', verifyToken, async (req, res) => {
  try {
    const customerId = req.user.customerId;
    const { shopSlug } = req.query;

    let query = supabase
      .from('reviews')
      .select('*')
      .eq('customer_id', customerId);

    if (shopSlug) {
      query = query.eq('shop_slug', shopSlug);
    }

    const { data: reviews, error } = await query
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch reviews' });
    }

    res.json({
      success: true,
      reviews: reviews || [],
      count: reviews?.length || 0
    });
  } catch (error) {
    console.error('Get my reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

// ============================================================================
// MARK REVIEW AS HELPFUL
// ============================================================================

router.post('/:reviewId/helpful', async (req, res) => {
  try {
    const { reviewId } = req.params;

    // Get current helpful count
    const { data: review } = await supabase
      .from('reviews')
      .select('helpful_count')
      .eq('id', reviewId)
      .single();

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Increment helpful count
    const { data: updated, error } = await supabase
      .from('reviews')
      .update({ helpful_count: review.helpful_count + 1 })
      .eq('id', reviewId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update helpful count' });
    }

    res.json({
      success: true,
      helpful_count: updated.helpful_count
    });
  } catch (error) {
    console.error('Mark helpful error:', error);
    res.status(500).json({ error: 'Failed to mark as helpful' });
  }
});

// ============================================================================
// APPROVE REVIEW (ADMIN ONLY)
// ============================================================================

router.put('/:reviewId/approve', verifyToken, async (req, res) => {
  try {
    const { reviewId } = req.params;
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

    // Update review status
    const { data: updated, error } = await supabase
      .from('reviews')
      .update({ status: 'approved' })
      .eq('id', reviewId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to approve review' });
    }

    res.json({
      success: true,
      review: updated
    });
  } catch (error) {
    console.error('Approve review error:', error);
    res.status(500).json({ error: 'Failed to approve review' });
  }
});

// ============================================================================
// REJECT REVIEW (ADMIN ONLY)
// ============================================================================

router.put('/:reviewId/reject', verifyToken, async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { reason } = req.body;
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

    // Update review status
    const { data: updated, error } = await supabase
      .from('reviews')
      .update({ status: 'rejected' })
      .eq('id', reviewId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to reject review' });
    }

    res.json({
      success: true,
      review: updated,
      message: `Review rejected. Reason: ${reason || 'Not specified'}`
    });
  } catch (error) {
    console.error('Reject review error:', error);
    res.status(500).json({ error: 'Failed to reject review' });
  }
});

// ============================================================================
// GET PENDING REVIEWS (ADMIN ONLY)
// ============================================================================

router.get('/admin/pending-reviews', verifyToken, async (req, res) => {
  try {
    const customerId = req.user.customerId;
    const { shopSlug } = req.query;

    // Check admin access
    const { data: customer } = await supabase
      .from('customers')
      .select('role')
      .eq('id', customerId)
      .single();

    if (customer?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    let query = supabase
      .from('reviews')
      .select('*')
      .eq('status', 'pending');

    if (shopSlug) {
      query = query.eq('shop_slug', shopSlug);
    }

    const { data: reviews, error } = await query
      .order('created_at', { ascending: true })
      .limit(50);

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch pending reviews' });
    }

    res.json({
      success: true,
      reviews: reviews || [],
      count: reviews?.length || 0
    });
  } catch (error) {
    console.error('Get pending reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch pending reviews' });
  }
});

export default router;
