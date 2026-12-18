import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '') || '/api';

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' }
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.error || error.message || 'Something went wrong. Please try again.';
    if (error.response?.status === 401 && !error.config?.skipAuthRedirect) {
      window.dispatchEvent(new CustomEvent('shopzone:unauthorized', { detail: message }));
    }
    return Promise.reject(new Error(message));
  }
);

export const endpoints = {
  products: (params) => api.get('/products', { params }),
  product: (id) => api.get(`/products/${id}`),
  reviews: (id) => api.get(`/products/${id}/reviews`),
  addReview: (id, data) => api.post(`/products/${id}/reviews`, data),
  categories: () => api.get('/shop/categories'),
  cart: () => api.get('/shop/cart'),
  saveCart: (items) => api.put('/shop/cart', { items }),
  wishlist: () => api.get('/shop/wishlist'),
  saveWishlist: (ids) => api.put('/shop/wishlist', { ids }),
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data, { skipAuthRedirect: true }),
  me: () => api.get('/auth/me', { skipAuthRedirect: true }),
  updateProfile: (data) => api.put('/auth/me', data),
  createOrder: (data) => api.post('/orders', data),
  myOrders: () => api.get('/orders/mine'),
  order: (id) => api.get(`/orders/${id}`),
  adminOrders: () => api.get('/orders/admin/all'),
  updateOrder: (id, status) => api.patch(`/orders/admin/${id}`, { status }),
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
  updateUserRole: (id, role) => api.patch(`/admin/users/${id}`, { role }),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`),
  createCategory: (data) => api.post('/shop/categories', data),
  updateCategory: (id, data) => api.put(`/shop/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/shop/categories/${id}`)
};

export default api;
