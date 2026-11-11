// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   L[h=fill] > (LP[w=320 p=0 divider] > V[g=4] > (S.transparent[p=4] > V[g=4] > (TI"Page title" + Hd"Page Editor"[level=1 t=display-2]) + Tbar) + (V[g=4] > (V[g=0] > (TL > Tab"Blocks"! + Tab"Properties") + D) + (S.transparent[p=4] > (V[g=2] > (V[g=1] > Hd"Add Block"[level=3] + UL) + (V[g=1] > Hd"Layers"[level=3] + UL)) + (V[g=4] > TI"Heading" + TA"Description")))) + (LC[p=8] > V[g=4] > SC*3) ;; Dlg[variant=fullscreen p=0] > L[h=fill] > (LH[divider] > (H[g=3 j=between a=center] > Hd"Customize"[level=3] + IB"Close")) + (LC[p=0] > (V[g=4] > (V[g=0] > (TL > Tab"Blocks"! + Tab"Properties") + D) + (S.transparent[p=4] > (V[g=2] > (V[g=1] > Hd"Add Block"[level=3] + UL) + (V[g=1] > Hd"Layers"[level=3] + UL)) + (V[g=4] > TI"Heading" + TA"Description")))))

import { Button } from "@astryxdesign/core/Button";
import { Center } from "@astryxdesign/core/Center";
import { Dialog } from "@astryxdesign/core/Dialog";
import { Divider } from "@astryxdesign/core/Divider";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { Icon } from "@astryxdesign/core/Icon";
import {
	HStack,
	Layout,
	LayoutContent,
	LayoutHeader,
	LayoutPanel,
	VStack,
} from "@astryxdesign/core/Layout";
import { List, ListItem } from "@astryxdesign/core/List";
import { Section } from "@astryxdesign/core/Section";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { SelectableCard } from "@astryxdesign/core/SelectableCard";
import { Selector } from "@astryxdesign/core/Selector";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import type { TableColumn } from "@astryxdesign/core/Table";
import { proportional, Table } from "@astryxdesign/core/Table";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Toolbar } from "@astryxdesign/core/Toolbar";
import {
	Banknote,
	CarFront,
	ChevronDown,
	ChevronUp,
	CirclePlay,
	CirclePlus,
	Columns,
	Eye,
	FileText,
	Image,
	LayoutGrid,
	Lock,
	Megaphone,
	Monitor,
	MousePointerClick,
	ShoppingBag,
	ShoppingCart,
	SlidersHorizontal,
	Smartphone,
	Sparkles,
	Tablet,
	Trash2,
	X,
} from "lucide-react";
import {
	type ComponentType,
	type CSSProperties,
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	type SVGProps,
	useCallback,
	useState,
} from "react";

type BlockType = "hero" | "text" | "image" | "button" | "cards" | "features" | "cta";

interface Block {
	id: string;
	type: BlockType;
	label: string;
	props: Record<string, unknown>;
}

type ViewportSize = "desktop" | "tablet" | "phone";
type SidebarTab = "blocks" | "properties";
type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const BLOCK_META: Record<BlockType, { label: string; icon: IconComponent }> = {
	hero: { label: "Hero", icon: LayoutGrid },
	text: { label: "Text", icon: FileText },
	image: { label: "Image", icon: Image },
	button: { label: "Button", icon: MousePointerClick },
	cards: { label: "Cards", icon: Columns },
	features: { label: "Features", icon: Sparkles },
	cta: { label: "CTA", icon: Megaphone },
};

type Transaction = {
	id: string;
	name: string;
	category: string;
	date: string;
	amount: string;
	isPositive?: boolean;
};

const CATEGORY_ICONS: Record<string, IconComponent> = {
	"Food & Drink": ShoppingBag,
	Groceries: ShoppingCart,
	Income: Banknote,
	Transport: CarFront,
	Entertainment: CirclePlay,
};

