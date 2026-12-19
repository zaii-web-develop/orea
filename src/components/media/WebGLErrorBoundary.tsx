"use client";

import React from "react";

interface WebGLErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  label?: string;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

/**
 * Prevents any missing 3D model, texture decode failure, or WebGL context loss
 * in a section from crashing the rest of the ORÉA experience.
 */
export class WebGLErrorBoundary extends React.Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `[ORÉA WebGL Boundary${this.props.label ? ` · ${this.props.label}` : ""}]`,
        error.message
      );
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full items-center justify-center bg-transparent">
            <span className="font-editorial text-xs uppercase tracking-[0.28em] opacity-50">
              ORÉA
            </span>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
