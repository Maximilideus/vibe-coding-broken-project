import axios from "axios";

const API = axios.create({
  baseURL: "/api",
});

// Add auth token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Products
export const fetchProducts = (params) => API.get("/products", { params });
export const fetchProductById = (id) => API.get(`/products/${id}`);

// Auth
export const loginUser = (data) => API.post("/auth/login", data);
export const registerUser = (data) => API.post("/auth/register", data);

// Cart
export const fetchCart = () => API.get("/cart");
export const addToCart = (data) => API.post("/cart", data);
export const removeFromCart = (productId) => API.delete(`/cart/${productId}`);
export const clearCart = () => API.delete("/cart");

// Orders — FIX #17: now accepts payload (cart items from frontend)
export const createOrder = (data) => API.post("/orders", data);
export const fetchOrders = () => API.get("/orders");

export default API;
