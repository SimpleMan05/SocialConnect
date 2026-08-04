import { useEffect } from "react";
import { RouterProvider } from "react-router-dom";
import { Toaster } from "sonner";
import { router } from "./routes/router";
import { useAuthStore } from "./store/authStore";
import { LoginGateModal } from "./components/common/LoginGateModal";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { useThemeStore } from "./store/themeStore";

export default function App() {
  const initializeAuth = useAuthStore((s) => s.initializeAuth);
  // Touching the theme store here just ensures it's initialized (and the
  // dark class applied) before first paint, even if no component reads it yet.
  useThemeStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <LoginGateModal />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            fontSize: "14px",
          },
        }}
      />
    </ErrorBoundary>
  );
}
