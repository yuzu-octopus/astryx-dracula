// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   L[h=fill] > (LH[divider p=6] > V[g=2] > (H[g=1 a=center] > Lk"Documents" + Bullet + Tx"Specs"[t=supporting]) + Hd"Refresh onboarding flow for workspaces"[level=1] + (H[g=2 a=center wrap] > Tx"In review"[t=supporting] + Bullet + Tx"5 comments"[t=supporting] + Bullet + Tx"2 unread threads"[t=supporting])) + (LC[p=0] > S.transparent[p=6] > V[g=6 mw=720] > (Hd"Summary"[level=2] + Tx + (H[g=3 a=start] > SI[fill] > Tx + CommentPin) + (Hd"Success criteria"[level=3] + UL[disc compact] > LI*3 + (H[g=3 a=start] > SI[fill] > Tx + CommentPin)))) + (LP[divider p=4] > V[g=6] > (Hd"Document"[level=3] + ML > MLI*3) + (Hd"Threads"[level=3] + V[g=3] > (H[g=2 a=center] > Av + V[g=0] > Tx + Tx[t=supporting] + SI[fill] + Bd)*2))

import { Avatar } from "@astryxdesign/core/Avatar";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { CommentPin, type CommentUser } from "@astryxdesign/core/CommentPin";
import { Divider } from "@astryxdesign/core/Divider";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { Icon } from "@astryxdesign/core/Icon";
import {
	HStack,
	Layout,
	LayoutContent,
	LayoutHeader,
	LayoutPanel,
	Section,
	StackItem,
	VStack,
} from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { usePopover } from "@astryxdesign/core/Popover";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Timestamp } from "@astryxdesign/core/Timestamp";
import { ArrowLeft } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";

// Definite ancestor for `height="fill"`: 100dvh, not minHeight: "100%" (a
// percentage min-height against an indefinite block computes to 0 — CSS 2.1
// §10.5). Templates ship standalone, so the page owns this, not the host.
const pageStyle: CSSProperties = { height: "100dvh" };

const SECTION_PADDING = 6;

// The showcase's own route stands in for the document list a real app would
// own. It is a destination, never an action.
const SELF_HASH = "#/templates/comment-pin";

const DOCUMENT_TITLE = "Refresh onboarding flow for workspaces";
const DOCUMENT_STATUS = "In review";
const DOCUMENT_UPDATED = "2026-03-15T14:20:00Z";
const CURRENT_USER: CommentUser = { id: "vlad-dracul", name: "Vlad Dracul" };

// ─── Participants ───────────────────────────────────────────────────────────
const SOFIA: CommentUser = { id: "sofia-alvarez", name: "Sofia Alvarez" };
const MARCUS: CommentUser = { id: "marcus-chen", name: "Marcus Chen" };
const PRIYA: CommentUser = { id: "priya-shah", name: "Priya Shah" };
const SPEC_ASSISTANT: CommentUser = {
	id: "spec-assistant",
	name: "Spec assistant",
	kind: "agent",
};

// ─── Document body ──────────────────────────────────────────────────────────
const INTRO_PARAGRAPH =
	"Recent cohorts activate at 42 percent by day seven. Interview evidence points to an empty starting state and a long welcome sequence as the two largest contributors to the drop between account creation and the first meaningful action in a new workspace.";
const ANNOTATED_PARAGRAPH_ONE =
	"Ship a revised flow that shortens the welcome sequence, seeds every new workspace with a sample project, and measures activation as the percentage of workspaces that reach three completed actions in the first three days.";
const SUCCESS_CRITERIA = [
	"Day-seven activation rises from 42 to 55 percent for new workspaces in the variant.",
	"Median time to first completed action drops below eight minutes.",
	"No regression in day-thirty retention.",
];
const ANNOTATED_PARAGRAPH_TWO =
	"The variant ships behind the existing onboarding gate at no additional cost to workspaces on the standard plan; the sample project is created once per workspace and can be deleted at any time.";
