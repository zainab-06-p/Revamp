/**
 * FRONTEND INTEGRATION PATTERNS
 * How React components integrate with the backend APIs
 */

// ============================================================================
// frontend/src/services/apiClient.js
// ============================================================================

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

class APIClient {
  constructor() {
    this.baseURL = BACKEND_URL;
    this.token = localStorage.getItem('auth_token');
  }

  // Set token after login
  setToken(token) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  // Clear token on logout
  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  // Get authorization header
  getHeaders(additionalHeaders = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...additionalHeaders
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    return headers;
  }

  // Make API requests
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: this.getHeaders(options.headers)
      });

      // Handle 401 - token expired
      if (response.status === 401) {
        this.clearToken();
        window.location.href = '/login';
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `API Error: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error.message);
      throw error;
    }
  }

  // GET request
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  // POST request
  post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // PUT request
  put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  // DELETE request
  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new APIClient();

// ============================================================================
// frontend/src/services/authService.js
// ============================================================================

import { apiClient } from './apiClient';

export async function register(shopSlug, email, password, name, phone) {
  const response = await apiClient.post('/api/auth/register', {
    shop_slug: shopSlug,
    email,
    password,
    name,
    phone
  });

  if (response.token) {
    apiClient.setToken(response.token);
  }

  return response;
}

export async function login(shopSlug, email, password) {
  const response = await apiClient.post('/api/auth/login', {
    shop_slug: shopSlug,
    email,
    password
  });

  if (response.token) {
    apiClient.setToken(response.token);
  }

  return response;
}

export async function logout() {
  try {
    await apiClient.post('/api/auth/logout', {});
  } catch (err) {
    console.warn('Logout error:', err);
  } finally {
    apiClient.clearToken();
  }
}

export function isLoggedIn() {
  return !!localStorage.getItem('auth_token');
}

export function getStoredToken() {
  return localStorage.getItem('auth_token');
}

// ============================================================================
// frontend/src/services/orderService.js
// ============================================================================

import { apiClient } from './apiClient';

export async function createOrder(orderData) {
  return apiClient.post('/api/orders', orderData);
}

export async function getOrder(orderId) {
  return apiClient.get(`/api/orders/${orderId}`);
}

export async function cancelOrder(orderId, reason) {
  return apiClient.post(`/api/orders/${orderId}/cancel`, { reason });
}

export async function pollOrderStatus(orderId, callback, interval = 10000) {
  const poll = async () => {
    try {
      const data = await getOrder(orderId);
      callback(data.order);
      
      // Stop polling if order is delivered or cancelled
      if (['delivered', 'cancelled'].includes(data.order.status)) {
        clearInterval(intervalId);
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  };

  // Poll immediately then every interval
  await poll();
  const intervalId = setInterval(poll, interval);
  
  return intervalId;
}

// ============================================================================
// frontend/src/services/appointmentService.js
// ============================================================================

import { apiClient } from './apiClient';

export async function getAvailableSlots(shopSlug, date, serviceType = 'consultation') {
  return apiClient.get(
    `/api/appointments/available-slots?` +
    `shop_slug=${shopSlug}&date=${date}&service_type=${serviceType}`
  );
}

export async function bookAppointment(appointmentData) {
  return apiClient.post('/api/appointments/book', appointmentData);
}

export async function getMyAppointments() {
  return apiClient.get('/api/appointments/my-appointments');
}

export async function cancelAppointment(appointmentId) {
  return apiClient.post(`/api/appointments/${appointmentId}/cancel`, {});
}

// ============================================================================
// frontend/src/services/reviewService.js
// ============================================================================

import { apiClient } from './apiClient';

export async function submitReview(reviewData) {
  return apiClient.post('/api/reviews', reviewData);
}

export async function getReviews(shopSlug, limit = 10, status = 'approved') {
  return apiClient.get(
    `/api/reviews?shop_slug=${shopSlug}&limit=${limit}&status=${status}`
  );
}

export async function markHelpful(reviewId, helpful = true) {
  return apiClient.post(`/api/reviews/${reviewId}/helpful`, { helpful });
}

// ============================================================================
// frontend/src/pages/LoginPage.jsx
// ============================================================================

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { login } from '../services/authService';

export default function LoginPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(slug, formData.email, formData.password);
      
      // Redirect to dashboard
      navigate(`/shops/${slug}/dashboard`);
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <h1>Login to Your Account</h1>
      
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="your@email.com"
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="••••••••"
            disabled={loading}
            required
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="signup-link">
        Don't have an account? <a href={`/shops/${slug}/signup`}>Sign up</a>
      </p>
    </div>
  );
}

// ============================================================================
// frontend/src/pages/OrderCheckoutPage.jsx
// ============================================================================

import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createOrder } from '../services/orderService';
import { isLoggedIn } from '../services/authService';

export default function OrderCheckoutPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    delivery_address: '',
    special_instructions: ''
  });

  // Cart items from context/state
  const [cartItems] = useState([
    { name: 'Biryani', quantity: 2, price: 250 },
    { name: 'Raita', quantity: 1, price: 100 }
  ]);

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  async function handleCheckout(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const orderData = {
        shop_slug: slug,
        customer_id: isLoggedIn() ? undefined : null,
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        items: cartItems,
        total_amount: totalAmount,
        delivery_address: formData.delivery_address,
        special_instructions: formData.special_instructions,
        delivery_type: 'delivery'
      };

      const result = await createOrder(orderData);

      // Redirect to order tracking
      navigate(`/orders/${result.order.id}/track`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="checkout-container">
      <h1>Checkout</h1>

      <form onSubmit={handleCheckout}>
        <div className="form-section">
          <h3>Delivery Information</h3>
          
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.customer_phone}
              onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
              pattern="[0-9]{10}"
              required
            />
          </div>

          <div className="form-group">
            <label>Delivery Address</label>
            <textarea
              value={formData.delivery_address}
              onChange={(e) => setFormData({ ...formData, delivery_address: e.target.value })}
              rows={3}
              required
            />
          </div>

          <div className="form-group">
            <label>Special Instructions</label>
            <textarea
              value={formData.special_instructions}
              onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
              rows={2}
              placeholder="e.g., Extra spice, No onions, etc."
            />
          </div>
        </div>

        <div className="order-summary">
          <h3>Order Summary</h3>
          {cartItems.map((item, i) => (
            <div key={i} className="order-item">
              <span>{item.name} x {item.quantity}</span>
              <span>₹{item.price * item.quantity}</span>
            </div>
          ))}
          <div className="order-total">
            <strong>Total</strong>
            <strong>₹{totalAmount}</strong>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? 'Processing...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// frontend/src/pages/OrderTrackingPage.jsx
// ============================================================================

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getOrder, pollOrderStatus } from '../services/orderService';

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let intervalId;

    async function initTracking() {
      try {
        // Start polling
        intervalId = await pollOrderStatus(orderId, (updatedOrder) => {
          setOrder(updatedOrder);
        });
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    }

    initTracking();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [orderId]);

  if (loading) return <div className="loading">Loading order details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!order) return <div>Order not found</div>;

  return (
    <div className="order-tracking-container">
      <h1>Order Tracking - {order.order_number}</h1>

      {/* Status Timeline */}
      <div className="timeline">
        {['pending', 'confirmed', 'processing', 'ready', 'out-for-delivery', 'delivered'].map((status) => {
          const event = order.tracking_history?.find(e => e.status === status);
          const isCompleted = order.tracking_history?.some(e => e.status === status);
          const isCurrent = order.status === status;

          return (
            <div
              key={status}
              className={`timeline-item ${isCurrent ? 'current' : ''} ${isCompleted ? 'completed' : ''}`}
            >
              <div className="timeline-marker">
                {isCompleted ? '✓' : '◯'}
              </div>
              <div className="timeline-content">
                <h4 className="status-name">{status.toUpperCase()}</h4>
                {event && (
                  <>
                    <p className="status-message">{event.message}</p>
                    <p className="status-time">
                      {new Date(event.timestamp).toLocaleString()}
                    </p>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Details */}
      <div className="order-details">
        <h3>Order Details</h3>
        <p><strong>Items:</strong> {order.items?.length} items</p>
        <p><strong>Total:</strong> ₹{order.total_amount}</p>
        <p><strong>Delivery Address:</strong> {order.delivery_address}</p>
        <p>
          <strong>Estimated Delivery:</strong>{' '}
          {new Date(order.estimated_delivery).toLocaleString()}
        </p>
      </div>

      {/* Actions */}
      <div className="order-actions">
        {order.status === 'pending' && (
          <button onClick={() => cancelOrder(order.id)} className="btn-danger">
            Cancel Order
          </button>
        )}
        {order.status === 'delivered' && (
          <button onClick={() => navigateTo(`/reviews/create?order=${order.id}`)} className="btn-primary">
            Leave Review
          </button>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// frontend/src/pages/AppointmentBookingPage.jsx
// ============================================================================

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getAvailableSlots,
  bookAppointment
} from '../services/appointmentService';

export default function AppointmentBookingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    notes: ''
  });

  // Fetch slots when date changes
  useEffect(() => {
    if (!selectedDate) return;

    async function fetchSlots() {
      setLoading(true);
      try {
        const data = await getAvailableSlots(slug, selectedDate, 'consultation');
        setSlots(data.available_slots || []);
        setSelectedSlot(null); // Reset selection
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchSlots();
  }, [selectedDate, slug]);

  async function handleBook(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!selectedSlot) {
        setError('Please select a slot');
        return;
      }

      const result = await bookAppointment({
        shop_slug: slug,
        slot_id: selectedSlot.slot_id,
        customer_name: formData.customer_name,
        customer_phone: formData.customer_phone,
        notes: formData.notes
      });

      // Show confirmation
      alert(`Appointment confirmed:\n${result.appointment.appointment_number}`);
      
      // Redirect
      navigate(`/shops/${slug}/appointments`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Get minimum date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="appointment-booking-container">
      <h1>Book an Appointment</h1>

      <form onSubmit={handleBook}>
        {/* Date Selection */}
        <div className="form-group">
          <label>Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            min={today}
            required
            disabled={loading}
          />
        </div>

        {/* Slot Selection */}
        {selectedDate && (
          <div className="form-group">
            <label>Select Time Slot</label>
            {loading ? (
              <div className="loading">Loading available slots...</div>
            ) : slots.length > 0 ? (
              <div className="slots-grid">
                {slots.map((slot) => (
                  <button
                    key={slot.slot_id}
                    type="button"
                    onClick={() => setSelectedSlot(slot)}
                    className={`slot-card ${
                      selectedSlot?.slot_id === slot.slot_id ? 'selected' : ''
                    }`}
                  >
                    <div className="slot-time">{slot.time}</div>
                    <div className="slot-provider">{slot.provider}</div>
                    <div className="slot-available">{slot.available} slot(s)</div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="no-slots">No slots available for this date</p>
            )}
          </div>
        )}

        {/* Customer Info */}
        <div className="form-group">
          <label>Name</label>
          <input
            type="text"
            value={formData.customer_name}
            onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Phone</label>
          <input
            type="tel"
            value={formData.customer_phone}
            onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
            pattern="[0-9]{10}"
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Additional Notes (optional)</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            placeholder="Tell us about any conditions or concerns..."
            disabled={loading}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={loading || !selectedSlot} className="btn-primary">
          {loading ? 'Booking...' : 'Confirm Appointment'}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// frontend/src/pages/ReviewPage.jsx
// ============================================================================

import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { submitReview } from '../services/reviewService';

export default function ReviewPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order');

  const [formData, setFormData] = useState({
    customer_name: '',
    rating: 5,
    title: '',
    content: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await submitReview({
        shop_slug: slug,
        customer_name: formData.customer_name,
        rating: parseInt(formData.rating),
        title: formData.title,
        content: formData.content,
        order_id: orderId
      });

      setSuccess(true);
      setTimeout(() => window.history.back(), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="success-message">
        <h2>Thank you for your review!</h2>
        <p>Your review has been submitted for moderation.</p>
      </div>
    );
  }

  return (
    <div className="review-form-container">
      <h1>Leave a Review</h1>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Your Name</label>
          <input
            type="text"
            value={formData.customer_name}
            onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Rating</label>
          <div className="rating-selector">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setFormData({ ...formData, rating: star })}
                className={`star ${star <= formData.rating ? 'filled' : ''}`}
              >
                ★
              </button>
            ))}
          </div>
          <p className="rating-label">{formData.rating} out of 5 stars</p>
        </div>

        <div className="form-group">
          <label>Title (optional)</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Summarize your experience"
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label>Your Review</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={5}
            placeholder="Tell us about your experience..."
            required
            disabled={loading}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}

// ============================================================================
// Export all services
// ============================================================================

export {
  apiClient,
  register,
  login,
  logout,
  isLoggedIn
};
