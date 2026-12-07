import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'fragrance_hub_token';
export const USER_STORAGE_KEY = 'fragrance_hub_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Attach JWT Bearer token to every outgoing API request when available
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore storage access errors
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Normalize API error messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updatePassword: (payload) => api.put('/auth/password', payload).then((r) => r.data),
};

export const productApi = {
  getAll: (params = {}) => api.get('/products', { params }).then((r) => r.data),
  getById: (id) => api.get(`/products/${id}`).then((r) => r.data),
};

export const userApi = {
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  getAddresses: () => api.get('/users/addresses').then((r) => r.data),
  addAddress: (payload) => api.post('/users/addresses', payload).then((r) => r.data),
  updateAddress: (addressId, payload) =>
    api.put(`/users/addresses/${addressId}`, payload).then((r) => r.data),
  deleteAddress: (addressId) =>
    api.delete(`/users/addresses/${addressId}`).then((r) => r.data),
  getWishlist: () => api.get('/users/wishlist').then((r) => r.data),
  toggleWishlist: (productId) =>
    api.post('/users/wishlist/toggle', { productId }).then((r) => r.data),
  mergeWishlist: (productIds) =>
    api.post('/users/wishlist/merge', { productIds }).then((r) => r.data),
  removeFromWishlist: (productId) =>
    api.delete(`/users/wishlist/${productId}`).then((r) => r.data),
  getCart: () => api.get('/users/cart').then((r) => r.data),
  updateCart: (payload) => api.put('/users/cart', payload).then((r) => r.data),
  mergeCart: (payload) => api.post('/users/cart/merge', payload).then((r) => r.data),
  clearCart: () => api.delete('/users/cart').then((r) => r.data),
};

export const orderApi = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  getMyOrders: () => api.get('/orders/myorders').then((r) => r.data),
  getById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
};

export default api;
