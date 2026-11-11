// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   S[h=100dvh] > VH + (L[h=fill] > (LH[divider p=6] > Tbar[g=2] > (Hd"Sprint Board"[level=1 t=display-2] + Bd.neutral"8") + (H[g=2 wrap] > SE"Sprint" + D.strong + (H[g=1 a=center wrap] > IB"Sort" + IB"Filter" + IB"Search") + B.primary"Add task")) + (LC[p=0 !scroll] > G[c={min:280,max:4} g=4] > (C.muted[p=0] > L[h=fill] > (LH[divider p=3] > H[j=between a=center] > (H[g=1 a=center] > SD + Hd"To-do"[level=2] + (Po > IB)) + Tx"2") + (LC[p=3] > V[g=2] > (C[p=3] > V[g=2] > (H[j=between] > (H[g=2] > Tk + Bd) + MM) + (V[g=1] > Hd[level=3] + Tx) + Tx)*2)) + (C.muted[p=0] > L[h=fill] > (LH[divider p=3] > H[j=between a=center] > (H[g=1 a=center] > SD + Hd"In progress"[level=2] + (Po > IB)) + Tx"2") + (LC[p=3] > V[g=2] > (C[p=3] > V[g=2] > (H[j=between] > (H[g=2] > Tk + Bd) + MM) + (V[g=1] > Hd[level=3] + Tx) + Tx)*2)) + (C.muted[p=0] > L[h=fill] > (LH[divider p=3] > H[j=between a=center] > (H[g=1 a=center] > SD + Hd"In review"[level=2] + (Po > IB)) + Tx"1") + (LC[p=3] > V[g=2] > (C[p=3] > V[g=2] > (H[j=between] > (H[g=2] > Tk + Bd) + MM) + (V[g=1] > Hd[level=3] + Tx) + Tx))) + (C.muted[p=0] > L[h=fill] > (LH[divider p=3] > H[j=between a=center] > (H[g=1 a=center] > SD + Hd"Done"[level=2] + (Po > IB)) + Tx"3") + (LC[p=3] > V[g=2] > (C[p=3] > V[g=2] > (H[j=between] > (H[g=2] > Tk + Bd) + MM) + (V[g=1] > Hd[level=3] + Tx) + Tx)*3))) + (C[p=3] > V[g=2] > (H[j=between] > (H[g=2] > Tk + Bd) + MM) + (V[g=1] > Hd[level=3] + Tx) + Tx)

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { HStack, Layout, LayoutContent, LayoutHeader, VStack } from "@astryxdesign/core/Layout";
import { MoreMenu } from "@astryxdesign/core/MoreMenu";
import { Popover } from "@astryxdesign/core/Popover";
import { Section } from "@astryxdesign/core/Section";
import { Selector } from "@astryxdesign/core/Selector";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Heading, Text } from "@astryxdesign/core/Text";
import { Token } from "@astryxdesign/core/Token";
import { Toolbar } from "@astryxdesign/core/Toolbar";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import {
	ArrowUpDown,
	CircleCheck,
	ClipboardCheck,
	Filter,
	Inbox,
	Info,
	Plus,
	RotateCw,
	Search,
} from "lucide-react";
import {
	type KeyboardEvent as ReactKeyboardEvent,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	useEffect,
	useRef,
	useState,
} from "react";

// ============= TYPES =============

type ColumnId = "todo" | "in-progress" | "in-review" | "done";
type Priority = "high" | "medium" | "low";

interface WorkItem {
	id: string;
	column: ColumnId;
	ref: string;
	priority: Priority;
	title: string;
	description: string;
	lastEdited: string;
	dueDate: string;
}

interface ColumnMeta {
	id: ColumnId;
	title: string;
	variant: "neutral" | "info" | "warning" | "success";
	tooltip: string;
	emptyTitle: string;
	emptyDescription: string;
	emptyIcon: typeof Inbox;
}

// Where a dragged card will land: a column and an insertion index within it
// (measured against the cards remaining after the dragged card is removed).
interface DropTarget {
	column: ColumnId;
	index: number;
}

// Live state of an in-progress pointer drag. Coordinates are in viewport space.
interface DragState {
	id: string;
	width: number;
	height: number;
	offsetX: number;
	offsetY: number;
	pointerX: number;
	pointerY: number;
	target: DropTarget | null;
}

