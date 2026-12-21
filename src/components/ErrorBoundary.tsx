import React from 'react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] flex items-center justify-center p-6">
          <div className="max-w-[480px] w-full rounded-[8px] border border-[var(--hairline)] p-8 text-center space-y-4">
            <p className="label-kicker text-[var(--ink-soft)]">Something went wrong</p>
            <h1 className="text-[24px] font-semibold text-[var(--ink)]">Unable to load view</h1>
            <p className="text-[14px] text-[var(--ink-soft)] break-words">
              {this.state.message}
            </p>
            <div className="pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={() => window.location.reload()}
              >
                Reload page
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
