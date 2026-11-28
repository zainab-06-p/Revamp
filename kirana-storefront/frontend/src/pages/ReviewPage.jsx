import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import reviewService from '../services/reviewService.js';

// ============================================================================
// REVIEW PAGE COMPONENT
// ============================================================================

export const ReviewPage = () => {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [stats, setStats] = useState(null);
  const [hoveredRating, setHoveredRating] = useState(0);
  const { shopSlug } = useAuth();

  useEffect(() => {
    loadReviews();
  }, [shopSlug]);

  const loadReviews = async () => {
    if (!shopSlug) return;

    setIsLoading(true);
    try {
      const result = await reviewService.getShopReviews(shopSlug);
      if (result.success) {
        setReviews(result.reviews);
        setStats(result.stats);
        setError('');
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content || !title) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const result = await reviewService.submitReview(
        shopSlug,
        rating,
        title,
        content
      );

      if (result.success) {
        setSuccess(true);
        setTitle('');
        setContent('');
        setRating(5);
        setTimeout(() => setSuccess(false), 3000);
        loadReviews();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkHelpful = async (reviewId) => {
    try {
      await reviewService.markHelpful(reviewId);
      loadReviews();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">⭐ Reviews</h1>
          <p className="text-gray-600">Share your experience and read what others think</p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="bg-white rounded-lg p-8 border-2 border-gray-200 mb-8">
            <div className="grid grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {stats.avgRating}
                </div>
                <div className="flex justify-center gap-1 mb-2">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={i < Math.round(stats.avgRating) ? 'text-yellow-400' : 'text-gray-300'}
                    >
                      ⭐
                    </span>
                  ))}
                </div>
                <p className="text-gray-600">Average Rating</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">
                  {stats.totalReviews}
                </div>
                <p className="text-gray-600">Total Reviews</p>
              </div>
              <div className="text-center">
                <div className="space-y-1">
                  {[5, 4, 3, 2, 1].map(r => (
                    <div key={r} className="flex items-center justify-between text-sm">
                      <span>{r}⭐</span>
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-400 h-2 rounded-full"
                          style={{
                            width: `${
                              stats.totalReviews > 0
                                ? (stats.ratingDistribution[r] / stats.totalReviews) * 100
                                : 0
                            }%`
                          }}
                        ></div>
                      </div>
                      <span className="ml-2">{stats.ratingDistribution[r]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Write Review Form */}
        <div className="bg-white rounded-lg p-8 border-2 border-gray-200 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">✍️ Write a Review</h2>

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-lg mb-6 flex items-start gap-3">
              <span className="text-2xl">✅</span>
              <div>
                <h3 className="font-bold">Thank you!</h3>
                <p>Your review has been submitted and is pending approval.</p>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg mb-6 flex items-start gap-3">
              <span className="text-2xl">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Rating */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-3">
                Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRating(r)}
                    onMouseEnter={() => setHoveredRating(r)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="text-4xl transition transform hover:scale-125"
                  >
                    {r <= (hoveredRating || rating) ? '⭐' : '☆'}
                  </button>
                ))}
              </div>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Review Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your experience..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your detailed experience..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 outline-none resize-none"
                rows={6}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-3 rounded-lg hover:shadow-lg transition disabled:opacity-50"
            >
              {isLoading ? '⏳ Submitting...' : '📤 Submit Review'}
            </button>
          </form>
        </div>

        {/* Reviews List */}
        {isLoading && reviews.length === 0 ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-500">Loading reviews...</p>
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-lg p-12 text-center border-2 border-gray-200">
            <p className="text-xl text-gray-500 mb-2">📭 No reviews yet</p>
            <p className="text-gray-400">Be the first to share your experience!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">👥 Customer Reviews</h2>
            {reviews.map(review => (
              <div
                key={review.id}
                className="bg-white rounded-lg p-6 border-2 border-gray-200 hover:border-blue-300 transition"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800">
                      {review.title}
                    </h3>
                    <p className="text-sm text-gray-500">{review.customer_name}</p>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={
                          i < review.rating
                            ? 'text-yellow-400'
                            : 'text-gray-300'
                        }
                      >
                        ⭐
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-gray-700 mb-4">{review.content}</p>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-gray-500">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                  <button
                    onClick={() => handleMarkHelpful(review.id)}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    👍 Helpful ({review.helpful_count})
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewPage;
