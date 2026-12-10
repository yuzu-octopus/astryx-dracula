// Characterization suite for the ai-chat template helpers extracted to
// ai-chat-logic.ts. The earlier composer focus-timer assertions exercised
// only test-local variables (a fake timer handle and a local predicate), so
// they were deleted: the real 50ms refocus timer lives in the landing
// template, not in ai-chat.tsx, and its discipline is pinned there rather
// than by mirrors here. Everything below drives the real imported helpers
// the component uses. Real implementation, no mocks.
import { describe, expect, test } from "bun:test";
import { artifactPanelWidthVar, MOBILE_MAX_WIDTH } from "./ai-chat-logic";

describe("ai-chat artifact panel helpers", () => {
	test("mobile breakpoint stays above the default panel width", () => {
		expect(MOBILE_MAX_WIDTH).toBe(1023);
		expect(MOBILE_MAX_WIDTH).toBeGreaterThan(640);
	});

	test("numeric panel size becomes a px width that never shrinks", () => {
		expect(artifactPanelWidthVar(640)).toEqual({
			width: "640px",
			flexShrink: 0,
			overflow: "hidden",
		});
		expect(artifactPanelWidthVar(0).width).toBe("0px");
	});

	test("string panel size passes through unchanged", () => {
		expect(artifactPanelWidthVar("50%").width).toBe("50%");
		expect(artifactPanelWidthVar("24rem").width).toBe("24rem");
	});
});
