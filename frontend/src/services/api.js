import axios from 'axios';

// En producción (Docker/AWS) usamos rutas relativas → Nginx hace de proxy
// En desarrollo local puedes cambiar a http://localhost:808x
const BASE = '';   // relativo

const catalog = axios.create({ baseURL: `${BASE}/api`, headers: { 'Content-Type': 'application/json' } });
const booking = axios.create({ baseURL: `${BASE}/api`, headers: { 'Content-Type': 'application/json' } });
const users   = axios.create({ baseURL: `${BASE}/api/v1`, headers: { 'Content-Type': 'application/json' } });

const attachToken = (config) => {
  const token = localStorage.getItem('asere_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

catalog.interceptors.request.use(attachToken);
booking.interceptors.request.use(attachToken);
users.interceptors.request.use(attachToken);

// CATALOG
export const getServices = () => catalog.get('/services');
export const getAllServices = () => catalog.get('/services/all');
export const getServiceById = (id) => catalog.get(`/services/${id}`);
export const getFeaturedServices = () => catalog.get('/services/featured');
export const createService = (data) => catalog.post('/services', data);
export const updateService = (id, data) => catalog.put(`/services/${id}`, data);
export const deleteService = (id) => catalog.delete(`/services/${id}`);

export const getProducts = () => catalog.get('/products');
export const getAllProducts = () => catalog.get('/products/all');
export const getProductById = (id) => catalog.get(`/products/${id}`);
export const getFeaturedProducts = () => catalog.get('/products/featured');
export const createProduct = (data) => catalog.post('/products', data);
export const updateProduct = (id, data) => catalog.put(`/products/${id}`, data);
export const deleteProduct = (id) => catalog.delete(`/products/${id}`);
export const updateProductStock = (id, quantity) => catalog.patch(`/products/${id}/stock`, { quantity });

export const getBarbers = () => catalog.get('/barbers');
export const getAllBarbers = () => catalog.get('/barbers/all');
export const getBarberById = (id) => catalog.get(`/barbers/${id}`);

// BOOKING
export const getAppointments = () => booking.get('/appointments');
export const createAppointment = (data) => booking.post('/appointments', data);
export const updateAppointmentStatus = (id, status) => booking.patch(`/appointments/${id}/status`, { status });
export const deleteAppointment = (id) => booking.delete(`/appointments/${id}`);
export const createOrder = (data) => booking.post('/orders', data);
export const getOrders = () => booking.get('/orders');
export const updateOrderStatus = (id, status) => booking.patch(`/orders/${id}/status`, { status });

// USERS / AUTH
export const registerUser = (data) => users.post('/auth/register', data);
export const loginUser = (data) => users.post('/auth/login', data);
export const getUserById = (id) => users.get(`/users/${id}`);
export const getAllUsers = () => users.get('/users');
export const changeUserRole = (id, role) => users.put(`/users/${id}/role`, { role });
export const updateTetrisScore = (id, score) => users.post(`/users/${id}/tetris-score`, { score });
export const useFreeCut = (id) => users.post(`/users/${id}/use-free-cut`);
