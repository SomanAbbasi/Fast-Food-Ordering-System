import api from './api'

class MenuService {
  // Get all categories
  async getCategories() {
    const response = await api.get('/menu/categories')
    // Backend shape: { success, count, data: Category[] }
    return response.data?.data || []
  }

  // Get all food items with filters
  async getFoodItems(params = {}) {
    const response = await api.get('/menu/items', { params })
    return response.data
  }

  // Get single food item
  async getFoodItem(id) {
    const response = await api.get(`/menu/items/${id}`)
    return response.data
  }

  // Search food items
  async searchFoodItems(query, limit = 10) {
    const response = await api.get('/menu/search', {
      params: { q: query, limit }
    })
    return response.data
  }

  // Get popular food items
  async getPopularItems(limit = 8) {
    const response = await api.get('/menu/popular', {
      params: { limit }
    })
    return response.data
  }

  // Get featured items for slider
  async getFeaturedItems() {
    const response = await api.get('/menu/food/featured')
    return response.data
  }

  // Toggle featured status
  async toggleFeatured(id, featuredDetails) {
    const response = await api.put(`/menu/food/${id}/featured`, { featuredDetails })
    return response.data
  }

  // Update featured details
  async updateFeaturedDetails(id, details) {
    const response = await api.put(`/menu/food/${id}/featured-details`, details)
    return response.data
  }

  // Get public settings (delivery fee, min order, etc.)
  async getPublicSettings() {
    const response = await api.get('/menu/settings')
    return response.data
  }
}

export const menuService = new MenuService()