// ============= DATA =============

const COLUMNS: ColumnMeta[] = [
	{
		id: "todo",
		title: "To-do",
		variant: "neutral",
		tooltip: "Palette tasks queued for this sprint, waiting to be picked up.",
		emptyTitle: "To-do is empty",
		emptyDescription: "Tasks pulled into this sprint appear here.",
		emptyIcon: Inbox,
	},
	{
		id: "in-progress",
		title: "In progress",
		variant: "info",
		tooltip: "Theme work currently on the easel.",
		emptyTitle: "Nothing in progress",
		emptyDescription: "Tasks being worked on appear here.",
		emptyIcon: RotateCw,
	},
	{
		id: "in-review",
		title: "In review",
		variant: "info",
		tooltip: "Shades waiting for your contrast review.",
		emptyTitle: "Nothing in review",
		emptyDescription: "Tasks awaiting your review appear here.",
		emptyIcon: ClipboardCheck,
	},
	{
		id: "done",
		title: "Done",
		variant: "success",
		tooltip: "Shipped shades, sealed after dark.",
		emptyTitle: "Nothing done yet",
		emptyDescription: "Completed tasks appear here.",
		emptyIcon: CircleCheck,
	},
];

const PRIORITY_META: Record<Priority, { label: string; variant: "red" | "yellow" | "neutral" }> = {
	high: { label: "High", variant: "red" },
	medium: { label: "Medium", variant: "yellow" },
	low: { label: "Low", variant: "neutral" }, // neutral: low priority is not info
};

function groupByColumn(items: WorkItem[]): Record<ColumnId, WorkItem[]> {
	const map: Record<ColumnId, WorkItem[]> = {
		todo: [],
		"in-progress": [],
		"in-review": [],
		done: [],
	};
	for (const item of items) {
		map[item.column].push(item);
	}
	return map;
}

const INITIAL_ITEMS: WorkItem[] = [
	{
		id: "t1",
		column: "todo",
		ref: "Task 4821",
		priority: "low",
		title: "Draft the palette rollout brief",
		description:
			"Write a short brief outlining goals, scope, and contrast criteria for the Dracula rollout.",
		lastEdited: "2h ago",
		dueDate: "Jul 8",
	},
	{
		id: "t2",
		column: "todo",
		ref: "Task 4842",
		priority: "low",
		title: "Collect feedback from night-shift reviewers",
		description:
			"Gather input from key reviewers and summarize the main themes for the next review.",
		lastEdited: "1d ago",
		dueDate: "Jul 11",
	},
	{
		id: "p1",
		column: "in-progress",
		ref: "Task 4825",
		priority: "high",
		title: "Design the midnight landing page",
		description:
			"Create a first-pass layout in pure Dracula and share it for early feedback after dark.",
		lastEdited: "18m ago",
		dueDate: "Jul 3",
	},
	{
		id: "p2",
		column: "in-progress",
		ref: "Task 4833",
		priority: "medium",
		title: "Set up the theme workspace",
		description: "Configure the shared workspace and invite the coven so everyone has access.",
		lastEdited: "5m ago",
		dueDate: "Jul 4",
	},
	{
		id: "v1",
		column: "in-review",
		ref: "Task 4831",
		priority: "medium",
		title: "Review the moonlight contrast pass",
		description: "Check the new palette against text and border contrast gates before it ships.",
		lastEdited: "2h ago",
		dueDate: "Jul 5",
	},
	{
		id: "r1",
		column: "done",
		ref: "Task 4788",
		priority: "low",
		title: "Publish the weekly changelog",
		description:
			"Summarize progress, blockers, and next steps in a short update for the night shift.",
		lastEdited: "Yesterday",
		dueDate: "Jul 1",
	},
	{
		id: "r2",
		column: "done",
		ref: "Task 4789",
		priority: "high",
		title: "Prepare the midnight demo walkthrough",
		description: "Put together a candlelit walkthrough covering the main haunts for the demo.",
		lastEdited: "3d ago",
		dueDate: "Jun 30",
	},
	{
		id: "r3",
		column: "done",
		ref: "Task 4790",
		priority: "medium",
		title: "Review and merge open pull requests",
		description:
			"Go through the pending bloodlines, leave comments, and merge the ones that are ready.",
		lastEdited: "4d ago",
		dueDate: "Jun 28",
	},
];

