import { apiClient } from './apiClient.js';

// ============================================================================
// ORDERS SERVICE
// ============================================================================

export const orderService = {
  // Create new order
  async createOrder(shopSlug, items, totalAmount, details) {
    try {
      const response = await apiClient.post('/orders/create', {
        shopSlug,
        items,
        total_amount: totalAmount,
        delivery_address: details?.deliveryAddress || '',
        customer_name: details?.customerName || '',
        customer_phone: details?.customerPhone || '',
        special_instructions: details?.specialInstructions || ''
      });

      return {
        success: true,
        order: response.order
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get order details
  async getOrder(orderId) {
    try {
      const response = await apiClient.get(`/orders/${orderId}`);
      return {
        success: true,
        order: response.order
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get my orders
  async getMyOrders(shopSlug, status = null) {
    try {
      let endpoint = `/orders?shopSlug=${shopSlug}`;
      if (status) {
        endpoint += `&status=${status}`;
      }
      const response = await apiClient.get(endpoint);
      return {
        success: true,
        orders: response.orders,
        count: response.count
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Cancel order
  async cancelOrder(orderId) {
    try {
      const response = await apiClient.post(`/orders/${orderId}/cancel`, {});
      return {
        success: true,
        message: response.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Mark payment as complete
  async markPaymentComplete(orderId) {
    try {
      const response = await apiClient.post(`/orders/${orderId}/payment-complete`, {});
      return {
        success: true,
        order: response.order
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
};

export default orderService;