const CLOSING_PARAGRAPH =
	"Rollout begins with internal workspaces, then five percent of new sign-ups, with activation compared cohort-over-cohort before the variant becomes the default.";

// ─── Anchored threads ───────────────────────────────────────────────────────
type ThreadMessage = {
	id: number;
	author: CommentUser;
	time: string;
	body: string;
};

type CommentThread = {
	id: string;
	anchor: string;
	participants: readonly [CommentUser, ...CommentUser[]];
	threadCount: number;
	unreadCount: number;
	size: "sm" | "md";
	messages: ThreadMessage[];
	isResolved: boolean;
};

const INITIAL_THREADS: CommentThread[] = [
	{
		id: "activation-target",
		anchor: "Activation target",
		participants: [SOFIA],
		threadCount: 1,
		unreadCount: 1,
		size: "sm",
		isResolved: false,
		messages: [
			{
				id: 1,
				author: SOFIA,
				time: "2026-03-15T09:12:00Z",
				body: "Is 55 percent the right bar here? The last cohort study landed at 48, so this target assumes the sample project does most of the lift.",
			},
			{
				id: 2,
				author: CURRENT_USER,
				time: "2026-03-15T10:03:00Z",
				body: "It does most of the lift in the prototype tests. Happy to keep 55 as the goal and report against 48 as the conservative read.",
			},
		],
	},
	{
		id: "plan-cost",
		anchor: "Plan cost",
		// Four distinct participants on a grouped pin: the pin shows the first
		// two plus its overflow circle, because grouped pins cap at three
		// circles. threadCount is the caller-owned grouping total.
		participants: [PRIYA, MARCUS, SPEC_ASSISTANT, SOFIA],
		threadCount: 4,
		unreadCount: 1,
		size: "md",
		isResolved: false,
		messages: [
			{
				id: 1,
				author: PRIYA,
				time: "2026-03-15T11:40:00Z",
				body: "Confirming the sample project carries no metered cost on the standard plan — creation and deletion are both unmetered.",
			},
			{
				id: 2,
				author: SPEC_ASSISTANT,
				time: "2026-03-15T11:44:00Z",
				body: "Checked against the current plan page: no line item covers a seeded workspace, so the claim holds today.",
			},
			{
				id: 3,
				author: MARCUS,
				time: "2026-03-15T13:05:00Z",
				body: "Flagging one nit: workspaces created before this ships never get the sample, so the sentence should only promise it for new ones.",
			},
		],
	},
];

// ─── Shared pieces ──────────────────────────────────────────────────────────
// A separator inside one metadata line. It is aria-hidden: the pauses it
// draws are visual grouping, and a screen reader already hears the fields as
// separate text nodes.
function Bullet() {
	return (
		<Text type="supporting" color="secondary" aria-hidden="true">
			{"・"}
		</Text>
	);
}

function PersonRow({ user }: { user: CommentUser }) {
	return (
		<HStack gap={2} vAlign="center">
			<Avatar name={user.name} size="xsm" />
			<Text type="body">{user.name}</Text>
		</HStack>
	);
}

