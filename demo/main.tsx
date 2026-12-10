// Runtime Theme path: <Theme> injects theme.css-equivalent rules from
// astryx-theme.ts at runtime. The prebuilt 4-import block (reset + astryx +
// tokens + theme.css files, see USAGE.md) is the zero-runtime alternative —
// same hexes, no runtime cost. Demo uses this file + provider wrappers.
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "../tokens.css";
import { lazy, StrictMode, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { SiteShell } from "./Chrome";
import { ErrorBoundary } from "./ErrorBoundary";
import { TEMPLATE_IDS } from "./templateRegistry";

const Bento = lazy(() => import("./Bento").then((m) => ({ default: m.Bento })));
const TemplatesIndex = lazy(() =>
	import("./Templates").then((m) => ({ default: m.TemplatesIndex })),
);
const TemplateDetail = lazy(() =>
	import("./Templates").then((m) => ({ default: m.TemplateDetail })),
);
const BareTemplate = lazy(() => import("./Templates").then((m) => ({ default: m.BareTemplate })));

function useHash(): string {
	const [hash, setHash] = useState(window.location.hash);
	useEffect(() => {
		const fn = () => setHash(window.location.hash);
		window.addEventListener("hashchange", fn);
		return () => window.removeEventListener("hashchange", fn);
	}, []);
	return hash;
}

function Router() {
	const params = new URLSearchParams(window.location.search);
	// `?bare=<id>` renders a template with no viewer chrome. The templates index
	// loads each page through this so the template gets a frame of its own.
	// Unknown and empty values render the index instead: a blank screen has no
	// way back to the showcase.
	const bare = params.get("bare");
	const hash = useHash();
	if (bare != null) {
		return (
			<ErrorBoundary key={`${hash}:${bare}`}>
				<Suspense fallback={null}>
					{TEMPLATE_IDS.includes(bare) ? <BareTemplate id={bare} /> : <TemplatesIndex />}
				</Suspense>
			</ErrorBoundary>
		);
	}
	// The bento is a showcase page, so it gets the site chrome like every other
	// one -- the nav is how a visitor finds the rest of the kit.
	if (hash === "#/bento") {
		return (
			<ErrorBoundary key={`${hash}:${bare}`}>
				<Suspense fallback={null}>
					<SiteShell ctaHref="#/templates" isWide>
						<Bento />
					</SiteShell>
				</Suspense>
			</ErrorBoundary>
		);
	}
	if (hash === "#/templates")
		return (
			<ErrorBoundary key={`${hash}:${bare}`}>
				<Suspense fallback={null}>
					<TemplatesIndex />
				</Suspense>
			</ErrorBoundary>
		);
	const match = hash.match(/^#\/templates\/([\w-]+)\/?$/);
	if (match) {
		return (
			<ErrorBoundary key={`${hash}:${bare}`}>
				<Suspense fallback={null}>
					<TemplateDetail id={match[1]} />
				</Suspense>
			</ErrorBoundary>
		);
	}
	return <App />;
}

// The mount point is in index.html. Looked up and checked rather than
// asserted: a missing element would otherwise fail as a TypeError from
// deep inside React, and this says what actually went wrong.
const rootElement = document.getElementById("root");
if (!rootElement) throw new Error("Demo mount point #root is missing from index.html");

createRoot(rootElement).render(
	<StrictMode>
		<Router />
	</StrictMode>,
);
