// API Service Layer - Kojec Paint React App
// Tất cả các gọi API đến Express backend

const BASE_URL = '/api';

// Helper request
const request = async (url, options = {}) => {
  const token = localStorage.getItem('kojec_token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${url}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Lỗi kết nối server');
  }
  return res.json();
};

// ─── AUTH ───────────────────────────────────────────────────────────────────
export const login = (username, password) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });

// ─── COMPANY INFO ────────────────────────────────────────────────────────────
export const getCompanyInfo = () => request('/company');
export const updateCompanyInfo = (data) =>
  request('/company', { method: 'PUT', body: JSON.stringify(data) });

// ─── BANNERS ─────────────────────────────────────────────────────────────────
export const getBanners = () => request('/banners');
export const createBanner = (data) =>
  request('/banners', { method: 'POST', body: JSON.stringify(data) });
export const deleteBanner = (id) =>
  request(`/banners/${id}`, { method: 'DELETE' });

// ─── AUTH API ────────────────────────────────────────────────────────────────
export const changePassword = (data) => request('/auth/change-password', { method: 'POST', body: JSON.stringify(data) });

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export const getProducts = () => request('/products');
export const getProductById = (id) => request(`/products/${id}`);
export const createProduct = (data) =>
  request('/products', { method: 'POST', body: JSON.stringify(data) });
export const updateProduct = (id, data) =>
  request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteProduct = (id) =>
  request(`/products/${id}`, { method: 'DELETE' });

// ─── COLORS ──────────────────────────────────────────────────────────────────
export const getColors = () => request('/colors');
export const createColor = (data) =>
  request('/colors', { method: 'POST', body: JSON.stringify(data) });
export const updateColor = (id, data) =>
  request(`/colors/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteColor = (id) =>
  request(`/colors/${id}`, { method: 'DELETE' });

// ─── STORES ──────────────────────────────────────────────────────────────────
export const getStores = () => request('/stores');
export const createStore = (data) =>
  request('/stores', { method: 'POST', body: JSON.stringify(data) });
export const updateStore = (id, data) =>
  request(`/stores/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteStore = (id) =>
  request(`/stores/${id}`, { method: 'DELETE' });

// ─── ARTICLES ───────────────────────────────────────────────────────────────
export const getArticles = () => request('/articles');
export const getArticleById = (id) => request(`/articles/${id}`);
export const createArticle = (data) => request('/articles', { method: 'POST', body: JSON.stringify(data) });
export const updateArticle = (id, data) => request(`/articles/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteArticle = (id) => request(`/articles/${id}`, { method: 'DELETE' });

// ─── PROJECTS ───────────────────────────────────────────────────────────────
export const getProjects = () => request('/projects');
export const getProjectById = (id) => request(`/projects/${id}`);
export const createProject = (data) => request('/projects', { method: 'POST', body: JSON.stringify(data) });
export const updateProject = (id, data) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteProject = (id) => request(`/projects/${id}`, { method: 'DELETE' });

// ─── CONTACTS ───────────────────────────────────────────────────────────────
export const getContacts = () => request('/contacts');
export const submitContact = (data) => request('/contacts', { method: 'POST', body: JSON.stringify(data) });
export const markContactRead = (id) => request(`/contacts/${id}/read`, { method: 'PUT' });
export const deleteContact = (id) => request(`/contacts/${id}`, { method: 'DELETE' });

// ─── UPLOAD IMAGE ────────────────────────────────────────────────────────────
export const uploadImage = async (file) => {
  const token = localStorage.getItem('kojec_token');
  const formData = new FormData();
  formData.append('image', file);
  return fetch(`${BASE_URL}/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  }).then((r) => r.json());
};
