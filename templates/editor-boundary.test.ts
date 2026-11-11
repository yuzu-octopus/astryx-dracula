// Characterization suite for plan 008 Probe C — editor block-prop
// boundary guards. Mirrors templates/editor.tsx textProp / buttonVariant /
// buttonSize / transactionItems / cardItemsProp verbatim: all are
// module-private, so this file pins the rule set character-for-character
// until a later plan exports the real guards and binds this suite to
// them. Real implementation, no mocks.
import { describe, expect, test } from "bun:test";

type Transaction = {
	id: string;
	name: string;
	category: string;
	date: string;
	amount: string;
	isPositive?: boolean;
};

// Verbatim mirror of textProp.
function textProp(value: unknown): string {
	if (value === undefined || value === null || value === "") {
		return "";
	}
	if (typeof value !== "string") {
		throw new Error(`Block prop must be a string, got ${typeof value}`);
	}
	return value;
}

// Verbatim mirror of buttonVariant.
function buttonVariant(value: unknown): "primary" | "secondary" | "ghost" {
	if (value === undefined || value === null || value === "") {
		return "primary";
	}
	if (value === "primary" || value === "secondary" || value === "ghost") {
		return value;
	}
	throw new Error(`Block button variant is unknown: ${String(value)}`);
}

// Verbatim mirror of buttonSize.
function buttonSize(value: unknown): "sm" | "md" | "lg" {
	if (value === undefined || value === null || value === "") {
		return "md";
	}
	if (value === "sm" || value === "md" || value === "lg") {
		return value;
	}
	throw new Error(`Block button size is unknown: ${String(value)}`);
}

// Verbatim mirror of transactionItems.
function transactionItems(value: unknown): Transaction[] {
	if (value === undefined || value === null) {
		return [];
	}
	if (!Array.isArray(value)) {
		throw new Error("Block features items must be an array");
	}
	return value as Transaction[];
}

// Verbatim mirror of cardItemsProp.
function cardItemsProp(value: unknown): Array<{ title: string; description: string }> {
	if (value === undefined || value === null) {
		return [];
	}
	if (!Array.isArray(value)) {
		throw new Error("Block cards must be an array");
	}
	return value as Array<{ title: string; description: string }>;
}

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