// ─── Thread popover ─────────────────────────────────────────────────────────
// The surface one pin opens: the thread's messages plus the reply box. It is
// presentational — the page owns the popover, the draft and the thread state,
// and this reads them — so both pins share one surface without sharing state.
function ThreadSurface({
	thread,
	draft,
	onDraftChange,
	onReply,
	onResolve,
}: {
	thread: CommentThread;
	draft: string;
	onDraftChange: (value: string) => void;
	onReply: () => void;
	onResolve: () => void;
}) {
	return (
		<VStack gap={4}>
			<VStack gap={1}>
				<Heading level={3}>{thread.anchor}</Heading>
				<Text type="supporting" color="secondary" hasTabularNumbers>
					{thread.messages.length} {thread.messages.length === 1 ? "comment" : "comments"}
				</Text>
			</VStack>
			<VStack gap={4}>
				{thread.messages.map((message) => (
					<HStack key={message.id} gap={3} vAlign="start">
						<Avatar name={message.author.name} size="sm" />
						<StackItem size="fill">
							<VStack gap={1}>
								<HStack gap={2} vAlign="center">
									<Text type="body" weight="semibold">
										{message.author.name}
									</Text>
									<StackItem size="fill" />
									<Timestamp
										value={message.time}
										format="relative"
										type="supporting"
										color="secondary"
									/>
								</HStack>
								<Text type="body" textWrap="wrap">
									{message.body}
								</Text>
							</VStack>
						</StackItem>
					</HStack>
				))}
			</VStack>
			<Divider />
			<VStack gap={2}>
				<TextArea
					width="100%"
					label={`Reply on ${thread.anchor}`}
					isLabelHidden
					placeholder="Write a reply…"
					value={draft}
					onChange={onDraftChange}
					rows={3}
				/>
				<HStack gap={2} hAlign="end">
					<Button label="Resolve thread" variant="ghost" onClick={onResolve} />
					<Button
						label="Reply"
						variant="primary"
						isDisabled={draft.trim().length === 0}
						onClick={onReply}
					/>
				</HStack>
			</VStack>
		</VStack>
	);
}

// Anchor paragraphs carry an id and tabIndex={-1} so resolving a thread can
// move focus to the paragraph it annotates: resolving unmounts the pin the
// popover just returned focus to, and focus must not fall to the page body.
const ACTIVATION_ANCHOR_ID = "comment-pin-activation-paragraph";
const PLAN_COST_ANCHOR_ID = "comment-pin-plan-cost-paragraph";

// One paragraph of the document plus the pin anchored to it. The caller
// passes the pin (or a Resolved badge once its thread is closed), so the
// paragraph itself records that its discussion is finished.
function AnchoredParagraph({
	children,
	pin,
	anchorId,
}: {
	children: ReactNode;
	pin: ReactNode;
	anchorId: string;
}) {
	return (
		<HStack gap={3} vAlign="start">
			<StackItem size="fill">
				<Text type="body" textWrap="wrap" id={anchorId} tabIndex={-1}>
					{children}
				</Text>
			</StackItem>
			{pin}
		</HStack>
	);
}

// ─── Page header ────────────────────────────────────────────────────────────
function PageHeader({
	commentCount,
	unreadThreadCount,
}: {
	commentCount: number;
	unreadThreadCount: number;
}) {
	return (
		<LayoutHeader hasDivider padding={6}>
			<VStack gap={2}>
				<HStack gap={1} vAlign="center">
					<Icon icon={ArrowLeft} size="sm" />
					<Link href={SELF_HASH}>Documents</Link>
					<Bullet />
					<Text type="supporting" color="secondary">
						Specs
					</Text>
				</HStack>
				<Heading level={1} maxLines={2}>
					{DOCUMENT_TITLE}
				</Heading>
				{/* Every number on this line is counted from state, as in
				    work-item-detail.tsx: the tallies read the threads the body
				    renders, so a reply or a resolve moves them. */}
				<HStack gap={2} vAlign="center" wrap="wrap">
					<Text type="supporting" color="secondary">
						{DOCUMENT_STATUS}
					</Text>
					<Bullet />
					<Text type="supporting" color="secondary" hasTabularNumbers>
						{commentCount} comments
					</Text>
					<Bullet />
					<Text type="supporting" color="secondary" hasTabularNumbers>
						{unreadThreadCount} unread threads
					</Text>
				</HStack>
			</VStack>
		</LayoutHeader>
	);
}

