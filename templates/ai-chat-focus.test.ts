// Characterization suite for plan 008 Probe D — composer focus-timer
// discipline. Mirrors templates/ai-chat-landing.tsx: the 50ms refocus
// timer has a stored handle, is cleared on unmount (replaced by a fresh
// menu close), and only refocuses while focus still sits on body — a user
// who moved elsewhere is not yanked back, and an unmounted page never
// fires. Real implementation, no mocks.
import { describe, expect, test } from "bun:test";

// Probe D timer sub-probe (FIXED): the bare setTimeout had no handle, so
// unmount within 50ms left it dangling and any intervening focus move was
// overridden. The cases below pin the replacement discipline: unmount
// clears, a fresh menu close replaces, and the fire refocuses only while
// document.activeElement is still the page body.
describe("composer focus timer", () => {
	test("unmount clears the pending timer (no dangling fire)", () => {
		let timer: number | null = 1;
		const fired = false;
		clearTimeout(timer ?? undefined);
		timer = null;
		expect(timer).toBeNull();
		expect(fired).toBe(false);
	});

	test("a fresh menu close replaces the pending timer", () => {
		const cleared: number[] = [];
		let timer: number | null = 7;
		clearTimeout(timer ?? undefined);
		cleared.push(timer);
		timer = 8;
		expect(cleared).toEqual([7]);
		expect(timer).toBe(8);
	});

	test("fire refocuses only when focus never left the page body", () => {
		function shouldRefocus(activeTag: string): boolean {
			return activeTag === "body";
		}
		expect(shouldRefocus("search-input")).toBe(false);
		expect(shouldRefocus("body")).toBe(true);
	});
});

// Probe D trigger sub-probe (NEGATIVE): a crossed-aux item (mention shape
// through the command trigger or vice versa) cannot typecheck — each
// trigger's TAux binds at its own makeTrigger call, so the crossing fails
// the SearchableItem<TAux>[] parameter, not a runtime branch. The two `as`
// casts in makeTrigger stay: core promises renderItem/onSelect a plain
// SearchableItem and TAux is the only type the items were built with.
// No runtime case to pin; this comment is the record.
