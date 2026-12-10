import { describe, expect, test } from "bun:test";
import { displayName } from "./messaging-shell-logic";

/*
 Regression suite for plan 007 — messaging-shell user fallback.
 Binds to the real helpers in messaging-shell-logic.ts (extracted from
 messaging-shell.tsx): any lookup miss renders "Unknown" instead of
 throwing. No mocks; no rendering.
*/
describe("messaging-shell user fallback (plan 007)", () => {
	test("known users resolve to their fixture names", () => {
		expect(displayName("mira")).toBe("Mira Chen");
		expect(displayName("you")).toBe("Riley Quinn");
	});

	test("unknown DM user renders Unknown instead of throwing", () => {
		expect(() => displayName("ghost")).not.toThrow();
		expect(displayName("ghost")).toBe("Unknown");
	});

	test("unknown reply author renders Unknown instead of throwing", () => {
		expect(() => displayName("deleted-user")).not.toThrow();
		expect(displayName("deleted-user")).toBe("Unknown");
	});

	test("filter over unknown user still lowercases safely", () => {
		expect(() => displayName("ghost").toLowerCase().includes("q")).not.toThrow();
	});
});
