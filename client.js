// frontend/src/api/client.js
import axios from 'axios';

const BASE = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ag_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — auto logout
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ag_token');
      localStorage.removeItem('ag_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// ── AUTH ──────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  me:       ()     => api.get('/auth/me'),
};

// ── DOCTORS ───────────────────────────────────────────
export const doctorsAPI = {
  getAll:       (params) => api.get('/doctors', { params }),
  getOne:       (id)     => api.get(`/doctors/${id}`),
  add:          (data)   => api.post('/doctors', data),
  update:       (id, d)  => api.patch(`/doctors/${id}`, d),
  delete:       (id)     => api.delete(`/doctors/${id}`),
  verifyGoogle: (id, q)  => api.post(`/doctors/${id}/verify-google`, { search_query: q }),
};

// ── HEALTH ────────────────────────────────────────────
export const healthAPI = {
  getMy:   ()     => api.get('/health/my'),
  log:     (data) => api.post('/health', data),
  delete:  (id)   => api.delete(`/health/${id}`),
  adminAll:()     => api.get('/health/admin/all'),
};

// ── CONSULTATIONS ─────────────────────────────────────
export const consultsAPI = {
  book:        (data)       => api.post('/consults', data),
  getMy:       ()           => api.get('/consults/my'),
  adminAll:    ()           => api.get('/consults/admin/all'),
  updateStatus:(id, status) => api.patch(`/consults/${id}/status`, { status }),
  delete:      (id)         => api.delete(`/consults/${id}`),
};

// ── CONTACTS ──────────────────────────────────────────
export const contactsAPI = {
  send:     (data) => api.post('/contacts', data),
  adminAll: ()     => api.get('/contacts/admin/all'),
  markRead: (id)   => api.patch(`/contacts/${id}/read`),
  delete:   (id)   => api.delete(`/contacts/${id}`),
};

// ── AI ────────────────────────────────────────────────
export const aiAPI = {
  chat:         (message, history) => api.post('/ai/chat', { message, history }),
  exercisePlan: (context)          => api.post('/ai/exercise-plan', { context }),
  dietPlan:     (context)          => api.post('/ai/diet-plan', { context }),
};

// ── ADMIN ─────────────────────────────────────────────
export const adminAPI = {
  stats:       ()     => api.get('/admin/stats'),
  users:       ()     => api.get('/admin/users'),
  deleteUser:  (id)   => api.delete(`/admin/users/${id}`),
  toggleUser:  (id)   => api.patch(`/admin/users/${id}/toggle`),
};

export default api;
