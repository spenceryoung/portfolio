import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import { Link } from "react-router";

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Something went wrong rendering this page:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-2xl py-12 text-center">
          <h1 className="mt-2 text-3xl font-bold">Something went wrong on this page.</h1>
          <p className="mt-4 text-zinc-400">It's not you, it's me. Try reloading, or head back to the home page.</p>
          <div className="mt-8 flex justify-center gap-4">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-lg bg-sky-400 px-5 py-2 font-semibold text-zinc-900 transition-colors hover:bg-sky-300"
            >
              Reload
            </button>
            <Link
              to="/"
              className="rounded-lg border border-zinc-700 px-5 py-2 font-semibold text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
            >
              Back to camp
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}