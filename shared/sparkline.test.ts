// Characterization suite for plan 001 — Sparkline bar geometry.
// Pins current max-mode vs range-mode normalization through the real
// Sparkline component (no mocks). Plan 001 floors the max-mode divisor
// the way range mode already does: empty data currently yields no bars,
// and all-zero max-mode data currently emits NaN rect heights.
import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Sparkline } from "./sparkline";

const point = (id: string, value: number) => ({ id, value });

function heights(markup: string): number[] {
	return [...markup.matchAll(/height="([^"]+)"/g)].map((m) => Number(m[1]));
}

function barHeights(markup: string): number[] {
	return heights(markup).slice(1);
}

describe("sparkline", () => {
	test("max mode normalizes against the series max", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, {
				data: [point("a", 10), point("b", 20), point("c", 30)],
				label: "spark",
				positive: true,
			}),
		);
		expect(barHeights(markup)).toEqual([(10 / 30) * 32, (20 / 30) * 32, 32]);
	});

	test("max mode clamps the floor at 3", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, {
				data: [point("a", 0), point("b", 5), point("c", 0)],
				label: "spark",
				positive: true,
			}),
		);
		expect(barHeights(markup)).toEqual([3, 32, 3]);
	});

	test("max mode with a single value fills the frame", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, {
				data: [point("a", 7)],
				label: "spark",
				positive: true,
			}),
		);
		expect(barHeights(markup)).toEqual([32]);
	});

	test("max mode with empty data renders no bars", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, { data: [], label: "spark", positive: true }),
		);
		expect(barHeights(markup)).toEqual([]);
	});

	test("max mode with all-zero data renders flat floor bars without NaN", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, {
				data: [point("a", 0), point("b", 0)],
				label: "spark",
				positive: true,
			}),
		);
		expect(markup).not.toContain("NaN");
		expect(barHeights(markup)).toEqual([3, 3]);
	});

	test("range mode floors empty-range bars instead of dividing by zero", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, {
				data: [point("a", 0), point("b", 0), point("c", 0)],
				label: "spark",
				positive: true,
				mode: "range",
			}),
		);
		expect(barHeights(markup)).toEqual([3, 3, 3]);
	});

	test("range mode normalizes against the series range", () => {
		const markup = renderToStaticMarkup(
			createElement(Sparkline, {
				data: [point("a", 10), point("b", 20), point("c", 30)],
				label: "spark",
				positive: true,
				mode: "range",
			}),
		);
		expect(barHeights(markup)).toEqual([3, 16, 32]);
	});
});
