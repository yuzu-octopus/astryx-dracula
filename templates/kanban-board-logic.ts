//   pure drag and commit helpers for kanban-board.tsx — no components render here; the tree lives in kanban-board.tsx.
// Pure drag helpers for kanban-board.tsx, kept in a sibling .ts so the
// .tsx exports components only (Fast Refresh) and tests can import the
// real slot math instead of re-implementing it.

export type ColumnId = "todo" | "in-progress" | "in-review" | "done";

// Where a dragged card will land: a column and an insertion index within it
// (measured against the cards remaining after the dragged card is removed).
export interface DropTarget {
	column: ColumnId;
	index: number;
}

export interface DraggableItem {
	id: string;
	column: ColumnId;
}

// Rebuild the flat item list so the dragged card lands at the resolved slot
// while every other card keeps its relative order.
export function applyCommitDrag<T extends DraggableItem>(
	prev: T[],
	id: string,
	target: DropTarget,
): T[] {
	const moved = prev.find((it) => it.id === id);
	if (!moved) {
		return prev;
	}
	const rest = prev.filter((it) => it.id !== id);
	const updated = { ...moved, column: target.column } as T;
	const colItems = rest.filter((it) => it.column === target.column);
	const anchor = colItems[target.index];
	if (!anchor) {
		return [...rest, updated];
	}
	const at = rest.indexOf(anchor);
	return [...rest.slice(0, at), updated, ...rest.slice(at)];
}

// Midpoint scan (rects stand in for getBoundingClientRect results; the
// dragged card is already excluded). A missing rect keeps its slot in the
// index but never matches, mirroring the component's skip-missing-card path.
export function slotIndex(
	rects: Array<{ top: number; height: number } | undefined>,
	py: number,
): number {
	let index = rects.length;
	for (let i = 0; i < rects.length; i++) {
		const rect = rects[i];
		if (!rect) {
			continue;
		}
		if (py < rect.top + rect.height / 2) {
			index = i;
			break;
		}
	}
	return index;
}
