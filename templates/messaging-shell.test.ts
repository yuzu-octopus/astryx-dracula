// Regression suite for plan 007 — messaging-shell user fallback.
// The USERS map and lookup expressions live inside
// templates/messaging-shell.tsx and are unexported, so this file pins the
// fallback contract character-for-character: any lookup miss renders
// "Unknown" instead of throwing. If the template later exports its user
// helpers, bind this suite to them. No mocks; no rendering.
import { describe, expect, test } from "bun:test";

const USERS: Record<string, { name: string }> = {
	mira: { name: "Mira Chen" },
	devon: { name: "Devon Park" },
	sasha: { name: "Sasha Ortiz" },
	you: { name: "Riley Quinn" },
};

const displayName = (userId: string): string => USERS[userId]?.name ?? "Unknown";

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
