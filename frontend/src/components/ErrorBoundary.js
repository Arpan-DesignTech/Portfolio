import { Component } from "react";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    render() {
        if (this.state.error) {
            return (
                <div
                    data-testid="error-boundary"
                    className="flex min-h-screen items-center justify-center bg-[#05070d] px-6 text-center"
                >
                    <div className="max-w-md">
                        <p className="hud-mono text-xs uppercase tracking-[0.25em] text-amber-400">
                            Signal lost
                        </p>
                        <h1 className="font-display mt-4 text-3xl font-light">
                            Something knocked the lens out of focus.
                        </h1>
                        <p className="mt-3 text-sm text-slate-400">
                            The experience hit an unexpected error. A reload
                            usually clears it.
                        </p>
                        <button
                            data-testid="error-reload-btn"
                            onClick={() => window.location.reload()}
                            className="btn-primary mt-8"
                        >
                            Reload
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}
