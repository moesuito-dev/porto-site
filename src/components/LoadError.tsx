import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/** Catches failed lazy chunk imports and gives the visitor a way back. */
export class LoadErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('lazy chunk failed', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <main className="wrap flex min-h-[60vh] flex-col items-start justify-center gap-4 py-20">
        <div role="alert" className="max-w-xl">
          <h1 className="text-2xl font-semibold text-ink">Could not load this part</h1>
          <p className="mt-3 leading-relaxed text-muted">
            Check your connection and reload the page. / Verifique a conexão e recarregue a página.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong"
          >
            Reload / Recarregar
          </button>
        </div>
      </main>
    )
  }
}