// Pointer travel (px) before a press is promoted to a drag, so taps and clicks
// on card controls still register normally.
const DRAG_THRESHOLD = 5;

// ============= STYLES =============

// The dragged card is lifted out of flow and follows the pointer. It ignores
// pointer events so hit-testing reads the columns underneath it. The clone
// rides above shell chrome (layered 0-3) but stays under overlay surfaces
// (menus, dialogs layer at 500+ plus the top layer), so an open menu wins.
const DRAG_CLONE_LAYER = 100;
// ============= CARD BODY =============

// Shared card contents, rendered both in the column list and inside the
// floating drag clone so the two stay pixel-identical.
function BoardCardBody({
	item,
	onMove,
}: {
	item: WorkItem;
	onMove: (id: string, to: ColumnId) => void;
}) {
	const priority = PRIORITY_META[item.priority];
	const moveTargets = COLUMNS.filter((c) => c.id !== item.column).map((c) => ({
		label: `Move to ${c.title}`,
		onClick: () => onMove(item.id, c.id),
	}));

	return (
		<VStack gap={2}>
			<HStack hAlign="between" vAlign="start">
				<HStack gap={2} vAlign="center" wrap="wrap">
					<Token label={item.ref} size="sm" />
					<Badge label={priority.label} variant={priority.variant} />
				</HStack>
				<MoreMenu
					label="Work item actions"
					size="sm"
					items={[
						{ label: "Open" },
						{ label: "Assign to me" },
						{ type: "divider" },
						...moveTargets,
					]}
				/>
			</HStack>

			<VStack gap={1}>
				<Heading level={3}>{item.title}</Heading>
				<Text type="body" color="secondary" maxLines={2}>
					{item.description}
				</Text>
			</VStack>

			<Text type="supporting" color="secondary">
				Edited {item.lastEdited} · Due {item.dueDate}
			</Text>
		</VStack>
	);
}

// ============= BOARD CARD =============

function BoardCard({
	item,
	cardRef,
	onPointerDown,
	onMove,
}: {
	item: WorkItem;
	cardRef: (el: HTMLDivElement | null) => void;
	onPointerDown: (e: ReactPointerEvent, id: string) => void;
	onMove: (id: string, to: ColumnId) => void;
}) {
	// Keyboard-move path for the core drag interaction: arrow keys move the
	// focused card across columns. The pointer DnD below stays quarantined and
	// untouched; this only reuses its moveItem commit.
	const onKeyDown = (e: ReactKeyboardEvent) => {
		// Let the card's own controls (the actions menu) keep arrow keys.
		if ((e.target as HTMLElement).closest('button, [role="menuitem"], [role="menu"]')) {
			return;
		}
		const at = COLUMNS.findIndex((c) => c.id === item.column);
		const to =
			e.key === "ArrowRight"
				? COLUMNS[Math.min(COLUMNS.length - 1, at + 1)]
				: e.key === "ArrowLeft"
					? COLUMNS[Math.max(0, at - 1)]
					: undefined;
		if (!to || to.id === item.column) {
			return;
		}
		e.preventDefault();
		onMove(item.id, to.id);
	};
	return (
		<Card
			ref={cardRef}
			padding={3}
			// Cards stay static per the Dracula brand (no hover lift); the floating
			// drag clone floats above the board with the high shadow token instead.
			style={{ cursor: "grab", userSelect: "none", touchAction: "none" }}
			tabIndex={0}
			// Not `button`: the card contains its own actions menu and a heading,
			// and `button` makes every descendant presentational (ARIA
			// "children presentational"), hiding both from assistive tech. The
			// card is a member of the column list that happens to be focusable.
			role="listitem"
			aria-label={`${item.title}. In ${COLUMNS.find((c) => c.id === item.column)?.title}. Press left or right arrow to move across columns.`}
			onPointerDown={(e) => onPointerDown(e, item.id)}
			onKeyDown={onKeyDown}
		>
			<BoardCardBody item={item} onMove={onMove} />
		</Card>
	);
}

// ============= BOARD COLUMN =============

