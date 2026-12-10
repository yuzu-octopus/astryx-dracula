import { Link } from "@astryxdesign/core/Link";
import type { ReactNode } from "react";
import { Component } from "react";

// A failed lazy chunk must never blank the page: show a way back instead.
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
	state = { failed: false };
	static getDerivedStateFromError() {
		return { failed: true };
	}
	render() {
		if (!this.state.failed) return this.props.children;
		return (
			<div style={{ padding: "2rem" }}>
				<p>This page failed to load.</p>
				<p>
					<button type="button" onClick={() => window.location.reload()}>
						Reload
					</button>{" "}
					<Link href={`${window.location.pathname}#/templates`}>Back to templates</Link>
				</p>
			</div>
		);
	}
}
