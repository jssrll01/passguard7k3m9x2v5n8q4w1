import { Component, ReactNode } from 'react'
import { Button } from './Button'
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidUpdate(p: { resetKey?: string }) { if (this.state.error && p.resetKey !== this.props.resetKey) this.setState({ error: null }) }
  render() {
    if (!this.state.error) return this.props.children
    return <div role="alert" className="glass p-8 text-center space-y-4 max-w-lg mx-auto my-16">
      <h2 className="text-2xl font-semibold">Something went wrong</h2>
      <p className="text-muted text-sm">That page hit a snag. Nothing you typed was saved or sent anywhere. If you are offline, the page may not have been downloaded yet.</p>
      <div className="flex justify-center gap-3 flex-wrap"><Button onClick={() => this.setState({ error: null })}>Try again</Button><Button variant="secondary" onClick={() => location.reload()}>Reload</Button></div></div>
  }
}
