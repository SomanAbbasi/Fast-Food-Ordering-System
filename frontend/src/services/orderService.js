import api from './api'

class OrderService {
  // Create new order
  async createOrder(orderData) {
    // Backend route: POST /api/orders
    const response = await api.post('/orders', orderData)
    return response.data
  }

  // Get user's orders
  async getMyOrders(params = {}) {
    const response = await api.get('/orders/my-orders', { params })
    return response.data
  }

  // Get single order
  async getOrder(orderId) {
    const response = await api.get(`/orders/${orderId}`)
    return response.data
  }

  // Cancel order
  async cancelOrder(orderId, cancellationReason) {
    const response = await api.put(`/orders/${orderId}/cancel`, { cancellationReason })
    return response.data
  }

  // Track order
  async trackOrder(orderId) {
    const response = await api.get(`/orders/${orderId}/track`)
    return response.data
  }

  // Get all orders (admin)
  async getAllOrders(params = {}) {
    const response = await api.get('/admin/orders', { params })
    return response.data
  }

  // Update order status (admin)
  async updateOrderStatus(orderId, status) {
    const response = await api.put(`/admin/orders/${orderId}/status`, { status })
    return response.data
  }
}

export const orderService = new OrderService()