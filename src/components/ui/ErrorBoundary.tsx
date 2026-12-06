import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly fallbackTitle?: string;
}

interface ErrorBoundaryState {
  readonly errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { errorMessage: null };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { errorMessage: error.message || 'Unexpected rendering error' };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('KERALAM.EXE runtime error:', error, info);
  }

  public override render(): ReactNode {
    if (this.state.errorMessage) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#101613',
            color: '#f6f3e8',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: 520,
              background: 'rgba(20, 32, 25, 0.95)',
              border: '1px solid rgba(245, 185, 66, 0.45)',
              borderRadius: 14,
              padding: 24,
            }}
          >
            <h2 style={{ color: '#f5b942', marginBottom: 10 }}>
              {this.props.fallbackTitle ?? '3D Scene Could Not Initialize'}
            </h2>
            <p style={{ fontSize: 14, lineHeight: 1.5, color: '#d7dfd9', marginBottom: 12 }}>
              {this.state.errorMessage}
            </p>
            <p style={{ fontSize: 13, color: '#9fb0a4' }}>
              Make sure hardware acceleration / WebGL is enabled in your browser and open the game
              via the Vite URL (for example <code>http://localhost:5173</code> or{' '}
              <code>http://127.0.0.1:5173</code>), not by opening <code>index.html</code> directly.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
