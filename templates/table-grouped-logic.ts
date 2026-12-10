//   pure grouping and sorting helpers for table-grouped.tsx — no components render here; the tree lives in table-grouped.tsx.
export type TaskStatus = "in_progress" | "todo" | "backlog" | "done";
export type TaskPriority = "urgent" | "high" | "medium" | "low" | "none";

export type GroupByField = "status" | "priority" | "project" | "assignee" | "none";

export interface TaskRow extends Record<string, unknown> {
	id: string;
	taskId: string;
	title: string;
	subtitle: string;
	status: TaskStatus;
	priority: TaskPriority;
	project: string;
	tags: string[];
	created: string;
	updated: string;
	assignee: string;
}

export const STATUS_LABEL: Record<TaskStatus, string> = {
	in_progress: "In Progress",
	todo: "Todo",
	backlog: "Backlog",
	done: "Done",
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
	urgent: "Urgent",
	high: "High",
	medium: "Medium",
	low: "Low",
	none: "None",
};

export function groupTasks(tasks: TaskRow[], groupBy: GroupByField): Map<string, TaskRow[]> {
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

export function getGroupLabel(groupBy: GroupByField, key: string): string {
	if (groupBy === "status") {
		return STATUS_LABEL[key as TaskStatus] ?? key;
	}
	if (groupBy === "priority") {
		// Group headers say "No priority" for the unprioritized bucket while the
		// inspector keeps the "None" filter vocabulary — same key, different
		// surface, so the shared label map is overridden only here.
		return { ...PRIORITY_LABEL, none: "No priority" }[key as TaskPriority] ?? key;
	}
	return key;
}

// Merge expanded-group state across a regroup: prior expanded keys survive,
// brand-new keys default open, vanished keys drop, and a seen set keeps a
// deliberate collapse-all from reopening new groups.
export function mergeExpanded(
	prev: Set<string>,
	seen: Set<string>,
	keys: Iterable<string>,
): Set<string> {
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
