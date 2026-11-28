import express from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { supabase } from '../utils/localDatabase.js';

const router = express.Router();

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const generateJWT = (customerId, shopSlug) => {
  const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
  const token = jwt.sign(
    {
      customerId,
      shopSlug,
      iat: Math.floor(Date.now() / 1000)
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
  return token;
};

// ============================================================================
// REGISTER NEW CUSTOMER
// ============================================================================

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, phone, shopSlug } = req.body;

    // Validation
    if (!email || !password || !name || !shopSlug) {
      return res.status(400).json({
        error: 'Missing required fields: email, password, name, shopSlug'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters'
      });
    }

    // Check if shop exists
    const { data: shop, error: shopError } = await supabase
      .from('shops')
      .select('slug')
      .eq('slug', shopSlug)
      .single();

    if (shopError || !shop) {
      return res.status(404).json({ error: 'Shop not found' });
    }

    // Check if email already exists
    const { data: existing } = await supabase
      .from('customers')
      .select('id')
      .eq('email', email)
      .eq('shop_slug', shopSlug)
      .single();

    if (existing) {
      return res.status(409).json({ error: 'Email already registered for this shop' });
    }

    // Create customer
    const passwordHash = hashPassword(password);
    const { data: customer, error: createError } = await supabase
      .from('customers')
      .insert([
        {
          shop_slug: shopSlug,
          email,
          password_hash: passwordHash,
          name,
          phone,
          role: 'customer',
          status: 'active'
        }
      ])
      .select()
      .single();

    if (createError) {
      return res.status(500).json({ error: 'Failed to create customer' });
    }

    // Generate JWT
    const token = generateJWT(customer.id, shopSlug);

    // Store session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await supabase.from('sessions').insert([
      {
        customer_id: customer.id,
        shop_slug: shopSlug,
        token,
        expires_at: expiresAt.toISOString()
      }
    ]);

    res.status(201).json({
      success: true,
      token,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        role: customer.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// ============================================================================
// LOGIN CUSTOMER
// ============================================================================

router.post('/login', async (req, res) => {
  try {
    const { email, password, shopSlug } = req.body;

    if (!email || !password || !shopSlug) {
      return res.status(400).json({
        error: 'Missing required fields: email, password, shopSlug'
      });
    }

    // Find customer
    const { data: customer, error } = await supabase
      .from('customers')
      .select('*')
      .eq('email', email)
      .eq('shop_slug', shopSlug)
      .single();

    if (error || !customer) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const passwordHash = hashPassword(password);
    if (customer.password_hash !== passwordHash) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check status
    if (customer.status !== 'active') {
      return res.status(403).json({ error: 'Account is inactive' });
    }

    // Generate token
    const token = generateJWT(customer.id, shopSlug);

    // Store session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await supabase.from('sessions').insert([
      {
        customer_id: customer.id,
        shop_slug: shopSlug,
        token,
        expires_at: expiresAt.toISOString()
      }
    ]);

    res.json({
      success: true,
      token,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        role: customer.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// ============================================================================
// LOGOUT
// ============================================================================

router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(400).json({ error: 'No token provided' });
    }

    // Delete session
    await supabase
      .from('sessions')
      .delete()
      .eq('token', token);

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
});

// ============================================================================
// VERIFY TOKEN & GET PROFILE
// ============================================================================

router.get('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify JWT
    const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Get customer
    const { data: customer, error } = await supabase
      .from('customers')
      .select('id, email, name, phone, role, status, created_at')
      .eq('id', decoded.customerId)
      .single();

    if (error || !customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json({
      success: true,
      customer
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// ============================================================================
// REFRESH TOKEN
// ============================================================================

router.post('/refresh-token', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const { shopSlug } = req.body;

    if (!token || !shopSlug) {
      return res.status(400).json({ error: 'Token and shopSlug required' });
    }

    // Verify old token
    const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      // Try to decode even if expired
      try {
        decoded = jwt.decode(token);
      } catch {
        return res.status(401).json({ error: 'Invalid token' });
      }
    }

    // Generate new token
    const newToken = generateJWT(decoded.customerId, shopSlug);

    // Store new session
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await supabase.from('sessions').insert([
      {
        customer_id: decoded.customerId,
        shop_slug: shopSlug,
        token: newToken,
        expires_at: expiresAt.toISOString()
      }
    ]);

    res.json({
      success: true,
      token: newToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ error: 'Token refresh failed' });
  }
});

// ============================================================================
// UPDATE PROFILE
// ============================================================================

router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    const { name, phone } = req.body;

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify token
    const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Update customer
    const { data: customer, error } = await supabase
      .from('customers')
      .update({
        ...(name && { name }),
        ...(phone && { phone })
      })
      .eq('id', decoded.customerId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update profile' });
    }

    res.json({
      success: true,
      customer: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;