// ─── Document rail ──────────────────────────────────────────────────────────
function DocumentPanel({ threads }: { threads: CommentThread[] }) {
	return (
		<VStack gap={6}>
			<VStack gap={4}>
				<Heading level={3}>Document</Heading>
				<MetadataList>
					<MetadataListItem label="Owner">
						<PersonRow user={SOFIA} />
					</MetadataListItem>
					<MetadataListItem label="Status">
						<Text type="body">{DOCUMENT_STATUS}</Text>
					</MetadataListItem>
					<MetadataListItem label="Last updated">
						<Timestamp value={DOCUMENT_UPDATED} format="date" type="body" color="primary" />
					</MetadataListItem>
				</MetadataList>
			</VStack>
			<VStack gap={4}>
				<Heading level={3}>Threads</Heading>
				<VStack gap={3}>
					{threads.map((thread) => (
						<HStack key={thread.id} gap={2} vAlign="center">
							<Avatar name={thread.participants[0].name} size="xsm" />
							<VStack gap={0}>
								<Text type="body" weight="semibold">
									{thread.anchor}
								</Text>
								<Text type="supporting" color="secondary" hasTabularNumbers>
									{thread.messages.length} {thread.messages.length === 1 ? "comment" : "comments"}
									{thread.isResolved ? " · resolved" : ""}
								</Text>
							</VStack>
							<StackItem size="fill" />
							{thread.isResolved ? (
								<Badge variant="success" label="Resolved" />
							) : thread.unreadCount > 0 ? (
								<Badge variant="yellow" label="Unread" />
							) : (
								<Badge variant="neutral" label="Read" />
							)}
						</HStack>
					))}
				</VStack>
			</VStack>
		</VStack>
	);
}

