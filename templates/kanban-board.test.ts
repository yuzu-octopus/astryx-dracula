// Characterization suite — kanban slot math, bound to the real helpers
// templates/kanban-board.tsx uses (applyCommitDrag and slotIndex in
// ./kanban-board-logic). No mocks; no rendering.
import { describe, expect, test } from "bun:test";
import { applyCommitDrag, type ColumnId, slotIndex } from "./kanban-board-logic";

interface WorkItem {
	id: string;
	column: ColumnId;
	title: string;
}

const item = (id: string, column: ColumnId, title = id): WorkItem => ({ id, column, title });
const ids = (items: WorkItem[]): string[] => items.map((it) => it.id);

describe("kanban commitDrag", () => {
	test("unknown id returns the previous array untouched", () => {
		const prev = [item("a", "todo"), item("b", "todo")];
		expect(applyCommitDrag(prev, "zzz", { column: "todo", index: 0 })).toBe(prev);
	});

	test("move within a column to the front", () => {
		const out = applyCommitDrag([item("a", "todo"), item("b", "todo")], "b", {
			column: "todo",
			index: 0,
		});
		expect(ids(out)).toEqual(["b", "a"]);
	});

	test("move within a column to the middle", () => {
		const out = applyCommitDrag([item("a", "todo"), item("b", "todo"), item("c", "todo")], "c", {
			column: "todo",
			index: 1,
		});
		expect(ids(out)).toEqual(["a", "c", "b"]);
	});

	test("index at length appends after the column", () => {
		const out = applyCommitDrag([item("a", "todo"), item("b", "todo")], "a", {
			column: "todo",
			index: 1,
		});
		expect(ids(out)).toEqual(["b", "a"]);
	});

	test("out-of-range index appends (no anchor)", () => {
		const out = applyCommitDrag([item("a", "todo"), item("b", "todo")], "a", {
			column: "todo",
			index: 99,
		});
		expect(ids(out)).toEqual(["b", "a"]);
	});

	test("cross-column move lands before the anchor and retypes the card", () => {
		const out = applyCommitDrag(
			[item("a", "todo"), item("b", "todo"), item("c", "in-progress")],
			"a",
			{ column: "in-progress", index: 0 },
		);
		expect(ids(out)).toEqual(["b", "a", "c"]);
		expect(out[1].column).toBe("in-progress");
		expect(out[1].title).toBe("a");
	});

	test("move into an empty column appends the retyped card", () => {
		const out = applyCommitDrag([item("a", "todo")], "a", { column: "done", index: 0 });
		expect(ids(out)).toEqual(["a"]);
		expect(out[0].column).toBe("done");
	});
});

describe("kanban computeTarget midpoint scan", () => {
	const rects = [
		{ top: 0, height: 80 },
		{ top: 100, height: 80 },
		{ top: 200, height: 80 },
	];

	test("pointer above the first midpoint resolves to slot 0", () => {
		expect(slotIndex(rects, -10)).toBe(0);
		expect(slotIndex(rects, 0)).toBe(0);
		expect(slotIndex(rects, 39)).toBe(0);
	});

	test("exact midpoint falls through (strict less-than)", () => {
		expect(slotIndex(rects, 40)).toBe(1);
		expect(slotIndex(rects, 140)).toBe(2);
	});

	test("pointer between midpoints resolves to the next slot", () => {
		expect(slotIndex(rects, 100)).toBe(1);
		expect(slotIndex(rects, 239)).toBe(2);
	});

	test("pointer below the last midpoint appends", () => {
		expect(slotIndex(rects, 240)).toBe(3);
		expect(slotIndex(rects, 1000)).toBe(3);
	});

	test("empty column resolves to slot 0", () => {
		expect(slotIndex([], 50)).toBe(0);
	});

	test("undefined rect is skipped but keeps its index", () => {
		const withGap = [{ top: 0, height: 80 }, undefined, { top: 200, height: 80 }];
		expect(slotIndex(withGap, 50)).toBe(2);
		expect(slotIndex(withGap, 239)).toBe(2);
		expect(slotIndex(withGap, 240)).toBe(3);
	});
});

/* Pointercancel teardown lives in the onCardPointerDown closure in
   kanban-board.tsx (window listeners + setDrag) with no pure helper to
   bind here, so no local simulation is kept; only the real commit path
   below is asserted. */
describe("kanban pointercancel teardown", () => {
	test("pointerup still commits the pending target (normal flow unchanged)", () => {
		const prev = [item("a", "todo"), item("b", "todo")];
		const out = applyCommitDrag(prev, "a", { column: "todo", index: 1 });
		expect(ids(out)).toEqual(["b", "a"]);
	});
});
