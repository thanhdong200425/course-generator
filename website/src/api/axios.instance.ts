import axios, { AxiosError } from "axios";
import { storage } from "../utils/storage.utils";
import { configs } from "../configs";

const axiosInstance = axios.create({
  baseURL: configs.apiBaseUrl,
  timeout: 0,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Inject JWT
axiosInstance.interceptors.request.use(
  (config) => {
    const token = storage.get<string>("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Standardize and Global Errors
axiosInstance.interceptors.response.use(
  (response) => {
    // Return the response data directly as defined in our types
    return response.data;
  },
  (error: AxiosError) => {
    const { response } = error;

    if (response) {
      switch (response.status) {
        case 401: {
          const requestUrl = error.config?.url ?? "";
          const isLoginAttempt =
            requestUrl.endsWith("/auth/login") ||
            requestUrl.endsWith("/admin/auth/login");

          if (!isLoginAttempt) {
            storage.remove("auth_token");
            if (window.location.pathname !== "/login") {
              window.location.href = "/login";
            }
          }
          break;
        }
        case 500:
          console.error("SERVER ERROR: The server encountered an issue.");
          break;
        default:
          console.error(`API ERROR: ${response.status}`, response.data);
      }
    } else {
      console.error("NETWORK ERROR: Could not connect to the server.");
    }

    return Promise.reject(error);
  },
);

export { axiosInstance };
export default axiosInstance;