function BoardColumn({
	meta,
	count,
	contentRef,
	children,
}: {
	meta: ColumnMeta;
	count: number;
	contentRef: (el: HTMLDivElement | null) => void;
	children: ReactNode;
}) {
	return (
		<Card
			variant="muted"
			padding={0}
			style={{ minWidth: 0, height: "100%" }}
			// Each column is a landmark: the board region alone announces four
			// undifferentiated lists of cards.
			role="region"
			aria-label={`${meta.title} column`}
		>
			<Layout
				height="fill"
				header={
					<LayoutHeader hasDivider padding={3}>
						<HStack hAlign="between" vAlign="center">
							<HStack gap={1} vAlign="center">
								<StatusDot
									variant={meta.variant}
									label={`${meta.title} status`}
									isPulsing={meta.id === "in-progress" || meta.id === "in-review"}
								/>
								<Heading level={2}>{meta.title}</Heading>
								<Popover
									placement="below"
									width="min(20rem, calc(100vw - 2 * var(--space-viewport)))"
									label={`${meta.title} column help`}
									content={
										<Text type="body" color="secondary">
											{meta.tooltip}
										</Text>
									}
								>
									<IconButton
										label={`About the ${meta.title} column`}
										icon={<Icon icon={Info} size="sm" />}
										variant="ghost"
										size="sm"
									/>
								</Popover>
							</HStack>
							<Text type="supporting" color="secondary" hasTabularNumbers>
								{count}
							</Text>
						</HStack>
					</LayoutHeader>
				}
				content={
					<LayoutContent ref={contentRef} padding={3}>
						{children ?? (
							<EmptyState
								isCompact
								// 12px, not 24: this EmptyState sits inside a LayoutContent
								// padding={3} (12px), so 24 would render as 36px of block air
								// on the empty branch against 12px on the populated one.
								style={{ paddingBlock: "var(--spacing-3)" }}
								icon={<Icon icon={meta.emptyIcon} size="lg" color="secondary" />}
								title={meta.emptyTitle}
								description={meta.emptyDescription}
							/>
						)}
					</LayoutContent>
				}
			/>
		</Card>
	);
}

// ============= MAIN =============

