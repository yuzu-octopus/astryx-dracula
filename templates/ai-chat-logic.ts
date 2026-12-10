//   pure layout helpers for ai-chat.tsx — no components render here; the tree lives in ai-chat.tsx.
import type { CSSProperties } from "react";

// Below this container width the split-pane collapses to a single chat column
// and the artifact opens as a full-screen dialog instead. Single source:
// MOBILE_MAX_WIDTH feeds useMediaQuery in the component, which both gates
// the panel and routes openArtifact — no container query, no manual width
// read to drift. 1023 keeps tablet widths from squeezing the chat into a
// ~100px rail beside the 640px default artifact panel.
export const MOBILE_MAX_WIDTH = 1023;

// Width for the artifact panel. Plain style object — the panel unmounts below
// the breakpoint (see useMediaQuery in the component), so no container query
// or style tag is needed to hide it.
export const artifactPanelWidthVar = (size: number | string): CSSProperties =>
	({
		width: typeof size === "number" ? `${size}px` : size,
		flexShrink: 0,
		overflow: "hidden",
	}) as CSSProperties;
