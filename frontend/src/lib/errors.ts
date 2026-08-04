import { AxiosError } from "axios";
import { APP_NAME } from "../config/site";

/**
 * Every backend error response follows the ApiError shape:
 * { statusCode, data: null, message, success: false, errors: [] }
 * This pulls the right message out regardless of whether the failure was
 * a network error, a timeout, or a real 4xx/5xx from the API.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const backendMessage = error.response?.data?.message;
    if (backendMessage) return backendMessage;

    if (error.code === "ERR_NETWORK") {
      return `Can't reach ${APP_NAME} right now. Check your connection and try again.`;
    }
    if (error.code === "ECONNABORTED") {
      return "That took too long to respond. Try again.";
    }
    if (error.response?.status === 404) {
      return "That doesn't exist, or it's been removed.";
    }
    if (error.response?.status === 403) {
      return "You don't have permission to do that.";
    }
    if (error.response && error.response.status >= 500) {
      return "Something went wrong on our end. Try again in a moment.";
    }
  }

  if (error instanceof Error) return error.message;

  return "Something went wrong.";
}

export function getErrorStatus(error: unknown): number | null {
  if (error instanceof AxiosError) {
    return error.response?.status ?? null;
  }
  return null;
}
