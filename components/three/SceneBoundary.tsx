"use client";
// If the 3D check fails (its file does not load, or WebGL breaks after the first check), this catches the error so the
// home page keeps working. The still check underneath simply stays.
import { Component, type ReactNode } from "react";

interface Props { children: ReactNode; onError: () => void }
interface State { failed: boolean }

export class SceneBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // Decorative only: note it for whoever is debugging, never show it to the visitor.
    console.warn("3D check turned off:", error instanceof Error ? error.message : error);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
