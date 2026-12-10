// Characterization suite for plan 008 Probe C — editor block-prop
// boundary guards. Binds the real guards in ./editor-logic (shared with
// templates/editor.tsx) instead of mirroring them. Real implementation,
// no mocks.
import { describe, expect, test } from "bun:test";
import {
	buttonSize,
	buttonVariant,
	cardItemsProp,
	type Transaction,
	textProp,
	transactionItems,
} from "./editor-logic";

// Probe C verdict (FIXED): wrong-shaped props used to crash deeper
// (Table's data.map on an object, Button rendering a silently wrong
// union member). Each guard below throws a visible Error at the branch
// head instead; valid inputs render identically.
describe("editor block-prop boundary guards", () => {
	test("features items passes arrays through and defaults missing to empty", () => {
		const rows: Transaction[] = [
			{ id: "t1", name: "Dues", category: "General", date: "Today", amount: "$0.00" },
		];
		expect(transactionItems(rows)).toBe(rows);
		expect(transactionItems(undefined)).toEqual([]);
		expect(transactionItems(null)).toEqual([]);
	});

	test("features items object throws loudly at the boundary", () => {
		expect(() => transactionItems({ t1: "Dues" })).toThrow("must be an array");
	});

	test("cards passes arrays through and defaults missing to empty", () => {
		const cards = [{ title: "Pricing", description: "Plans" }];
		expect(cardItemsProp(cards)).toBe(cards);
		expect(cardItemsProp(undefined)).toEqual([]);
	});

	test("cards object throws loudly at the boundary", () => {
		expect(() => cardItemsProp({ title: "Pricing" })).toThrow("must be an array");
	});

	test("unknown button variant throws instead of rendering the default", () => {
		expect(buttonVariant("primary")).toBe("primary");
		expect(buttonVariant(undefined)).toBe("primary");
		expect(() => buttonVariant("danger")).toThrow("unknown");
	});

	test("unknown button size throws instead of rendering the default", () => {
		expect(buttonSize("lg")).toBe("lg");
		expect(buttonSize(undefined)).toBe("md");
		expect(() => buttonSize("xl")).toThrow("unknown");
	});

	test("non-string text prop throws instead of rendering [object Object]", () => {
		expect(textProp("hello")).toBe("hello");
		expect(textProp(undefined)).toBe("");
		expect(() => textProp({ heading: "x" })).toThrow("must be a string");
	});
});
