import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="container mx-auto max-w-2xl bg-red-50 border border-red-200 text-red-800 p-8 rounded-lg text-center shadow-lg">
                <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
                <h2 className="mt-4 text-2xl font-bold">Something Went Wrong</h2>
                <p className="mt-2 text-md">A critical error occurred that prevented this page from rendering. Please refresh the page to try again.</p>
                <Button onClick={() => window.location.reload()} className="mt-6 bg-red-600 hover:bg-red-700 text-white">
                    Refresh Page
                </Button>
                {this.state.error && (
                    <details className="mt-6 text-left text-xs bg-red-100 p-2 rounded">
                        <summary className="cursor-pointer font-medium">Error Details</summary>
                        <pre className="mt-2 p-2 rounded overflow-auto whitespace-pre-wrap">
                            <code>
                                {this.state.error.toString()}
                                {this.state.error.stack && `\n\n${this.state.error.stack}`}
                            </code>
                        </pre>
                    </details>
                )}
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;