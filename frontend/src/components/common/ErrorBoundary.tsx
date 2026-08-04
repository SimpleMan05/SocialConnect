import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorCard } from "./ErrorCard";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Swap this for a real error-reporting call (Sentry, etc.) later -
    // for now it just keeps the crash visible in dev tools instead of silent.
    console.error("Unhandled render error:", error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ error: null });
    window.location.href = "/";
  };

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-surface-1 p-6 dark:bg-surface-0-dark">
          <div className="w-full max-w-sm">
            <ErrorCard
              title="Something broke"
              message="This page hit an unexpected error. Going back to the home feed usually fixes it."
              onRetry={this.handleReset}
            />
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
