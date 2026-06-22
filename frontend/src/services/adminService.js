import api from './api'

class AdminService {
  // Dashboard stats
  async getDashboardStats() {
    const response = await api.get('/admin/dashboard')
    return response.data
  }

  // User management
  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params })
    return response.data
  }

  async toggleUserBlock(userId) {
    const response = await api.put(`/admin/users/${userId}/toggle-block`)
    return response.data
  }

  // Order management
  async getAllOrders(params = {}) {
    const normalized = { ...params }
    if (normalized.deleted === true) normalized.deleted = 'true'
    if (normalized.deleted === false) normalized.deleted = 'false'
    const response = await api.get('/admin/orders', { params: normalized })
    return response.data
  }

  async getOrderById(orderId) {
    const response = await api.get(`/admin/orders/${orderId}`)
    return response.data
  }

  async updateOrderStatus(orderId, status) {
    const response = await api.put(`/admin/orders/${orderId}/status`, { status })
    return response.data
  }

  async softDeleteOrder(orderId) {
    const response = await api.put(`/admin/orders/${orderId}/delete`)
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete order')
    }
    return response.data
  }

  async restoreOrder(orderId) {
    const response = await api.put(`/admin/orders/${orderId}/restore`)
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to restore order')
    }
    return response.data
  }

  async permanentlyDeleteOrder(orderId) {
    const response = await api.delete(`/admin/orders/${orderId}/permanent`)
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to permanently delete order')
    }
    return response.data
  }

  async bulkDeleteOrders(orderIds) {
    const response = await api.post('/admin/orders/bulk-delete', { orderIds })
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete orders')
    }
    return response.data
  }

  async deleteAllTrash() {
    const response = await api.delete('/admin/orders/trash/all')
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to empty trash')
    }
    return response.data
  }

  async deleteOrdersByDate(date) {
    const response = await api.delete('/admin/orders/trash/by-date', {
      params: { date },
    })
    if (!response.data?.success) {
      throw new Error(response.data?.message || 'Failed to delete orders by date')
    }
    return response.data
  }

  // Analytics
  async getSalesAnalytics(params = {}) {
    const response = await api.get('/admin/analytics/sales', { params })
    return response.data
  }

  // Category management
  async createCategory(categoryData, config = {}) {
    const response = await api.post('/admin/categories', categoryData, config)
    return response.data
  }

  async updateCategory(categoryId, categoryData, config = {}) {
    const response = await api.put(`/admin/categories/${categoryId}`, categoryData, config)
    return response.data
  }

  async deleteCategory(categoryId) {
    const response = await api.delete(`/admin/categories/${categoryId}`)
    return response.data
  }

  // Food item management
  async getAllFoodItems(params = {}) {
    const response = await api.get('/admin/food-items', { params })
    return response.data
  }

  async createFoodItem(foodItemData, config = {}) {
    const response = await api.post('/admin/food-items', foodItemData, {
      ...config,
      headers: {
        ...config.headers,
        'Content-Type': null,
      },
    })
    return response.data
  }

  async updateFoodItem(itemId, foodItemData, config = {}) {
    const response = await api.put(`/admin/food-items/${itemId}`, foodItemData, {
      ...config,
      headers: {
        ...config.headers,
        'Content-Type': null,
      },
    })
    return response.data
  }

  async deleteFoodItem(itemId) {
    const response = await api.delete(`/admin/food-items/${itemId}`)
    return response.data
  }

  // Settings
  async getSettings() {
    const response = await api.get('/admin/settings')
    return response.data
  }

  async updateSettings(settingsData) {
    const response = await api.put('/admin/settings', settingsData)
    return response.data
  }

  // User details and orders
  async getUserDetails(userId) {
    const response = await api.get(`/admin/users/${userId}`)
    return response.data
  }

  async getUserOrders(userId) {
    const response = await api.get(`/admin/users/${userId}/orders`)
    return response.data
  }

  // Notifications
  async getNotificationCount() {
    const response = await api.get('/admin/notifications/count')
    return response.data
  }
}

export const adminService = new AdminService()