// The minimums clear the 375px phone canvas once the preview card's 24px
// padding is taken out; the widest column carries the slack and every cell
// truncates rather than pushing the table past the card.
const TRANSACTION_COLUMNS: TableColumn<Transaction>[] = [
	{
		key: "name",
		header: "Transaction",
		width: proportional(2, { minWidth: 104 }),
		renderCell: (item: Transaction) => (
			<HStack gap={3} vAlign="center">
				<Icon icon={CATEGORY_ICONS[item.category] || Sparkles} />
				<VStack gap={0}>
					<Text type="body" weight="semibold">
						{item.name}
					</Text>
					<Text type="supporting" color="secondary">
						{item.category}
					</Text>
				</VStack>
			</HStack>
		),
	},
	{
		key: "date",
		header: "Date",
		width: proportional(1, { minWidth: 64 }),
		renderCell: (item: Transaction) => (
			<Text type="body" color="secondary" hasTabularNumbers>
				{item.date}
			</Text>
		),
	},
	{
		key: "amount",
		header: "Amount",
		width: proportional(1, { minWidth: 88 }),
		renderCell: (item: Transaction) => (
			<Text type="body" weight="semibold" hasTabularNumbers>
				{item.amount}
			</Text>
		),
	},
];

const VIEWPORT_MAX: Record<ViewportSize, number> = {
	desktop: 960,
	tablet: 768,
	phone: 375,
};

const DEFAULT_BLOCKS: Block[] = [
	{
		id: "2",
		type: "features",
		label: "Recent Transactions",
		props: {
			heading: "Recent Transactions",
			description: "Your latest account activity.",
			items: [
				{
					id: "t1",
					name: "Midnight Oil Coffee",
					category: "Food & Drink",
					date: "Today, 10:24 AM",
					amount: "-$6.50",
				},
				{
					id: "t2",
					name: "Moonlit Market",
					category: "Groceries",
					date: "Yesterday",
					amount: "-$142.30",
				},
				{
					id: "t3",
					name: "Night Shift Payout",
					category: "Income",
					date: "Oct 12",
					amount: "+$4,200.00",
					isPositive: true,
				},
				{
					id: "t4",
					name: "Night Owl Rides",
					category: "Transport",
					date: "Oct 11",
					amount: "-$24.10",
				},
				{
					id: "t5",
					name: "Cryptflix Subscription",
					category: "Entertainment",
					date: "Oct 10",
					amount: "-$19.99",
				},
			],
		},
	},
	{
		id: "3",
		type: "text",
		label: "Syncing State",
		props: {
			heading: "Syncing your accounts",
			description: "We're pulling in your latest transactions.\nThis usually takes a few seconds.",
			buttonLabel: "Cancel",
		},
	},
	{
		id: "4",
		type: "cta",
		label: "Trust Notice",
		props: {
			heading: "Adding devices from people you trust",
			description:
				"When you approve a request, you grant someone full access to your account. They'll be able to change reservations and send messages on your behalf.",
		},
	},
];

