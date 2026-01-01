import api from './api'

export const dealService = {
  getDeals: async () => {
    const response = await api.get('/deals')
    return response.data
  },

  getAllDeals: async () => {
    const response = await api.get('/deals/admin')
    return response.data
  },

  createDeal: async (dealData) => {
    const isFormData = dealData instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': null } } : {};
    const response = await api.post('/deals', dealData, config)
    return response.data
  },

  updateDeal: async (id, dealData) => {
    const isFormData = dealData instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': null } } : {};
    const response = await api.put(`/deals/${id}`, dealData, config)
    return response.data
  },

  deleteDeal: async (id) => {
    const response = await api.delete(`/deals/${id}`)
    return response.data
  }
}