export default function KanbanBoard() {
	const [items, setItems] = useState<WorkItem[]>(INITIAL_ITEMS);
	const [sprint, setSprint] = useState("003");
	const [drag, setDrag] = useState<DragState | null>(null);
	// Polite announcement for moves that have no visual follow (keyboard arrows,
	// menu "Move to …"). Pointer drags show their own landing ghost.
	const [announcement, setAnnouncement] = useState("");

	// Live element registries for pointer hit-testing (kept out of render state).
	const columnEls = useRef(new Map<ColumnId, HTMLElement>());
	const cardEls = useRef(new Map<string, HTMLElement>());
	const columnRefCbs = useRef(new Map<ColumnId, (el: HTMLDivElement | null) => void>());
	const cardRefCbs = useRef(new Map<string, (el: HTMLDivElement | null) => void>());
	const teardownRef = useRef<(() => void) | null>(null);
	const focusRafRef = useRef<number | null>(null);

	// One helper for both registries: stable per-key ref callbacks so
	// registering an element never churns across renders.
	function refCallback<K>(
		cbs: Map<K, (el: HTMLDivElement | null) => void>,
		els: Map<K, HTMLElement>,
		key: K,
	) {
		let cb = cbs.get(key);
		if (!cb) {
			cb = (el) => {
				if (el) {
					els.set(key, el);
				} else {
					els.delete(key);
				}
			};
			cbs.set(key, cb);
		}
		return cb;
	}

	const itemsByColumn = groupByColumn(items);

	const moveItem = (id: string, to: ColumnId) => {
		// A cross-column move remounts the card inside the destination list, so
		// focus would fall to <body> and the next arrow press would be lost.
		const hadFocus = cardEls.current.get(id)?.contains(document.activeElement) ?? false;
		const moved = items.find((item) => item.id === id);
		const column = COLUMNS.find((meta) => meta.id === to);
		setItems((prev) => prev.map((item) => (item.id === id ? { ...item, column: to } : item)));
		if (moved && column) {
			setAnnouncement(`Moved ${moved.title} to ${column.title}`);
		}
		if (hadFocus) {
			if (focusRafRef.current !== null) {
				cancelAnimationFrame(focusRafRef.current);
			}
			focusRafRef.current = requestAnimationFrame(() => {
				focusRafRef.current = null;
				cardEls.current.get(id)?.focus();
			});
		}
	};

	// Resolve the pointer position to a column + insertion index, ignoring the
	// card being dragged so the math is against the cards that stay in place.
	const computeTarget = (px: number, py: number, draggedId: string): DropTarget | null => {
		for (const [colId, el] of Array.from(columnEls.current.entries())) {
			const r = el.getBoundingClientRect();
			if (px < r.left || px > r.right || py < r.top || py > r.bottom) {
				continue;
			}

			const ids: string[] = [];
			for (const it of itemsByColumn[colId]) {
				if (it.id !== draggedId) {
					ids.push(it.id);
				}
			}

			let index = ids.length;
			for (let i = 0; i < ids.length; i++) {
				const cardEl = cardEls.current.get(ids[i]);
				if (!cardEl) {
					continue;
				}
				const cr = cardEl.getBoundingClientRect();
				if (py < cr.top + cr.height / 2) {
					index = i;
					break;
				}
			}
			return { column: colId, index };
		}
		return null;
	};

	// Rebuild the flat item list so the dragged card lands at the resolved slot
	// while every other card keeps its relative order.
	const commitDrag = (id: string, target: DropTarget) => {
		setItems((prev) => {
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
		});
	};

	const onCardPointerDown = (e: ReactPointerEvent, id: string) => {
		if (e.button !== 0) {
			return;
		}
		// Let the card's own controls (the actions menu) handle the press.
		if ((e.target as HTMLElement).closest('button, [role="menuitem"], [role="menu"]')) {
			return;
		}

		const el = cardEls.current.get(id);
		if (!el) {
			return;
		}

		const rect = el.getBoundingClientRect();
		const startX = e.clientX;
		const startY = e.clientY;
		const offsetX = startX - rect.left;
		const offsetY = startY - rect.top;
		const { width, height } = rect;

		let started = false;
		let target: DropTarget | null = null;

		const onMove = (ev: PointerEvent) => {
			if (
				!started &&
				Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < DRAG_THRESHOLD
			) {
				return;
			}
			started = true;
			target = computeTarget(ev.clientX, ev.clientY, id);
			setDrag({
				id,
				width,
				height,
				offsetX,
				offsetY,
				pointerX: ev.clientX,
				pointerY: ev.clientY,
				target,
			});
		};

		const onUp = () => {
			teardownRef.current?.();
			if (started && target) {
				commitDrag(id, target);
			}
			setDrag(null);
		};

		// Probe A (FIXED): pointercancel without a pointerup used to leave the
		// ghost slot, userSelect=none, and the window listeners behind. Cancel
		// takes the no-commit path through the same teardown as pointerup.
		const onCancel = () => {
			teardownRef.current?.();
			setDrag(null);
		};

		const teardown = () => {
			window.removeEventListener("pointermove", onMove);
			window.removeEventListener("pointerup", onUp);
			window.removeEventListener("pointercancel", onCancel);
			teardownRef.current = null;
		};
		teardownRef.current = teardown;

		window.addEventListener("pointermove", onMove);
		window.addEventListener("pointerup", onUp);
		window.addEventListener("pointercancel", onCancel);
	};

	const draggedItem = drag ? items.find((it) => it.id === drag.id) : undefined;
	const isDragging = drag !== null;

	// Suppress selection while dragging and detach listeners on unmount.
	useEffect(() => {
		if (!isDragging) {
			return;
		}
		const previous = document.body.style.userSelect;
		document.body.style.userSelect = "none";
		return () => {
			document.body.style.userSelect = previous;
		};
	}, [isDragging]);

	// Probe A (FIXED): the keyboard-move focus restore runs on a rAF that
	// outlives the board without this — cancel it alongside the drag teardown.
	useEffect(
		() => () => {
			teardownRef.current?.();
			if (focusRafRef.current !== null) {
				cancelAnimationFrame(focusRafRef.current);
				focusRafRef.current = null;
			}
		},
		[],
	);
	// Card nodes for a column, or null when the column should show its empty
	// state. A dashed ghost box marks the landing slot during a drag.
	const renderColumnCards = (colId: ColumnId): ReactNode => {
		const colItems = itemsByColumn[colId];
		const visible = drag ? colItems.filter((it) => it.id !== drag.id) : colItems;
		const ghostTarget = drag?.target && drag.target.column === colId ? drag : null;

		if (visible.length === 0 && !ghostTarget) {
			return null;
		}

		const nodes: ReactNode[] = visible.map((it) => (
			<BoardCard
				key={it.id}
				item={it}
				cardRef={refCallback(cardRefCbs.current, cardEls.current, it.id)}
				onPointerDown={onCardPointerDown}
				onMove={moveItem}
			/>
		));

		if (ghostTarget?.target) {
			const index = Math.min(ghostTarget.target.index, nodes.length);
			nodes.splice(
				index,
				0,
				<VStack
					key="drag-ghost"
					// Placeholder marking the landing slot; matches the dragged card's height.
					// Hidden from assistive tech: it is a visual target, not a list member.
					aria-hidden="true"
					style={{
						height: ghostTarget.height,
						borderRadius: "var(--radius-element)",
						backgroundColor: "var(--color-background-muted)",
					}}
				/>,
			);
		}

		return (
			<VStack gap={2} role="list">
				{nodes}
			</VStack>
		);
	};

	return (
		<Section height="100dvh">
			<VisuallyHidden role="status">{announcement}</VisuallyHidden>
			<Layout
				height="fill"
				header={
					<LayoutHeader hasDivider padding={6}>
						<Toolbar
							label="Board actions"
							gap={2}
							startContent={
								<>
									<Heading level={1} type="display-2">
										Sprint Board
									</Heading>
									<Badge label={items.length} variant="neutral" />
								</>
							}
							endContent={
								<HStack gap={2} wrap="wrap">
									<Selector
										label="Sprint"
										size="lg"
										width={160}
										isLabelHidden
										value={sprint}
										onChange={setSprint}
										options={[
											{ value: "003", label: "Sprint 003" },
											{ value: "002", label: "Sprint 002" },
											{ value: "001", label: "Sprint 001" },
										]}
									/>
									<Divider
										variant="strong"
										orientation="vertical"
										style={{ alignSelf: "stretch" }}
									/>
									<HStack gap={1} vAlign="center" wrap="wrap">
										<IconButton icon={<Icon icon={ArrowUpDown} size="sm" />} label="Sort" />
										<IconButton icon={<Icon icon={Filter} size="sm" />} label="Filter" />
										<IconButton icon={<Icon icon={Search} size="sm" />} label="Search" />
									</HStack>
									<Button
										label="Add task"
										variant="primary"
										icon={<Icon icon={Plus} size="sm" />}
									/>
								</HStack>
							}
						/>
					</LayoutHeader>
				}
				content={
					<LayoutContent padding={0} isScrollable={false}>
						<Grid
							columns={{ minWidth: 280, max: 4 }}
							gap={4}
							style={{
								overflowX: "auto",
								overflowY: "auto",
								height: "100%",
								padding: "var(--spacing-6)",
							}}
							tabIndex={0}
							role="region"
							aria-label="Sprint board columns"
						>
							{COLUMNS.map((meta) => (
								<BoardColumn
									key={meta.id}
									meta={meta}
									count={itemsByColumn[meta.id].length}
									contentRef={refCallback(columnRefCbs.current, columnEls.current, meta.id)}
								>
									{renderColumnCards(meta.id)}
								</BoardColumn>
							))}
						</Grid>
					</LayoutContent>
				}
			/>
			{drag && draggedItem ? (
				<Card
					padding={3}
					elevation="none"
					// Visual proxy for the pointer drag: its contents duplicate the
					// real card (including an actions menu), so keep it out of the
					// accessibility tree and the tab order.
					inert
					style={{
						position: "fixed",
						insetBlockStart: 0,
						insetInlineStart: 0,
						pointerEvents: "none",
						cursor: "grabbing",
						zIndex: DRAG_CLONE_LAYER,
						width: drag.width,
						borderColor: "var(--color-border-emphasized)",
						transform: `translate(${drag.pointerX - drag.offsetX}px, ${drag.pointerY - drag.offsetY}px)`,
					}}
				>
					<BoardCardBody item={draggedItem} onMove={() => {}} />
				</Card>
			) : null}
		</Section>
	);
}
