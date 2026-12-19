import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshIcon, StarFilledIcon } from './Icons';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary capturó un fallo de renderizado:', error, errorInfo);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface winter-backdrop flex items-center justify-center px-gutter-md">
          <div
            role="alert"
            className="max-w-md w-full bg-surface-container border border-outline rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md parchment-shadow"
          >
            <div className="w-12 h-12 rounded-full bg-primary border border-accent flex items-center justify-center">
              <StarFilledIcon className="w-6 h-6 text-on-primary" />
            </div>
            <h1 className="font-headline text-headline-md text-on-surface">
              Un pequeño percance en el taller
            </h1>
            <p className="font-body text-body-md text-on-surface-muted text-pretty">
              Ocurrió un error inesperado al mostrar la oficina postal. Recarga la página para volver a intentarlo.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-gutter-sm bg-primary hover:bg-primary-hover text-on-primary px-gutter-lg py-gutter-sm rounded-full border border-accent font-label text-label-lg transition-colors duration-state-change"
            >
              <RefreshIcon className="w-4 h-4" />
              <span>Recargar buzón</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
