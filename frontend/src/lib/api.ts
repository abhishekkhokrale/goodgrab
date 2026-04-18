import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('gg_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const authApi = {
  register: (data: { firstName: string; lastName: string; email: string; password: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// Products
export const productsApi = {
  getAll: (params?: { category?: string; search?: string; page?: number; limit?: number; sort?: string }) =>
    api.get('/products', { params }),
  getFeatured: () => api.get('/products/featured'),
  getBySlug: (slug: string) => api.get(`/products/${slug}`),
};

// Categories
export const categoriesApi = {
  getAll: () => api.get('/categories'),
};

// Cart
export const cartApi = {
  get: () => api.get('/cart'),
  add: (productId: string, quantity: number) => api.post('/cart', { productId, quantity }),
  update: (itemId: string, quantity: number) => api.patch(`/cart/${itemId}`, { quantity }),
  remove: (itemId: string) => api.delete(`/cart/${itemId}`),
  clear: () => api.delete('/cart'),
};

// Orders
export const ordersApi = {
  create: (data: {
    deliveryName: string;
    deliveryPhone: string;
    deliveryAddress: string;
    deliveryCity: string;
    deliveryPincode: string;
    notes?: string;
  }) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  getById: (id: string) => api.get(`/orders/${id}`),
};

// Payments
export const paymentsApi = {
  createOrderPayment: (orderId: string) =>
    api.post(`/payments/order/${orderId}/create`),
  verifyOrderPayment: (
    orderId: string,
    data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string },
  ) => api.post(`/payments/order/${orderId}/verify`, data),
  createSubscriptionPayment: (subId: string) =>
    api.post(`/payments/subscription/${subId}/create`),
  verifySubscriptionPayment: (
    subId: string,
    data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string },
  ) => api.post(`/payments/subscription/${subId}/verify`, data),
};

// Subscriptions
export const subscriptionsApi = {
  getPlans: () => api.get('/subscriptions/plans'),
  subscribe: (planId: string) => api.post('/subscriptions/subscribe', { planId }),
  getMySubscriptions: () => api.get('/subscriptions/my'),
};

// Users
export const usersApi = {
  updateProfile: (data: { firstName?: string; lastName?: string; phone?: string; address?: string; city?: string; pincode?: string }) =>
    api.patch('/users/me', data),
};
