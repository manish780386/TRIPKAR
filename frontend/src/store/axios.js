import axios from "axios";
import useAuthStore from "../store/authStore";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({ baseURL: BASE_URL, headers: { "Content-Type": "application/json" }, timeout: 15000 });

let isRefreshing = false;
let failedQueue  = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

const PUBLIC = ["/auth/login/", "/auth/register/", "/auth/token/refresh/"];

api.interceptors.request.use((config) => {
  const isPublic = PUBLIC.some((ep) => config.url?.includes(ep));
  if (!isPublic) {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (err) => Promise.reject(err));

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status   = error.response?.status;

    if (!error.response) return Promise.reject({ isNetworkError: true, isOffline: !navigator.onLine, message: !navigator.onLine ? "You are offline." : "Server unreachable.", original: error });

    if (status === 401 && !original._retry) {
      if (isRefreshing) return new Promise((resolve, reject) => { failedQueue.push({ resolve, reject }); }).then((token) => { original.headers.Authorization = `Bearer ${token}`; return api(original); });

      original._retry = true;
      isRefreshing    = true;

      const { refreshToken, setTokens, logout } = useAuthStore.getState();
      if (!refreshToken) { isRefreshing = false; processQueue(error); logout(); window.location.href = "/login"; return Promise.reject(error); }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh: refreshToken }, { timeout: 10000 });
        setTokens(data.access, refreshToken);
        original.headers.Authorization = `Bearer ${data.access}`;
        processQueue(null, data.access);
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr);
        logout();
        window.location.href = "/login";
        return Promise.reject(refreshErr);
      } finally { isRefreshing = false; }
    }

    return Promise.reject(error);
  }
);

export const apiGet    = (url, config)       => api.get(url, config).then((r) => r.data);
export const apiPost   = (url, data, config) => api.post(url, data, config).then((r) => r.data);
export const apiPatch  = (url, data, config) => api.patch(url, data, config).then((r) => r.data);
export const apiDelete = (url, config)       => api.delete(url, config).then((r) => r.data);

export default api;