// ─── Page ───────────────────────────────────────────────────────────────────
export default function CommentPinPage() {
	const [threads, setThreads] = useState(INITIAL_THREADS);
	const isNarrow = useMediaQuery("(max-width: 1024px)");

	const openThreads = threads.filter((thread) => !thread.isResolved);
	const commentCount = threads.reduce((total, thread) => total + thread.messages.length, 0);
	const unreadThreadCount = openThreads.filter((thread) => thread.unreadCount > 0).length;

	const markThreadRead = (id: string) => {
		setThreads((previous) =>
			previous.map((thread) =>
				thread.id === id && thread.unreadCount > 0 ? { ...thread, unreadCount: 0 } : thread,
			),
		);
	};

	const replyToThread = (id: string, body: string) => {
		setThreads((previous) =>
			previous.map((thread) => {
				if (thread.id !== id) {
					return thread;
				}
				const nextId = thread.messages.reduce((max, message) => Math.max(max, message.id), 0) + 1;
				return {
					...thread,
					messages: [
						...thread.messages,
						{
							id: nextId,
							author: CURRENT_USER,
							time: new Date().toISOString(),
							body,
						},
					],
				};
			}),
		);
	};

	const resolveThread = (id: string) => {
		setThreads((previous) =>
			previous.map((thread) =>
				thread.id === id ? { ...thread, isResolved: true, unreadCount: 0 } : thread,
			),
		);
	};

	const [activationThread, planCostThread] = threads;

	// Each pin owns one popover thread, wired the way CommentPin's docs wire
	// it: triggerRef on the pin, triggerProps spread onto it, render() hosting
	// the thread surface. Opening a thread clears its unread count.
	const activationPopover = usePopover({
		dialogLabel: `Comments on ${activationThread.anchor}`,
		padding: 4,
	});
	const planCostPopover = usePopover({
		dialogLabel: `Comments on ${planCostThread.anchor}`,
		padding: 4,
	});
	const [activationDraft, setActivationDraft] = useState("");
	const [planCostDraft, setPlanCostDraft] = useState("");

	const submitActivationReply = () => {
		const body = activationDraft.trim();
		if (body.length === 0) {
			return;
		}
		replyToThread(activationThread.id, body);
		setActivationDraft("");
	};

	const submitPlanCostReply = () => {
		const body = planCostDraft.trim();
		if (body.length === 0) {
			return;
		}
		replyToThread(planCostThread.id, body);
		setPlanCostDraft("");
	};

	return (
		<>
			<Layout
				style={pageStyle}
				height="fill"
				header={<PageHeader commentCount={commentCount} unreadThreadCount={unreadThreadCount} />}
				content={
					<LayoutContent role="main" padding={0}>
						<Section variant="transparent" padding={SECTION_PADDING}>
							<VStack gap={6} maxWidth={720}>
								<Heading level={2}>Summary</Heading>
								<Text type="body" textWrap="wrap">
									{INTRO_PARAGRAPH}
								</Text>
								<AnchoredParagraph
									anchorId={ACTIVATION_ANCHOR_ID}
									pin={
										activationThread.isResolved ? (
											<Badge variant="success" label="Resolved" />
										) : (
											<CommentPin
												label="Open comments on Activation target"
												participants={activationThread.participants}
												size={activationThread.size}
												threadCount={activationThread.threadCount}
												unreadCount={activationThread.unreadCount}
												isHighlighted={activationPopover.isOpen}
												ref={activationPopover.triggerRef}
												onClick={() => {
													if (!activationPopover.isOpen) {
														markThreadRead(activationThread.id);
													}
													activationPopover.toggle();
												}}
												{...activationPopover.triggerProps}
											/>
										)
									}
								>
									{ANNOTATED_PARAGRAPH_ONE}
								</AnchoredParagraph>
								<VStack gap={2}>
									<Heading level={3}>Success criteria</Heading>
									<List listStyle="disc" density="compact">
										{SUCCESS_CRITERIA.map((criterion) => (
											<ListItem
												key={criterion}
												label={
													<Text type="body" textWrap="wrap">
														{criterion}
													</Text>
												}
											/>
										))}
									</List>
								</VStack>
								<AnchoredParagraph
									anchorId={PLAN_COST_ANCHOR_ID}
									pin={
										planCostThread.isResolved ? (
											<Badge variant="success" label="Resolved" />
										) : (
											<CommentPin
												label="Open comments on Plan cost"
												participants={planCostThread.participants}
												size={planCostThread.size}
												threadCount={planCostThread.threadCount}
												unreadCount={planCostThread.unreadCount}
												isHighlighted={planCostPopover.isOpen}
												ref={planCostPopover.triggerRef}
												onClick={() => {
													if (!planCostPopover.isOpen) {
														markThreadRead(planCostThread.id);
													}
													planCostPopover.toggle();
												}}
												{...planCostPopover.triggerProps}
											/>
										)
									}
								>
									{ANNOTATED_PARAGRAPH_TWO}
								</AnchoredParagraph>
								<Text type="body" textWrap="wrap">
									{CLOSING_PARAGRAPH}
								</Text>
							</VStack>
						</Section>
					</LayoutContent>
				}
				end={
					isNarrow ? undefined : (
						<LayoutPanel
							width={340}
							padding={4}
							hasDivider
							role="complementary"
							label="Document details"
						>
							<DocumentPanel threads={threads} />
						</LayoutPanel>
					)
				}
			/>
			{activationPopover.render(
				<ThreadSurface
					thread={activationThread}
					draft={activationDraft}
					onDraftChange={setActivationDraft}
					onReply={submitActivationReply}
					onResolve={() => {
						activationPopover.hide();
						// hide() returns focus to the pin; resolving unmounts
						// it, so move focus to the annotated paragraph first.
						document.getElementById(ACTIVATION_ANCHOR_ID)?.focus();
						resolveThread(activationThread.id);
					}}
				/>,
				{ placement: "below" },
			)}
			{planCostPopover.render(
				<ThreadSurface
					thread={planCostThread}
					draft={planCostDraft}
					onDraftChange={setPlanCostDraft}
					onReply={submitPlanCostReply}
					onResolve={() => {
						planCostPopover.hide();
						document.getElementById(PLAN_COST_ANCHOR_ID)?.focus();
						resolveThread(planCostThread.id);
					}}
				/>,
				{ placement: "below" },
			)}
		</>
	);
}
