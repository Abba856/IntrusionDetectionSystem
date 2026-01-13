import axios from "axios";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8001/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000, // Reduced timeout to quickly fallback to webcam
});

// Add auth token and required query parameters to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add required query parameter for this backend
    if (!config.params) {
      config.params = {};
    }
    config.params.self = true;

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle network errors and fallback to webcam
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If it's a network error or 404, allow the app to continue with webcam
    if (error.code === "ERR_NETWORK" || error.response?.status === 404) {
      // Don't retry network errors for certain endpoints
      if (
        originalRequest.url.includes("/cameras") ||
        originalRequest.url.includes("/status") ||
        originalRequest.url.includes("/zones") ||
        originalRequest.url.includes("/events")
      ) {
        // Return a mock response to allow fallback to webcam
        return Promise.reject(error);
      }
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Try to refresh token
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const response = await axios.post(
            `${API_BASE_URL}/auth/refresh`,
            {
              refresh_token: refreshToken,
            },
            {
              params: { self: true }, // Add required parameter
            }
          );

          const { access_token } = response.data;
          localStorage.setItem("accessToken", access_token);

          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Redirect to login if refresh fails
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          window.location.href = "/login";
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
