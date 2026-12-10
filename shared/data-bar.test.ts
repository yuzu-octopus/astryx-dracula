// Guard suite for DataBar segment math: non-finite and non-positive
// segments draw nothing (never a phantom minimum-width bar), and the
// summed total shown under the bar stays finite. Real implementation.
import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CHART_HUES } from "./chart-hues";
import { DataBar, type DataBarSegment } from "./data-bar";

function widths(markup: string): number[] {
	return Array.from(markup.matchAll(/flex-basis:([\d.]+)%/g)).map((m) => Number(m[1]));
}

function renderBar(segments: DataBarSegment[], hasValueLabel = false): string {
	return renderToStaticMarkup(createElement(DataBar, { label: "bar", segments, hasValueLabel }));
}

describe("data-bar guards", () => {
	test("tiny and huge segments floor at the minimum share", () => {
		const markup = renderBar([
			{ id: "tiny", value: 1, color: CHART_HUES.cyan },
			{ id: "huge", value: 9999, color: CHART_HUES.green },
		]);
		expect(widths(markup)).toEqual([2, 98]);
	});

	test("all-zero segments render the empty track with no bars", () => {
		const markup = renderBar([
			{ id: "a", value: 0, color: CHART_HUES.cyan },
			{ id: "b", value: 0, color: CHART_HUES.green },
		]);
		expect(widths(markup)).toEqual([]);
		expect(markup).toContain("--color-progress-value");
		expect(markup).not.toContain("NaN");
	});

	test("a NaN segment draws nothing and the total stays finite", () => {
		const markup = renderBar(
			[
				{ id: "bad", value: Number.NaN, color: CHART_HUES.cyan },
				{ id: "good", value: 5, color: CHART_HUES.green },
			],
			true,
		);
		expect(widths(markup)).toEqual([100]);
		expect(markup).not.toContain("NaN");
	});

	test("an Infinity segment draws nothing and the total stays finite", () => {
		const markup = renderBar(
			[
				{ id: "bad", value: Infinity, color: CHART_HUES.cyan },
				{ id: "good", value: 5, color: CHART_HUES.green },
			],
			true,
		);
		expect(widths(markup)).toEqual([100]);
		expect(markup).not.toContain("Infinity");
		expect(markup).not.toContain("NaN");
	});

	test("a negative segment draws nothing", () => {
		const markup = renderBar(
			[
				{ id: "bad", value: -5, color: CHART_HUES.cyan },
				{ id: "good", value: 5, color: CHART_HUES.green },
			],
			true,
		);
		expect(widths(markup)).toEqual([100]);
		expect(markup).not.toContain("NaN");
	});
});
