// Characterization for MetricCard sign inference: the delta tone must follow
// the sign a human reads, including the U+2212 minus sign typography emits.
import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MetricCard } from "./metric-card";
import type { SparkPoint } from "./sparkline";

function cardMarkup(change: string, positive?: boolean, sparkline?: SparkPoint[]) {
	return renderToStaticMarkup(
		createElement(MetricCard, { label: "Revenue", value: "$10k", change, positive, sparkline }),
	);
}

describe("metric-card", () => {
	test("U+2212 minus renders negative", () => {
		const markup = cardMarkup("\u22123.1%");
		expect(markup).toContain("var(--color-negative)");
		expect(markup).not.toContain("var(--color-positive)");
	});

	test("ASCII hyphen-minus renders negative", () => {
		const markup = cardMarkup("-3.1%");
		expect(markup).toContain("var(--color-negative)");
		expect(markup).not.toContain("var(--color-positive)");
	});

	test("leading plus renders positive", () => {
		const markup = cardMarkup("+2%");
		expect(markup).toContain("var(--color-positive)");
		expect(markup).not.toContain("var(--color-negative)");
	});

	test("worded change without a sign char renders negative", () => {
		const markup = cardMarkup("down 3%");
		expect(markup).toContain("var(--color-negative)");
		expect(markup).not.toContain("var(--color-positive)");
	});

	test("empty change renders negative", () => {
		const markup = cardMarkup("");
		expect(markup).toContain("var(--color-negative)");
		expect(markup).not.toContain("var(--color-positive)");
	});

	test("explicit positive prop wins over the sign", () => {
		const markup = cardMarkup("\u22123.1%", true);
		expect(markup).toContain("var(--color-positive)");
		expect(markup).not.toContain("var(--color-negative)");
		const markupSigned = cardMarkup("+2%", false);
		expect(markupSigned).toContain("var(--color-negative)");
		expect(markupSigned).not.toContain("var(--color-positive)");
	});

	test("empty sparkline renders no trend", () => {
		const markup = cardMarkup("+2%", undefined, []);
		expect(markup).not.toContain("thirty-day trend");
	});
});