function defaultProps(type: BlockType): Record<string, unknown> {
	switch (type) {
		case "hero":
			return {
				heading: "Midnight at the Castle Gates",
				subheading: "Gather the coven — the night is young and the candles are lit.",
				buttonLabel: "Enter the night",
				alignment: "center",
			};
		case "text":
			return { content: "Enter your text here." };
		case "image":
			return {};
		case "button":
			return { label: "Button", variant: "primary", size: "md" };
		case "cards":
			return {
				cards: [
					{
						title: "Pricing",
						description: "Flexible plans for every team size.",
					},
					{
						title: "Support",
						description: "Get help whenever you need it.",
					},
				],
			};
		case "features":
			return {
				heading: "Activity",
				description: "",
				items: [
					{
						id: "t1",
						name: "New Item",
						category: "General",
						date: "Today",
						amount: "$0.00",
					},
				],
			};
		case "cta":
			return {
				heading: "Join the Midnight Coven",
				description: "Claim your seat at the table — letters from the crypt, once a moon.",
				primaryLabel: "Join the coven",
				secondaryLabel: "Read the lore",
			};
	}
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
// The layout (sidebar + scrollable canvas, full height) is all Layout +
// LayoutPanel now. The few remaining styles are things Astryx has no prop for:
// the responsive canvas max-width, a selection ring on the active block card,
// and the circular icon chip's surface.

// Fill the window. Layout height="fill" is height:100%, which only resolves
// against a definite height — and the host's <html>/<body> don't set one, so
// the layout anchors a definite viewport height itself. No background; the
// host owns the page surface.
const pageStyle: CSSProperties = { height: "100dvh" };
// Canvas reflows to the chosen viewport width; VStack has no maxWidth prop.
const canvasStyle = (maxWidth: number): CSSProperties => ({
	maxWidth,
	width: "100%",
	marginInline: "auto",
});
// `clickable` and `selectedCard` are gone: the eight block cards are core's
// `SelectableCard` now, which supplies the cursor, the hover overlay
// (`SelectableCard.tsx:90` reads `--color-overlay-hover`) and the selected ring
// from the same tokens this file was hand-rolling. Worth recording why the old
// pair was wrong twice over: it was reachable only as an inline `style` spread,
// and a spread of a lookup is not a measurement — those values were never
// checked against what `Card` actually renders. The 1.4.11 non-claim on the
// ring colour is unchanged and still stands: Comment #6272A4 cannot reach
// 3:1 on #343746 at any alpha, and core's own selected ring has that ceiling.
// The sidebar keeps its width when the canvas is wider than the window.
const panelShrink: CSSProperties = { flexShrink: 0 };
// Square muted chip behind the CTA icon — Center handles the centering
// and sizing; only the surface (radius + fill) needs custom CSS.
const iconCircle: CSSProperties = {
	borderRadius: "var(--radius-element)",
	backgroundColor: "var(--color-selection)",
};

// ---------------------------------------------------------------------------
// Properties Form
// ---------------------------------------------------------------------------

// Heading/description pair shared by the hero/text/features/cta branches.
// Hero labels it "Subheading" and adds its own button/alignment controls;
// the merge keeps the shared pair, not the per-branch extras.
function HeadingDescriptionGroup({
	props,
	onUpdate,
	descriptionKey,
	descriptionLabel,
}: {
	props: Record<string, unknown>;
	onUpdate: (key: string, value: unknown) => void;
	descriptionKey: string;
	descriptionLabel: string;
}) {
	return (
		<>
			<TextInput
				label="Heading"
				value={textProp(props.heading) ?? ""}
				onChange={(v: string) => onUpdate("heading", v)}
			/>
			<TextArea
				label={descriptionLabel}
				value={textProp(props[descriptionKey]) ?? ""}
				onChange={(v: string) => onUpdate(descriptionKey, v)}
			/>
		</>
	);
}

function PropertiesForm({
	block,
	onUpdate,
}: {
	block: Block;
	onUpdate: (key: string, value: unknown) => void;
}) {
	const { type, props } = block;

	switch (type) {
		case "hero":
			return (
				<VStack gap={4}>
					<HeadingDescriptionGroup
						props={props}
						onUpdate={onUpdate}
						descriptionKey="subheading"
						descriptionLabel="Subheading"
					/>
					<TextInput
						label="Button Label"
						value={textProp(props.buttonLabel) ?? ""}
						onChange={(v: string) => onUpdate("buttonLabel", v)}
					/>
					<Selector
						label="Alignment"
						value={textProp(props.alignment) ?? "center"}
						onChange={(v: string) => onUpdate("alignment", v)}
						options={[
							{ label: "Left", value: "left" },
							{ label: "Center", value: "center" },
							{ label: "Right", value: "right" },
						]}
					/>
				</VStack>
			);

		case "text":
			return (
				<VStack gap={4}>
					<HeadingDescriptionGroup
						props={props}
						onUpdate={onUpdate}
						descriptionKey="description"
						descriptionLabel="Description"
					/>
					<TextInput
						label="Button Label"
						value={textProp(props.buttonLabel) ?? ""}
						onChange={(v: string) => onUpdate("buttonLabel", v)}
					/>
				</VStack>
			);
		case "features":
		case "cta":
			return (
				<VStack gap={4}>
					<HeadingDescriptionGroup
						props={props}
						onUpdate={onUpdate}
						descriptionKey="description"
						descriptionLabel="Description"
					/>
				</VStack>
			);

		case "button":
			return (
				<VStack gap={4}>
					<TextInput
						label="Label"
						value={textProp(props.label) ?? ""}
						onChange={(v: string) => onUpdate("label", v)}
					/>
					<Selector
						label="Variant"
						value={textProp(props.variant) ?? "primary"}
						onChange={(v: string) => onUpdate("variant", v)}
						options={[
							{ label: "Primary", value: "primary" },
							{ label: "Secondary", value: "secondary" },
							{ label: "Ghost", value: "ghost" },
						]}
					/>
					<Selector
						label="Size"
						value={textProp(props.size) ?? "md"}
						onChange={(v: string) => onUpdate("size", v)}
						options={[
							{ label: "Small", value: "sm" },
							{ label: "Medium", value: "md" },
							{ label: "Large", value: "lg" },
						]}
					/>
				</VStack>
			);

		default:
			return <EmptyState title="No configurable properties" isCompact />;
	}
}

// ---------------------------------------------------------------------------
// Block Preview
// ---------------------------------------------------------------------------

// Probe C (FIXED): these guards narrow the branch-head casts below. A
// wrong-shaped prop throws a visible Error at the boundary instead of
// crashing deeper (Table's data.map) or rendering a silently wrong union
// member (Button variant/size). Valid inputs render identically.
function textProp(value: unknown): string {
	if (value === undefined || value === null || value === "") {
		return "";
	}
	if (typeof value !== "string") {
		throw new Error(`Block prop must be a string, got ${typeof value}`);
	}
	return value;
}

function buttonVariant(value: unknown): "primary" | "secondary" | "ghost" {
	if (value === undefined || value === null || value === "") {
		return "primary";
	}
	if (value === "primary" || value === "secondary" || value === "ghost") {
		return value;
	}
	throw new Error(`Block button variant is unknown: ${String(value)}`);
}

function buttonSize(value: unknown): "sm" | "md" | "lg" {
	if (value === undefined || value === null || value === "") {
		return "md";
	}
	if (value === "sm" || value === "md" || value === "lg") {
		return value;
	}
	throw new Error(`Block button size is unknown: ${String(value)}`);
}

function transactionItems(value: unknown): Transaction[] {
	if (value === undefined || value === null) {
		return [];
	}
	if (!Array.isArray(value)) {
		throw new Error("Block features items must be an array");
	}
	return value as Transaction[];
}

function cardItemsProp(value: unknown): Array<{ title: string; description: string }> {
	if (value === undefined || value === null) {
		return [];
	}
	if (!Array.isArray(value)) {
		throw new Error("Block cards must be an array");
	}
	return value as Array<{ title: string; description: string }>;
}

function BlockPreview({
	block,
	isSelected,
	onSelect,
}: {
	block: Block;
	isSelected: boolean;
	onSelect: () => void;
}) {
	const { type, props } = block;

	// One SelectableCard wrapper for every block; only the inner content
	// switches. Keeps padding/label/selection in one place.
	let content: ReactNode;
	switch (type) {
		case "hero": {
			const heading = textProp(props.heading) || "Hero Heading";
			const subheading = textProp(props.subheading) || "A whisper from the crypt…";
			const buttonLabel = textProp(props.buttonLabel);
			content = (
				<VStack gap={4}>
					<Heading level={3}>{heading}</Heading>
					<Text type="body" color="secondary">
						{subheading}
					</Text>
					{buttonLabel && <Button label={buttonLabel} />}
				</VStack>
			);
			break;
		}

		case "text": {
			const heading = textProp(props.heading);
			const description = textProp(props.description);
			const buttonLabel = textProp(props.buttonLabel);
			const textContent = textProp(props.content) || "Ink your midnight thoughts here…";
			content = heading ? (
				<EmptyState
					title={heading}
					description={description}
					icon={<Icon icon={FileText} color="secondary" />}
					actions={buttonLabel ? <Button label={buttonLabel} variant="secondary" /> : undefined}
				/>
			) : (
				<Text type="body">{textContent}</Text>
			);
			break;
		}
		case "image":
			content = (
				<EmptyState
					title="Image Block"
					description="Drop an image or enter a URL"
					icon={<Icon icon={Image} color="secondary" />}
					isCompact
				/>
			);
			break;

		case "button":
			content = (
				<Center>
					<Button
						label={textProp(props.label) || "Button"}
						variant={buttonVariant(props.variant)}
						size={buttonSize(props.size)}
					/>
				</Center>
			);
			break;

		case "features": {
			const items = transactionItems(props.items);
			const heading = textProp(props.heading) || "Features";
			const description = textProp(props.description);
			content = (
				<VStack gap={4}>
					<HStack gap={3} vAlign="start" hAlign="between">
						<VStack gap={1}>
							<Heading level={3}>{heading}</Heading>
							{description && (
								<Text type="body" color="secondary">
									{description}
								</Text>
							)}
						</VStack>
						<Button label="View All" variant="secondary" />
					</HStack>
					<Table
						data={items}
						columns={TRANSACTION_COLUMNS}
						idKey="id"
						hasHover
						textOverflow="truncate"
					/>
				</VStack>
			);
			break;
		}

		case "cards": {
			const cards = cardItemsProp(props.cards);
			content = (
				<VStack gap={4}>
					<Heading level={3}>Cards</Heading>
					<Divider />
					<List density="balanced" hasDividers={false}>
						{cards.map((card) => (
							<ListItem key={card.title} label={card.title} description={card.description} />
						))}
					</List>
				</VStack>
			);
			break;
		}

		case "cta": {
			const heading = textProp(props.heading) || "Notice";
			const description = textProp(props.description) || "Words from the crypt gather here…";
			content = (
				<HStack gap={4} vAlign="start">
					<Center width={40} height={40} style={iconCircle}>
						<Icon icon={Lock} color="secondary" />
					</Center>
					<VStack gap={1}>
						<Heading level={3}>{heading}</Heading>
						<Text type="body" color="secondary">
							{description}
						</Text>
					</VStack>
				</HStack>
			);
			break;
		}

		default:
			return null;
	}

	return (
		<SelectableCard padding={4} label={block.label} isSelected={isSelected} onChange={onSelect}>
			{content}
		</SelectableCard>
	);
}

// ---------------------------------------------------------------------------
// Editor Page
// ---------------------------------------------------------------------------

export default function PageEditor() {
	const [blocks, setBlocks] = useState<Block[]>(DEFAULT_BLOCKS);
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [sidebarTab, setSidebarTab] = useState<SidebarTab>("blocks");
	const [pageTitle, setPageTitle] = useState("Page Editor");
	const [isEditingTitle, setIsEditingTitle] = useState(false);
	const [viewport, setViewport] = useState<ViewportSize>("desktop");
	// Mobile only: the customizations (tabs + Add Block/Layers) open in a
	// fullscreen dialog over the preview, since there's no room to dock them.
	const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);

	// On phones the editor stacks: the panel sits in the header slot (full width,
	// above the canvas) showing just its toolbar, so the canvas isn't crushed
	// beside a 320px sidebar. On desktop the full panel (tabs + lists) shows.
	const isMobile = useMediaQuery("(max-width: 768px)");

	const selectedBlock = blocks.find((b) => b.id === selectedId) ?? null;

	const updateBlockProp = useCallback((id: string, key: string, value: unknown) => {
		setBlocks((prev) =>
			prev.map((b) => (b.id === id ? { ...b, props: { ...b.props, [key]: value } } : b)),
		);
	}, []);

	const moveBlock = useCallback((id: string, dir: -1 | 1) => {
		setBlocks((prev) => {
			const idx = prev.findIndex((b) => b.id === id);
			if (idx < 0) {
				return prev;
			}
			const target = idx + dir;
			if (target < 0 || target >= prev.length) {
				return prev;
			}
			const next = [...prev];
			[next[idx], next[target]] = [next[target], next[idx]];
			return next;
		});
	}, []);

	const deleteBlock = useCallback(
		(id: string) => {
			setBlocks((prev) => prev.filter((b) => b.id !== id));
			if (selectedId === id) {
				setSelectedId(null);
			}
		},
		[selectedId],
	);

	const addBlock = useCallback((type: BlockType) => {
		const id = crypto.randomUUID();
		const newBlock: Block = {
			id,
			type,
			label: BLOCK_META[type].label,
			props: defaultProps(type),
		};
		setBlocks((prev) => [...prev, newBlock]);
		setSelectedId(id);
		setSidebarTab("properties");
	}, []);

	const selectBlock = useCallback(
		(id: string) => {
			setSelectedId((prev) => (prev === id ? null : id));
			setSidebarTab("properties");
			// On mobile, tapping a block on the canvas opens its properties dialog.
			if (isMobile) {
				setIsCustomizeOpen(true);
			}
		},
		[isMobile],
	);

	// --- sidebar content ---

	const blocksTabContent = (
		<VStack gap={2}>
			<VStack gap={1}>
				<Heading level={3}>Add Block</Heading>
				<List density="balanced" hasDividers={false}>
					{(Object.keys(BLOCK_META) as BlockType[]).map((type) => (
						<ListItem
							key={type}
							label={BLOCK_META[type].label}
							startContent={<Icon icon={BLOCK_META[type].icon} color="secondary" />}
							onClick={() => addBlock(type)}
						/>
					))}
				</List>
			</VStack>

			<VStack gap={1}>
				<Heading level={3}>Layers</Heading>
				<List density="balanced" hasDividers={false}>
					{blocks.map((block) => (
						<ListItem
							key={block.id}
							label={block.label}
							isSelected={block.id === selectedId}
							onClick={() => selectBlock(block.id)}
							startContent={<Icon icon={BLOCK_META[block.type].icon} color="secondary" />}
							endContent={
								<HStack gap={1}>
									<Button
										label="Move up"
										icon={<Icon icon={ChevronUp} size="sm" />}
										variant="ghost"
										size="sm"
										onClick={(e: MouseEvent) => {
											e.stopPropagation();
											moveBlock(block.id, -1);
										}}
										isIconOnly
									/>
									<Button
										label="Move down"
										icon={<Icon icon={ChevronDown} size="sm" />}
										variant="ghost"
										size="sm"
										onClick={(e: MouseEvent) => {
											e.stopPropagation();
											moveBlock(block.id, 1);
										}}
										isIconOnly
									/>
									<Button
										label="Delete"
										icon={<Icon icon={Trash2} size="sm" />}
										variant="ghost"
										size="sm"
										onClick={(e: MouseEvent) => {
											e.stopPropagation();
											deleteBlock(block.id);
										}}
										isIconOnly
									/>
								</HStack>
							}
						/>
					))}
				</List>
			</VStack>
		</VStack>
	);

	const propertiesTabContent = selectedBlock ? (
		<PropertiesForm
			block={selectedBlock}
			onUpdate={(key, value) => updateBlockProp(selectedBlock.id, key, value)}
		/>
	) : (
		<EmptyState
			title="No block selected"
			description="Select a block to edit its properties"
			isCompact
		/>
	);

	// Tabs + the active tab's content. Shown inline in the sidebar on desktop,
	// and inside a fullscreen dialog on mobile.
	const editingContent = (
		<VStack gap={4}>
			<VStack gap={0}>
				<TabList
					layout="fill"
					value={sidebarTab}
					onChange={(v: string) => {
						if (v === "blocks" || v === "properties") {
							setSidebarTab(v);
						} else {
							throw new Error(`Unknown sidebar tab: ${v}`);
						}
					}}
				>
					<Tab value="blocks" label="Blocks" />
					<Tab value="properties" label="Properties" />
				</TabList>
				<Divider />
			</VStack>
			<Section variant="transparent" padding={4}>
				{sidebarTab === "blocks" ? blocksTabContent : propertiesTabContent}
			</Section>
		</VStack>
	);

	const sidebar = (
		<LayoutPanel
			hasDivider={!isMobile}
			padding={0}
			width={isMobile ? "100%" : 320}
			style={panelShrink}
		>
			<VStack gap={4}>
				{/* Panel Header — mobile/desktop branches are exclusive: exactly one h1. */}
				<Section variant="transparent" padding={4}>
					{isMobile ? (
						// Mobile: the title, an Edit button that opens the customizations
						// dialog, and the primary action.
						<HStack gap={3} vAlign="center" hAlign="between">
							<Heading level={1} type="display-2">
								{pageTitle}
							</Heading>
							<HStack gap={2} vAlign="center">
								<Button
									label="Edit"
									icon={<Icon icon={SlidersHorizontal} size="sm" />}
									variant="ghost"
									isIconOnly
									onClick={() => setIsCustomizeOpen(true)}
								/>
								<Button label="Publish" variant="primary" />
							</HStack>
						</HStack>
					) : (
						<VStack gap={4}>
							{isEditingTitle ? (
								<TextInput
									label="Page title"
									isLabelHidden
									value={pageTitle}
									onChange={setPageTitle}
									onKeyDown={(e: KeyboardEvent) => {
										if (e.key === "Enter") {
											setIsEditingTitle(false);
										}
									}}
									hasAutoFocus
									onBlur={() => setIsEditingTitle(false)}
								/>
							) : (
								<Heading level={1} type="display-2">
									{pageTitle}
								</Heading>
							)}

							<Toolbar
								label="Viewport and actions"
								startContent={
									<SegmentedControl
										label="Viewport size"
										value={viewport}
										onChange={(v: string) => {
											if (v === "desktop" || v === "tablet" || v === "phone") {
												setViewport(v);
											} else {
												throw new Error(`Unknown viewport size: ${v}`);
											}
										}}
									>
										<SegmentedControlItem
											value="desktop"
											label="Desktop"
											icon={<Icon icon={Monitor} size="sm" />}
											isLabelHidden
										/>
										<SegmentedControlItem
											value="tablet"
											label="Tablet"
											icon={<Icon icon={Tablet} size="sm" />}
											isLabelHidden
										/>
										<SegmentedControlItem
											value="phone"
											label="Phone"
											icon={<Icon icon={Smartphone} size="sm" />}
											isLabelHidden
										/>
									</SegmentedControl>
								}
								endContent={
									<HStack gap={2}>
										<Button
											label="Preview"
											icon={<Icon icon={Eye} size="sm" />}
											variant="ghost"
											isIconOnly
										/>
										<Button label="Publish" variant="primary" />
									</HStack>
								}
							/>
						</VStack>
					)}
				</Section>

				{!isMobile && editingContent}
			</VStack>
		</LayoutPanel>
	);

	return (
		<>
			<Layout
				style={pageStyle}
				height="fill"
				header={isMobile ? sidebar : undefined}
				start={isMobile ? undefined : sidebar}
				content={
					<LayoutContent padding={8}>
						<VStack gap={4} style={canvasStyle(VIEWPORT_MAX[viewport])}>
							{blocks.length > 0 ? (
								blocks.map((block) => (
									<BlockPreview
										key={block.id}
										block={block}
										isSelected={block.id === selectedId}
										onSelect={() => selectBlock(block.id)}
									/>
								))
							) : (
								<EmptyState
									title="No blocks yet"
									description="Add blocks from the sidebar to start building your page"
									icon={<Icon icon={CirclePlus} color="secondary" />}
								/>
							)}
						</VStack>
					</LayoutContent>
				}
			/>

			{/* Mobile: customizations open in a fullscreen dialog over the preview. */}
			<Dialog
				isOpen={isMobile && isCustomizeOpen}
				onOpenChange={setIsCustomizeOpen}
				variant="fullscreen"
				purpose="info"
				padding={0}
			>
				<Layout
					height="fill"
					header={
						<LayoutHeader hasDivider>
							<HStack gap={3} vAlign="center" hAlign="between">
								<Heading level={3}>Customize</Heading>
								<Button
									label="Close"
									icon={<Icon icon={X} size="sm" />}
									variant="ghost"
									isIconOnly
									onClick={() => setIsCustomizeOpen(false)}
								/>
							</HStack>
						</LayoutHeader>
					}
					content={<LayoutContent padding={0}>{editingContent}</LayoutContent>}
				/>
			</Dialog>
		</>
	);
}
