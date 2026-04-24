import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// ─── Menu ───────────────────────────────────────────────────────────────────

export const fetchMenu = () => api.get("/menu").then((r) => r.data);

export const fetchMenuSalesStats = () => api.get("/menu/sales-stats").then((r) => r.data);

export const createMenuItem = (data) =>
  api.post("/menu", data).then((r) => r.data);

export const updateMenuItem = (id, data) =>
  api.put(`/menu/${id}`, data).then((r) => r.data);

export const deleteMenuItem = (id) =>
  api.delete(`/menu/${id}`).then((r) => r.data);

export const toggleMenuItem = (id) =>
  api.patch(`/menu/${id}/toggle`).then((r) => r.data);

// ─── Tables ─────────────────────────────────────────────────────────────────

export const fetchTables = () => api.get("/tables").then((r) => r.data);

export const createTable = (data) =>
  api.post("/tables", data).then((r) => r.data);

export const updateTable = (id, data) =>
  api.put(`/tables/${id}`, data).then((r) => r.data);

export const deleteTable = (id) =>
  api.delete(`/tables/${id}`).then((r) => r.data);

export const updateTableStatus = (id, status) =>
  api.patch(`/tables/${id}/status`, { status }).then((r) => r.data);

// ─── Orders ─────────────────────────────────────────────────────────────────

export const fetchOrders = (params) =>
  api.get("/orders", { params }).then((r) => r.data);

export const fetchOrderById = (id) =>
  api.get(`/orders/${id}`).then((r) => r.data);

export const createOrder = (data) =>
  api.post("/orders", data).then((r) => r.data);

export const updateOrderStatus = (id, status) =>
  api.patch(`/orders/${id}/status`, { status }).then((r) => r.data);

export const deleteOrder = (id) =>
  api.delete(`/orders/${id}`).then((r) => r.data);

// ─── Dashboard ──────────────────────────────────────────────────────────────

export const fetchDashboard = () => api.get("/dashboard").then((r) => r.data);

// ─── AI Menu ────────────────────────────────────────────────────────────────

export const getAISuggestions = (prompt) =>
  api.post("/ai-menu", { prompt }).then((r) => r.data);
