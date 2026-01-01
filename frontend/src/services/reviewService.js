import api from './api'

class ReviewService {
  // User
  async createReview(payload) {
    const res = await api.post('/reviews', payload)
    return res.data
  }

  // Public (approved only)
  async getFoodItemReviews(foodId, params = {}) {
    const res = await api.get(`/reviews/food/${foodId}`, { params })
    return res.data
  }

  async getApprovedReviews(params = {}) {
    const res = await api.get('/reviews/approved', { params })
    return res.data
  }

  // Admin
  async getAllReviews(params = {}) {
    const res = await api.get('/reviews/admin/all', { params })
    return res.data
  }

  async updateReviewStatus(reviewId, status) {
    const res = await api.put(`/reviews/admin/${reviewId}/status`, { status })
    return res.data
  }

  async deleteReview(reviewId) {
    const res = await api.delete(`/reviews/admin/${reviewId}`)
    return res.data
  }

  async getReviewAnalytics(params = {}) {
    const res = await api.get('/reviews/admin/analytics', { params })
    return res.data
  }
}

export const reviewService = new ReviewService()
