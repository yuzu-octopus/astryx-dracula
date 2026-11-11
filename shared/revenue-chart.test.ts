// Characterization suite for plan 001 — RevenueChart x-axis ticks.
// Pins current xTickIndices stride/crowding behavior through the real
// RevenueChart component (no mocks). Plan 001 changes empty handling
// (xTickIndices([]) currently returns [-1], so rendering throws downstream)
// and single-point handling (currently NaN coordinates).
import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RevenueChart } from "./revenue-chart";

function renderChart(dates: string[], chartMax = 200): string {
	return renderToStaticMarkup(
		createElement(RevenueChart, {
			data: dates.map((date, i) => ({ date, revenue: (i + 1) * 10 })),
			chartMax,
			gridTicks: [0, 100, 200],
			ariaLabel: "rev chart",
			caption: "rev",
		}),
	);
}

const days = (n: number): string[] => Array.from({ length: n }, (_, i) => `Jan ${i + 1}`);
const hasTick = (markup: string, date: string): boolean => markup.includes(`>${date}<`);

describe("revenue-chart ticks", () => {
	test("empty data renders an empty state instead of throwing", () => {
		const markup = renderChart([]);
		expect(markup).toContain("No data");
		expect(markup).not.toContain("NaN");
		expect(markup).toContain("rev");
	});

	test("single point renders centered without NaN", () => {
		const markup = renderChart(days(1));
		expect(hasTick(markup, "Jan 1")).toBe(true);
		expect(markup).not.toContain("NaN");
	});

	test("zero chartMax renders the empty state instead of throwing", () => {
		const markup = renderChart(days(3), 0);
		expect(markup).toContain("No data");
		expect(markup).not.toContain("NaN");
	});

	test("negative chartMax renders the empty state instead of throwing", () => {
		const markup = renderChart(days(3), -100);
		expect(markup).toContain("No data");
		expect(markup).not.toContain("NaN");
	});

	test("two points tick both ends", () => {
		const markup = renderChart(days(2));
		expect(hasTick(markup, "Jan 1")).toBe(true);
		expect(hasTick(markup, "Jan 2")).toBe(true);
	});

	test("six points crowd out Jan 5 but keep the final tick", () => {
		const markup = renderChart(days(6));
		for (const date of ["Jan 1", "Jan 2", "Jan 3", "Jan 4", "Jan 6"]) {
			expect(hasTick(markup, date)).toBe(true);
		}
		expect(hasTick(markup, "Jan 5")).toBe(false);
	});

	test("fifteen points use stride 3 with a forced final tick", () => {
		const markup = renderChart(days(15));
		for (const date of ["Jan 1", "Jan 4", "Jan 7", "Jan 10", "Jan 15"]) {
			expect(hasTick(markup, date)).toBe(true);
		}
		for (const date of ["Jan 2", "Jan 5", "Jan 14"]) {
			expect(hasTick(markup, date)).toBe(false);
		}
	});

	test("ten points use stride 2 with a forced final tick", () => {
		const markup = renderChart(days(10));
		for (const date of ["Jan 1", "Jan 3", "Jan 5", "Jan 7", "Jan 10"]) {
			expect(hasTick(markup, date)).toBe(true);
		}
		expect(hasTick(markup, "Jan 2")).toBe(false);
		expect(hasTick(markup, "Jan 9")).toBe(false);
	});
});
