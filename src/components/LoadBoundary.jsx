import { Component } from 'react'

export default class LoadBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className="load-error panel">
        <p>{this.props.name} couldn’t load. Check your connection and reload this page.</p>
        <button className="secondary" onClick={() => location.reload()}>
          Reload
        </button>
        {this.props.onClose && (
          <button className="secondary" onClick={this.props.onClose}>
            Dismiss
          </button>
        )}
      </div>
    )
  }
}
