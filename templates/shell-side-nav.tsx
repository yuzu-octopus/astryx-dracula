// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   A[cp=0 @sideNav=(SN[collapsible header=SideNavHeading] > (SNS > SNI"New chat" + SNI"Search" + SNI"Library") + D + (SNS > SNI"Personal" > (SNI"Full-moon rite planning"! + SNI"Potion recipes for the week" + SNI"Grimoire recommendations")) + (SNS > SNI"Settings" + SNI"Sarah Chen"))] > L[h=fill] > (LC[p=6] > V[g=5] > (H > C.muted[p=0])*4) + (LF > TI"Message Night Owl…")
// Note: skeleton placeholders carry no Hd by design (skill skeleton-shell
// exemption) — routed pages supply the h1.

import { AppShell } from "@astryxdesign/core/AppShell";
import { Card } from "@astryxdesign/core/Card";
import { Divider } from "@astryxdesign/core/Divider";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav";
import { HStack, VStack } from "@astryxdesign/core/Stack";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Heading } from "@astryxdesign/core/Text";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { TextInput } from "@astryxdesign/core/TextInput";
import { BookOpen, CircleUserRound, Plus, Search, Settings, Sparkles, User } from "lucide-react";
import { useState } from "react";

const WORKSPACES = [
	{
		name: "Personal",
		icon: User,
		chats: [
			{
				label: "Full-moon rite planning",
				status: "success",
				statusLabel: "Active",
			},
			{
				label: "Potion recipes for the week",
				status: "neutral",
				statusLabel: "Idle",
			},
			{
				label: "Grimoire recommendations",
				status: "warning",
				statusLabel: "Needs review",
			},
		],
	},
] as const;

const SELECTED_CHAT = "Full-moon rite planning";
// Same-route hash: demo links stay focusable anchors without escaping the
// template through the hash router (bare "#" would drop back to the home page).
const SELF_HASH = "#/templates/shell-side-nav";

// `id` carries the React key: the bubbles are positional placeholders, and an
// index key would remount every row below an inserted one.
const MESSAGES = [
	{ id: "context", role: "assistant", width: "78%", height: 104 },
	{ id: "follow-up", role: "user", width: "48%", height: 48 },
	{ id: "answer", role: "assistant", width: "64%", height: 132 },
	{ id: "reply", role: "user", width: "38%", height: 40 },
];

export default function ShellSideNav() {
	const [selectedChat, setSelectedChat] = useState(SELECTED_CHAT);
	const [draft, setDraft] = useState("");
	return (
		<>
			{/* Chrome and a skeleton preview render no heading of their own. */}
			<VisuallyHidden>
				<Heading level={1}>Side navigation shell</Heading>
			</VisuallyHidden>
			<AppShell
				contentPadding={0}
				sideNav={
					<SideNav
						collapsible
						resizable={{ defaultWidth: 300, minWidth: 220, maxWidth: 420 }}
						header={
							<SideNavHeading
								heading="Night Owl"
								icon={<NavIcon icon={<Icon icon={Sparkles} size="sm" />} />}
								headingHref={SELF_HASH}
							/>
						}
						footer={
							<SideNavSection title="Account" isHeaderHidden>
								<SideNavItem label="Settings" icon={Settings} href={SELF_HASH} />
								<SideNavItem label="Sarah Chen" icon={CircleUserRound} href={SELF_HASH} />
							</SideNavSection>
						}
					>
						<SideNavSection title="Menu" isHeaderHidden>
							<SideNavItem label="New chat" icon={Plus} href={SELF_HASH} />
							<SideNavItem label="Search" icon={Search} href={SELF_HASH} />
							<SideNavItem label="Library" icon={BookOpen} href={SELF_HASH} />
						</SideNavSection>
						<Divider />
						<SideNavSection title="Workspaces" isHeaderHidden>
							{WORKSPACES.map((workspace) => (
								<SideNavItem
									key={workspace.name}
									label={workspace.name}
									icon={workspace.icon}
									collapsible={{ defaultIsCollapsed: false }}
								>
									{/* The nested rows are direct children, not wrapped in a
                    VStack: core 0.7.2 made nested SideNavItems span the
                    full width of the nav list with the indent inside the row,
                    and any non-SideNavItem content in between (a VStack is
                    exactly that) takes the children out of that flow. */}
									{workspace.chats.map((chat) => (
										// The hover-only MoreMenu was four dead actions unreachable
										// by keyboard and touch, so it goes: the status dot stays
										// always visible (its label doubles as the tooltip), and
										// selecting a conversation switches selection.
										<SideNavItem
											key={chat.label}
											label={chat.label}
											href={SELF_HASH}
											isSelected={chat.label === selectedChat}
											onClick={() => setSelectedChat(chat.label)}
											endContent={<StatusDot variant={chat.status} label={chat.statusLabel} />}
										/>
									))}
								</SideNavItem>
							))}
						</SideNavSection>
					</SideNav>
				}
			>
				<Layout
					height="fill"
					contentWidth={768}
					content={
						<LayoutContent padding={6}>
							{/* Skeleton chrome only — the routed conversation supplies the h1. */}
							<VStack gap={5}>
								{MESSAGES.map((message) => (
									<HStack key={message.id} hAlign={message.role === "assistant" ? "start" : "end"}>
										<Card
											variant="muted"
											padding={0}
											width={message.width}
											height={message.height}
										/>
									</HStack>
								))}
							</VStack>
						</LayoutContent>
					}
					footer={
						<LayoutFooter>
							<TextInput
								label="Message Night Owl"
								isLabelHidden
								placeholder="Message Night Owl…"
								value={draft}
								onChange={setDraft}
								width="100%"
							/>
						</LayoutFooter>
					}
				/>
			</AppShell>
		</>
	);
}
