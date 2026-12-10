// Pure outline-building contract for buildOutlineByChapter: empty input maps
// to an empty record, and each chapter maps to its sections keyed by the
// chapter-id--section-key DOM ids the headings render.
import { describe, expect, test } from "bun:test";
import { Rocket, Sparkles } from "lucide-react";
import { buildOutlineByChapter, type DocChapter } from "./chaptered-doc-config";

const CHAPTERS: DocChapter[] = [
	{
		id: "getting-started",
		title: "Getting started",
		icon: Rocket,
		intro: "Start here.",
		sections: [
			{ key: "install", heading: "Install", body: "Install the kit." },
			{ key: "run", heading: "Run", body: "Run the template.", bullets: ["bun run dev"] },
		],
	},
	{
		id: "going-further",
		title: "Going further",
		icon: Sparkles,
		intro: "Next steps.",
		sections: [{ key: "deploy", heading: "Deploy", body: "Ship it." }],
	},
];

describe("chaptered-doc-config", () => {
	test("empty chapters build an empty outline", () => {
		expect(buildOutlineByChapter([])).toEqual({});
	});

	test("multi-chapter outline keys items by chapter and section", () => {
		expect(buildOutlineByChapter(CHAPTERS)).toEqual({
			"getting-started": [
				{ id: "getting-started--install", label: "Install", level: 2 },
				{ id: "getting-started--run", label: "Run", level: 2 },
			],
			"going-further": [{ id: "going-further--deploy", label: "Deploy", level: 2 }],
		});
	});

	test("chapter with no sections maps to an empty outline array", () => {
		expect(buildOutlineByChapter([{ ...CHAPTERS[0], sections: [] }])).toEqual({
			"getting-started": [],
		});
	});
});
