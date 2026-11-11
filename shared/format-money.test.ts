// Characterization suite for plan 005 (and plan 004's money contract) —
// formatMoney boundaries. Pins current output (plan 004 decides the
// NaN/Infinity/negative contract; plan 005 adds the decimals arm).
// Real implementation, no mocks.
import { describe, expect, test } from "bun:test";
import { formatMoney } from "./format-money";

describe("formatMoney", () => {
	test("integers render with two decimals", () => {
		expect(formatMoney(0)).toBe("$0.00");
		expect(formatMoney(5)).toBe("$5.00");
		expect(formatMoney(1000)).toBe("$1000.00");
	});

	test("fractional values keep cents", () => {
		expect(formatMoney(12.5)).toBe("$12.50");
		expect(formatMoney(0.1 + 0.2)).toBe("$0.30");
	});

	test("negatives keep the sign after the currency mark", () => {
		expect(formatMoney(-12.5)).toBe("$-12.50");
	});

	test("non-finite values currently stringify", () => {
		expect(formatMoney(Number.NaN)).toBe("$NaN");
		expect(formatMoney(Infinity)).toBe("$Infinity");
		expect(formatMoney(-Infinity)).toBe("$-Infinity");
	});

	test("decimals arm covers the table-tree outlier (0-decimal, grouped)", () => {
		expect(formatMoney(320, { decimals: 0 })).toBe("$320");
		expect(formatMoney(1800, { decimals: 0 })).toBe("$1,800");
		expect(formatMoney(34061, { decimals: 0 })).toBe("$34,061");
		expect(formatMoney(320.6, { decimals: 0 })).toBe("$321");
		expect(formatMoney(-1800, { decimals: 0 })).toBe("$-1,800");
	});

	test("explicit decimals: 2 matches the default call", () => {
		expect(formatMoney(12.5, { decimals: 2 })).toBe(formatMoney(12.5));
		expect(formatMoney(1000, { decimals: 2 })).toBe("$1000.00");
	});
});
