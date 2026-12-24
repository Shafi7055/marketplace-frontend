import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8011/api" });
api.interceptors.request.use(config => {
  const token = localStorage.getItem("gb_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, error => Promise.reject(error.response?.data || error));
export default api;
