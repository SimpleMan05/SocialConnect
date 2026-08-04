import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  // Fails loudly at dev-time rather than silently hitting a wrong URL later.
  console.error(
    "VITE_API_BASE_URL is not set. Copy .env.example to .env and fill it in."
  );
}

export const api = axios.create({
  baseURL,
  withCredentials: true, // required so accessToken/refreshToken cookies are sent cross-origin
});

// Marks a request as "already retried" so we never loop forever if the
// refresh endpoint itself starts returning 401.
interface RetryableConfig extends InternalAxiosRequestConfig {
  _retried?: boolean;
}

let isRefreshing = false;
let pendingQueue: Array<() => void> = [];

function resolveQueue() {
  pendingQueue.forEach((resolve) => resolve());
  pendingQueue = [];
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    const isAuthEndpoint =
      originalRequest?.url?.includes("/users/login") ||
      originalRequest?.url?.includes("/users/refresh-token");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retried &&
      !isAuthEndpoint
    ) {
      originalRequest._retried = true;

      if (isRefreshing) {
        // Another request already triggered a refresh; wait for it instead
        // of firing a second refresh-token call at the same time.
        await new Promise<void>((resolve) => pendingQueue.push(resolve));
        return api(originalRequest);
      }

      isRefreshing = true;
      try {
        await api.post("/users/refresh-token");
        isRefreshing = false;
        resolveQueue();
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        resolveQueue();
        // Refresh itself failed - the session is genuinely over.
        // Let the caller's own catch block handle showing a login prompt.
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
