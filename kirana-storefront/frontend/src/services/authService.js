import { apiClient } from './apiClient.js';

// ============================================================================
// AUTHENTICATION SERVICE
// ============================================================================

export const authService = {
  // Register new customer
  async register(email, password, name, phone, shopSlug) {
    try {
      const response = await apiClient.post('/auth/register', {
        email,
        password,
        name,
        phone,
        shopSlug
      });

      if (response.token) {
        apiClient.setToken(response.token);
        localStorage.setItem('user', JSON.stringify(response.customer));
      }

      return {
        success: true,
        token: response.token,
        customer: response.customer
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Login customer
  async login(email, password, shopSlug) {
    try {
      const response = await apiClient.post('/auth/login', {
        email,
        password,
        shopSlug
      });

      if (response.token) {
        apiClient.setToken(response.token);
        localStorage.setItem('user', JSON.stringify(response.customer));
        localStorage.setItem('shopSlug', shopSlug);
      }

      return {
        success: true,
        token: response.token,
        customer: response.customer
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Logout
  async logout() {
    try {
      await apiClient.post('/auth/logout', {});
      apiClient.setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('shopSlug');
      return { success: true };
    } catch (error) {
      // Clear local state even if API call fails
      apiClient.setToken(null);
      localStorage.removeItem('user');
      localStorage.removeItem('auth_token');
      return { success: true };
    }
  },

  // Get current user profile
  async getProfile() {
    try {
      const response = await apiClient.get('/auth/profile');
      return {
        success: true,
        customer: response.customer
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Update profile
  async updateProfile(name, phone) {
    try {
      const response = await apiClient.put('/auth/profile', { name, phone });
      return {
        success: true,
        customer: response.customer
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Refresh token
  async refreshToken(shopSlug) {
    try {
      const response = await apiClient.post('/auth/refresh-token', { shopSlug });
      if (response.token) {
        apiClient.setToken(response.token);
      }
      return {
        success: true,
        token: response.token
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get stored user
  getStoredUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check if authenticated
  isAuthenticated() {
    return !!apiClient.getToken();
  }
};

export default authService;
