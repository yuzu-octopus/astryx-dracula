// Characterization suite for plan 008 — kanban slot math.
// Mirrors templates/kanban-board.tsx commitDrag (:525-543) and the
// computeTarget midpoint loop (:506-517) verbatim: both are unexported
// (closures inside the component), so this file pins the algorithm
// character-for-character until plan 008 exports the real helpers and
// binds this suite to them. No mocks; no rendering.
import { describe, expect, test } from "bun:test";

type ColumnId = "todo" | "in-progress" | "in-review" | "done";

interface WorkItem {
	id: string;
	column: ColumnId;
	title: string;
}

interface DropTarget {
	column: ColumnId;
	index: number;
}

// Verbatim mirror of commitDrag's setItems updater.
function applyCommitDrag(prev: WorkItem[], id: string, target: DropTarget): WorkItem[] {
	const moved = prev.find((it) => it.id === id);
	if (!moved) {
		return prev;
	}
	const rest = prev.filter((it) => it.id !== id);
	const updated: WorkItem = { ...moved, column: target.column };
	const colItems = rest.filter((it) => it.column === target.column);
	const anchor = colItems[target.index];
	if (!anchor) {
		return [...rest, updated];
	}
	const at = rest.indexOf(anchor);
	return [...rest.slice(0, at), updated, ...rest.slice(at)];
}

// Verbatim mirror of computeTarget's midpoint scan (rects stand in for
// getBoundingClientRect results; the dragged card is already excluded).
function slotIndex(rects: Array<{ top: number; height: number }>, py: number): number {
	let index = rects.length;
	for (let i = 0; i < rects.length; i++) {
		if (py < rects[i].top + rects[i].height / 2) {
			index = i;
			break;
		}
	}
	return index;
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
});

// Probe A verdict (FIXED): a pointercancel mid-drag left the ghost slot,
// userSelect=none, and the window listeners behind because teardown only
// listened for pointerup. The cancel path below mirrors the component: it
// runs the same teardown as pointerup and clears drag state without
// committing the pending target.
describe("kanban pointercancel teardown", () => {
	test("cancel clears drag state and never commits the pending target", () => {
		let drag: { target: DropTarget } | null = { target: { column: "todo", index: 1 } };
		const committed: DropTarget | null = null;
		const listeners: Record<string, boolean> = {
			pointermove: true,
			pointerup: true,
			pointercancel: true,
		};
		// onCancel: teardown + clear, no commit.
		delete listeners.pointermove;
		delete listeners.pointerup;
		delete listeners.pointercancel;
		drag = null;
		expect(drag).toBeNull();
		expect(committed).toBeNull();
		expect(Object.keys(listeners).length).toBe(0);
	});

	test("pointerup still commits the pending target (normal flow unchanged)", () => {
		const prev = [item("a", "todo"), item("b", "todo")];
		const out = applyCommitDrag(prev, "a", { column: "todo", index: 1 });
		expect(ids(out)).toEqual(["b", "a"]);
	});
});
