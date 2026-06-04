// src/api/services.js
// All API calls in one place — clean and reusable

import api from './axios';

// ════════════════════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════════════════════
export const authAPI = {
  register:       (data)            => api.post('/auth/register', data),
  login:          (data)            => api.post('/auth/login', data),
  getMe:          ()                => api.get('/auth/me'),
  updateProfile:  (data)            => api.put('/auth/profile', data),
  changePassword: (data)            => api.put('/auth/password', data),
  addAddress:     (data)            => api.post('/auth/address', data),
  deleteAddress:  (addressId)       => api.delete(`/auth/address/${addressId}`),
  getStats:       ()                => api.get('/users/stats'),
};

// ════════════════════════════════════════════════════════════
// PRODUCTS
// ════════════════════════════════════════════════════════════
export const productAPI = {
  getAll:        (params)  => api.get('/products', { params }),
  getFeatured:   ()        => api.get('/products/featured'),
  getCategories: ()        => api.get('/products/categories'),
  getById:       (id)      => api.get(`/products/${id}`),
  addReview:     (id, data)=> api.post(`/products/${id}/review`, data),
};

// ════════════════════════════════════════════════════════════
// CART
// ════════════════════════════════════════════════════════════
export const cartAPI = {
  get:           ()                         => api.get('/cart'),
  add:           (productId, quantity)      => api.post('/cart', { productId, quantity }),
  update:        (productId, quantity)      => api.put(`/cart/${productId}`, { quantity }),
  remove:        (productId)               => api.delete(`/cart/${productId}`),
  clear:         ()                         => api.delete('/cart'),
};

// ════════════════════════════════════════════════════════════
// ORDERS
// ════════════════════════════════════════════════════════════
export const orderAPI = {
  place:         (data)    => api.post('/orders', data),
  getAll:        (params)  => api.get('/orders', { params }),
  getById:       (id)      => api.get(`/orders/${id}`),
  cancel:        (id, data)=> api.put(`/orders/${id}/cancel`, data),
};

// ════════════════════════════════════════════════════════════
// ADMIN
// ════════════════════════════════════════════════════════════
export const adminAPI = {
  getDashboard:      ()           => api.get('/admin/dashboard'),

  // Products
  getProducts:       (params)     => api.get('/admin/products', { params }),
  createProduct:     (data)       => api.post('/admin/products', data),
  updateProduct:     (id, data)   => api.put(`/admin/products/${id}`, data),
  deleteProduct:     (id)         => api.delete(`/admin/products/${id}`),
  updateStock:       (id, stock)  => api.patch(`/admin/products/${id}/stock`, { stock }),

  // Orders
  getAllOrders:       (params)     => api.get('/admin/orders', { params }),
  getOrderById:      (id)         => api.get(`/admin/orders/${id}`),
  updateOrderStatus: (id, data)   => api.put(`/admin/orders/${id}/status`, data),

  // Users
  getAllUsers:        (params)     => api.get('/admin/users', { params }),
  toggleUserStatus:  (id)         => api.patch(`/admin/users/${id}/toggle`),
};
