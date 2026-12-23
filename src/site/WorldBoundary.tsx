import { Component, type ReactNode } from 'react';
export default class WorldBoundary extends Component<{ children: ReactNode; onReady: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onReady(); }
  render() {
    return this.state.failed ? <div className="heaven still" /> : this.props.children;
  }
}
