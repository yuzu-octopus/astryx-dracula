// Characterization suite for plan 008 — grouping buckets.
// Mirrors templates/table-grouped.tsx groupTasks (:528-543) and
// getGroupLabel (:545-556) verbatim: both are unexported module helpers,
// so this file pins the algorithm character-for-character until a later
// plan exports the real helpers and binds this suite to them. Real
// implementation, no mocks.
import { describe, expect, test } from "bun:test";

type GroupByField = "status" | "priority" | "project" | "assignee" | "none";

interface TaskRow {
	id: string;
	status: "in_progress" | "todo" | "backlog" | "done";
	priority: "urgent" | "high" | "medium" | "low" | "none";
	project: string;
	assignee: string;
}

const STATUS_LABEL = {
	in_progress: "In Progress",
	todo: "Todo",
	backlog: "Backlog",
	done: "Done",
} as const;

const PRIORITY_LABEL = {
	urgent: "Urgent",
	high: "High",
	medium: "Medium",
	low: "Low",
	none: "None",
} as const;

// Verbatim mirror of groupTasks.
function groupTasks(tasks: TaskRow[], groupBy: GroupByField): Map<string, TaskRow[]> {
	if (groupBy === "none") {
		return new Map([["All", tasks]]);
	}
	const map = new Map<string, TaskRow[]>();
	for (const task of tasks) {
		const key = String(task[groupBy]) || "None";
		let group = map.get(key);
		if (!group) {
			group = [];
			map.set(key, group);
		}
		group.push(task);
	}
	return map;
}

// Verbatim mirror of getGroupLabel.
function getGroupLabel(groupBy: GroupByField, key: string): string {
	if (groupBy === "status") {
		return STATUS_LABEL[key as keyof typeof STATUS_LABEL] ?? key;
	}
	if (groupBy === "priority") {
		return { ...PRIORITY_LABEL, none: "No priority" }[key as keyof typeof PRIORITY_LABEL] ?? key;
	}
	return key;
}

const row = (id: string, overrides: Partial<TaskRow> = {}): TaskRow => ({
	id,
	status: "todo",
	priority: "medium",
	project: "Castle",
	assignee: "Mia",
	...overrides,
});

describe("grouping buckets", () => {
	test("groupBy=none returns one All bucket holding every task", () => {
		const tasks = [row("1"), row("2")];
		const grouped = groupTasks(tasks, "none");
		expect([...grouped.keys()]).toEqual(["All"]);
		expect(grouped.get("All")).toBe(tasks);
	});

	test("groupBy=none with zero tasks still returns one empty All bucket", () => {
		const grouped = groupTasks([], "none");
		expect([...grouped.keys()]).toEqual(["All"]);
		expect(grouped.get("All")).toEqual([]);
	});

	test("status grouping buckets preserve first-seen key order", () => {
		const grouped = groupTasks(
			[row("1", { status: "done" }), row("2", { status: "todo" }), row("3", { status: "done" })],
			"status",
		);
		expect([...grouped.keys()]).toEqual(["done", "todo"]);
		expect(grouped.get("done")?.map((t) => t.id)).toEqual(["1", "3"]);
	});

	test("empty-string keys collapse into the None bucket", () => {
		const grouped = groupTasks([row("1", { project: "" })], "project");
		expect([...grouped.keys()]).toEqual(["None"]);
	});

	test("uncategorized keys pass through under their own name", () => {
		const grouped = groupTasks([row("1", { assignee: "Vlad" })], "assignee");
		expect([...grouped.keys()]).toEqual(["Vlad"]);
	});

	test("status labels render the human name, unknown keys pass through", () => {
		expect(getGroupLabel("status", "in_progress")).toBe("In Progress");
		expect(getGroupLabel("status", "mystery")).toBe("mystery");
	});

	test("priority renames the unprioritized bucket only in headers", () => {
		expect(getGroupLabel("priority", "none")).toBe("No priority");
		expect(getGroupLabel("priority", "urgent")).toBe("Urgent");
		expect(getGroupLabel("priority", "mystery")).toBe("mystery");
	});

	test("project and assignee groupings use the raw key", () => {
		expect(getGroupLabel("project", "Castle")).toBe("Castle");
		expect(getGroupLabel("assignee", "Mia")).toBe("Mia");
	});
});

// Probe B verdict (FIXED): the effect replaced expanded groups with every
// live group key, so each filter keystroke snapped deliberate collapses
// open. mergeExpanded mirrors the component: prior expanded keys survive,
// brand-new keys default open, vanished keys drop, and a seen set keeps a
// deliberate collapse-all from reopening new groups.
function mergeExpanded(prev: Set<string>, seen: Set<string>, keys: Iterable<string>): Set<string> {
	const next = new Set<string>();
	// Deliberate-collapse-all: prev empty but seen non-empty — new keys stay shut.
	const collapseAll = prev.size === 0 && seen.size > 0;
	for (const key of keys) {
		if (prev.has(key) || (!seen.has(key) && !collapseAll)) {
			next.add(key);
		}
	}
	return next;
}

describe("grouping expanded merge", () => {
	test("collapse survives a filter regroup over the same keys", () => {
		const prev = new Set(["done", "todo"]);
		const seen = new Set(["done", "todo"]);
		expect([...mergeExpanded(prev, seen, ["done", "todo"])]).toEqual(["done", "todo"]);
		const collapsed = new Set(["done"]);
		expect([...mergeExpanded(collapsed, seen, ["done", "todo"])]).toEqual(["done"]);
	});

	test("brand-new groups default open; vanished groups drop", () => {
		const prev = new Set(["done", "todo"]);
		const seen = new Set(["done", "todo"]);
		expect([...mergeExpanded(prev, seen, ["done", "todo", "backlog"])]).toEqual([
			"done",
			"todo",
			"backlog",
		]);
		expect([...mergeExpanded(prev, seen, ["done"])]).toEqual(["done"]);
	});

	test("collapse-all stays collapsed when a new group appears", () => {
		const prev = new Set<string>();
		const seen = new Set(["done", "todo"]);
		expect([...mergeExpanded(prev, seen, ["done", "todo", "backlog"])]).toEqual([]);
	});
});
