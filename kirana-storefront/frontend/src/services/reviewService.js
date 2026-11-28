import { apiClient } from './apiClient.js';

// ============================================================================
// REVIEWS SERVICE
// ============================================================================

export const reviewService = {
  // Create review
  async submitReview(shopSlug, rating, title, content) {
    try {
      const response = await apiClient.post('/reviews/create', {
        shopSlug,
        rating,
        title,
        content
      });

      return {
        success: true,
        review: response.review,
        message: response.message
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get shop reviews (public)
  async getShopReviews(shopSlug, sortBy = 'recent') {
    try {
      const response = await apiClient.get(
        `/reviews/shop/${shopSlug}?sortBy=${sortBy}`
      );
      return {
        success: true,
        reviews: response.reviews,
        stats: response.stats
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Get my reviews
  async getMyReviews(shopSlug = null) {
    try {
      let endpoint = '/reviews/my-reviews';
      if (shopSlug) {
        endpoint += `?shopSlug=${shopSlug}`;
      }
      const response = await apiClient.get(endpoint);
      return {
        success: true,
        reviews: response.reviews,
        count: response.count
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Mark review as helpful
  async markHelpful(reviewId) {
    try {
      const response = await apiClient.post(`/reviews/${reviewId}/helpful`, {});
      return {
        success: true,
        helpful_count: response.helpful_count
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }
};

export default reviewService;
