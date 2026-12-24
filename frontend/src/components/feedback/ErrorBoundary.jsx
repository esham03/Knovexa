import { Component } from 'react'
import { ErrorState } from './ErrorState'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch() {
    // Error details intentionally withheld from console secrets/production noise
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback({ error: this.state.error, reset: this.handleReset })
      }
      return (
        <div className="mx-auto max-w-xl px-4 py-16">
          <ErrorState
            title="Unexpected Display Error"
            message="This view encountered an unexpected issue. You can try resetting it below."
            onRetry={this.handleReset}
          />
        </div>
      )
    }

    return this.props.children
  }
}
