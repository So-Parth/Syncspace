import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error in SyncSpace Applet:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/dashboard/projects';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fffbff] flex flex-col items-center justify-center p-6 font-sans">
          <div className="max-w-md w-full bg-white border-4 border-black p-8 rounded-2xl shadow-[8px_8px_0px_rgba(0,0,0,1)] text-center animate-fade-in">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#b42c76] text-white rounded-xl border-2 border-black shadow-[3px_3px_0px_rgba(0,0,0,1)] mb-6">
              <span className="material-symbols-outlined text-3xl font-black">warning</span>
            </div>
            
            <h1 className="font-headline font-black text-3xl text-black uppercase italic tracking-tight mb-4">
              SyncSpace Glitch!
            </h1>
            
            <p className="text-black/80 font-semibold mb-6">
              An unexpected interface error occurred. SyncSpace was unable to render this section.
            </p>

            {this.state.error && (
              <div className="bg-[#fff6f9] border-2 border-black p-4 rounded-xl mb-6 text-left font-mono text-xs text-red-600 overflow-auto max-h-32 shadow-[3px_3px_0px_rgba(0,0,0,0.15)]">
                {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button
                onClick={this.handleReset}
                className="w-full bg-[#b42c76] text-white font-black font-headline uppercase tracking-wider py-3 px-6 rounded-xl border-2 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
              >
                Reload SyncSpace
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="w-full bg-white text-black font-black font-headline uppercase tracking-wider py-3 px-6 rounded-xl border-2 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_rgba(0,0,0,1)] transition-all cursor-pointer"
              >
                Force Refresh Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
