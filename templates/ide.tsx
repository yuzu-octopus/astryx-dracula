// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   L[h=fill] > (LH[divider p=4 narrow] > (H[g=2] > B.secondary"Browse files" + B.secondary"File properties")) + LC[p=0] > (VH"Code editor" + L[h=fill] > (LP[w=256 p=4] > V[g=2] > TI"Search the night" + TrL) + RH + (LC[p=0] > L[h=fill] > (LC[p=0] > V > (SI[fill] > Cd) + RH + (V[h=300] > (TL[size=sm] > Tab"Terminal"! + Tab"Problems" + Tab"Output" + Tab"Debug") + (SI[fill] > Cd))) + (RH + (LP[w=320 p=4] > V[g=3] > (SG > SGI"Properties"! + SGI"History") + (V[g=3] > (V[g=1] > Hd"NightCounter.tsx"[level=3] + Tx"src/components/NightCounter.tsx"[t=supporting]) + ML + (V[g=2] > B.secondary"Format Document" + B.secondary"Go to Definition" + B.secondary"Find References")) + (V[g=1] > UL > LI*3))))) ;; Drawer"File tree"[side=start narrow] > (L[h=fill] > (DrawerHeader"File tree" + LC[p=4] > V[g=2] > TI"Search the night" + TrL)) + Drawer"File properties"[side=end narrow] > (L[h=fill] > (DrawerHeader"File properties" + LC[p=4] > V[g=3] > (SG > SGI"Properties" + SGI"History" + ML + (V[g=2] > B.secondary*3 + UL))))

import { Button } from "@astryxdesign/core/Button";
import { Center } from "@astryxdesign/core/Center";
import { CodeBlock } from "@astryxdesign/core/CodeBlock";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { Icon } from "@astryxdesign/core/Icon";
import {
	Layout,
	LayoutContent,
	LayoutHeader,
	LayoutPanel,
	Stack,
	StackItem,
} from "@astryxdesign/core/Layout";
import { List, ListItem } from "@astryxdesign/core/List";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { ResizeHandle, useResizable } from "@astryxdesign/core/Resizable";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { StatusDot } from "@astryxdesign/core/StatusDot";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import type { TreeListItemData } from "@astryxdesign/core/TreeList";
import { TreeList } from "@astryxdesign/core/TreeList";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { FileText, Folder, Search } from "lucide-react";
import { type CSSProperties, useMemo, useState } from "react";

const styles: Record<string, CSSProperties> = {
	contentFill: {
		height: "100%",
	},
	terminalWrapper: {
		minHeight: 0,
		overflow: "hidden",
		display: "grid",
	},
	tabListPadding: {
		paddingTop: "var(--spacing-2)",
		// The focus ring is a fixed 2px outline (core's defineTheme.ts), and the
		// ring lands INSIDE this box's clip rather than on its edge being cut in
		// half. The 2px of that is a PIXEL relationship, so it is written as
		// pixels: --spacing-1 is rem since core 0.7.0, and at a 20px root it
		// is 5px, which would clip the ring by a pixel. Deliberately NOT
		// applied to `terminalPanel`: that would inset the CodeBlock itself,
		// moving the code rather than giving the ring somewhere to live.
		paddingInline: "calc(var(--spacing-1) + 2px)",
	},
	metadataCompact: {
		gap: "var(--spacing-1) var(--spacing-3)",
	},
	// No `overflow` here, deliberately. The only child is a `CodeBlock` at
	// `height: 100%` whose own root is `overflow: hidden`, so this box could
	// never overflow and the scroller never fired — it only clipped. An
	// `overflow: auto` on a parent whose sole child is a fixed-height
	// `overflow: hidden` box is inert, which is what the deleted line was.
	editorArea: {
		minHeight: 0,
	},
	fileExplorer: {
		minWidth: 0,
	},
	propertiesPanel: {
		height: "100%",
	},
	propertiesContent: {
		flex: 1,
		minHeight: 0,
	},
	propertyActions: {
		marginTop: "auto",
	},
	terminalPanel: {
		flexShrink: 0,
		overflow: "hidden",
	},
};

// Full-bleed CodeBlock inside a panel: the panel owns the chrome, so the
// block drops its own border and radius rather than drawing a box in a box.
const codeBlockFlush: CSSProperties = {
	width: "100%",
	height: "100%",
	borderWidth: 0,
	borderRadius: 0,
};

// Three nested `Layout height="fill"`s resolve against their parent's definite
// height, and a host's <html>/<body> set none — so without this the outermost
// one computes to auto and the document scrolls instead of the editor panes.
// 100dvh is absolute and needs no ancestor; minHeight: '100%' would compute to
// 0 here and look like a fix while doing nothing.
const pageStyle: CSSProperties = { height: "100dvh" };

const EDITOR_CODE = `import {useState, useCallback} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';

const containerStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  padding: 16,
};

export default function NightCounter() {
  const [count, setCount] = useState(0);

  const increment = useCallback(() => {
    setCount(prev => prev + 1);
  }, []);

  const reset = useCallback(() => {
    setCount(0);
  }, []);

  return (
    <Stack direction="vertical" gap={2} style={containerStyle}>
      <Text type="label">Night counter</Text>
      <Text type="display-1" hasTabularNumbers>
        {count}
      </Text>
      <Button label="Increment" onClick={increment} />
      <Button label="Reset" variant="secondary" onClick={reset} />
    </Stack>
  );
}`;

const TERMINAL_OUTPUT = `$ yarn dev
yarn run v1.22.22
$ next dev
   \u25B2 Next.js 15.5.15
   - Local:   http://localhost:3000

 \u2713 Ready in 2.4s
 \u25CB Compiling /night-counter ...
 \u2713 Compiled /night-counter in 1.2s (847 modules)
 GET /night-counter 200 in 1340ms

$ `;

const OUTPUT_LOG = `[@astryxdesign/core] theme tokens resolved in 38ms
[@astryxdesign/core] 12 components hydrated, 0 warnings
[HMR] connected, watching src/components/NightCounter.tsx
[HMR] updated src/tokens.ts in 122ms`;

function buildFileTree(onFileClick: (name: string) => void): TreeListItemData[] {
	const label = (text: string) => <Text maxLines={1}>{text}</Text>;
	const file = (id: string): TreeListItemData => ({
		id,
		label: label(id),
		startContent: <Icon icon={FileText} size="xsm" />,
		onClick: () => onFileClick(id),
	});
	return [
		{
			id: "src",
			label: label("src"),
			startContent: <Icon icon={Folder} size="xsm" />,
			isExpanded: true,
			children: [
				{
					id: "components",
					label: label("components"),
					startContent: <Icon icon={Folder} size="xsm" />,
					isExpanded: true,
					children: [file("NightCounter.tsx"), file("Header.tsx"), file("Layout.tsx")],
				},
				{
					id: "pages",
					label: label("pages"),
					startContent: <Icon icon={Folder} size="xsm" />,
					isExpanded: true,
					children: [file("index.tsx"), file("about.tsx")],
				},
				{
					id: "styles",
					label: label("styles"),
					startContent: <Icon icon={Folder} size="xsm" />,
					isExpanded: true,
					children: [file("tokens.ts"), file("theme.ts")],
				},
			],
		},
		file("package.json"),
		file("tsconfig.json"),
		file("next.config.mjs"),
	];
}

function filterFileTree(items: TreeListItemData[], query: string): TreeListItemData[] {
	const out: TreeListItemData[] = [];
	for (const item of items) {
		const children = item.children ? filterFileTree(item.children, query) : undefined;
		if (item.id.toLowerCase().includes(query) || (children && children.length > 0)) {
			out.push({ ...item, ...(children ? { children, isExpanded: true } : null) });
		}
	}
	return out;
}

const PROPERTIES = [
	{ label: "Type", value: "React Component" },
	{ label: "Language", value: "TypeScript" },
	{ label: "Lines", value: "42" },
	{ label: "Size", value: "1.2 KB" },
	{ label: "Last modified", value: "2 hours ago" },
	{ label: "Imports", value: "4 modules" },
	{ label: "Exports", value: "1 default" },
	{ label: "Hooks", value: "useState, useCallback" },
];

const HISTORY_ITEMS = [
	{ label: "Opened NightCounter.tsx", time: "2 min ago" },
	{ label: "Opened Layout.tsx", time: "6 min ago" },
	{ label: "Viewed tokens.ts", time: "11 min ago" },
];

export default function IdeWorkspace() {
	const [activeFile, setActiveFile] = useState("NightCounter.tsx");
	const [activeTermTab, setActiveTermTab] = useState("terminal");
	const [activePropertiesTab, setActivePropertiesTab] = useState("properties");
	const [query, setQuery] = useState("");
	// Below 768 there is no room for a file tree and a properties rail beside
	// the editor, so each panel becomes a Drawer opened from the header.
	const [isFileTreeOpen, setFileTreeOpen] = useState(false);
	const [isPropertiesOpen, setPropertiesOpen] = useState(false);
	const fileTree = useMemo(
		() =>
			buildFileTree((name) => {
				setActiveFile(name);
				// A drawer covers the editor on a phone, so picking a file closes
				// it; on the desktop column the setter is already false.
				setFileTreeOpen(false);
			}),
		[],
	);
	const visibleTree = useMemo(() => {
		const q = query.trim().toLowerCase();
		return q ? filterFileTree(fileTree, q) : fileTree;
	}, [fileTree, query]);

	const startPanel = useResizable({
		defaultSize: 256,
		minSize: 160,
		maxSize: 400,
		collapsible: true,
		collapsedSize: 50,
	});

	const endPanel = useResizable({
		defaultSize: 320,
		minSize: 180,
		maxSize: 500,
		collapsible: true,
		collapsedSize: 50,
	});

	// Capped so the terminal cannot swallow the canvas: the editor stack above
	// has no minimum of its own, and an unbounded drag leaves nothing to grab.
	const bottomPanel = useResizable({
		defaultSize: 300,
		minSize: 80,
		maxSize: 520,
		// Must match the ResizeHandle's `direction`; the hook defaults to
		// horizontal, and a mismatch makes core warn and picks the wrong
		// percentage basis.
		direction: "vertical",
		collapsible: true,
		collapsedSize: 40,
	});

	const isMobile = useMediaQuery("(max-width: 768px)");

	// One render of each panel's body, shared by the desktop column and the
	// narrow-viewport Drawer so the two cannot drift apart.
	const fileExplorer = (
		<Stack direction="vertical" style={styles.fileExplorer} gap={2}>
			<TextInput
				label="Search files"
				isLabelHidden
				value={query}
				onChange={setQuery}
				placeholder="Search the night"
				size="md"
				startIcon={Search}
				hasClear
			/>
			{visibleTree.length > 0 ? (
				<TreeList items={visibleTree} density="compact" />
			) : (
				<EmptyState
					title="No files match"
					description={`Nothing in the night answers to "${query.trim()}".`}
					isCompact
				/>
			)}
		</Stack>
	);

	const propertiesBody = (
		<Stack direction="vertical" gap={3} style={styles.propertiesPanel}>
			<SegmentedControl
				label="Properties panel sections"
				value={activePropertiesTab}
				onChange={setActivePropertiesTab}
				size="sm"
				layout="fill"
			>
				<SegmentedControlItem label="Properties" value="properties" />
				<SegmentedControlItem label="History" value="history" />
			</SegmentedControl>
			{activePropertiesTab === "properties" ? (
				<Stack direction="vertical" gap={3} style={styles.propertiesContent}>
					<Stack direction="vertical" gap={1}>
						<Heading level={3} maxLines={1}>
							{activeFile}
						</Heading>
						<Text color="secondary" type="supporting" maxLines={1}>
							src/components/{activeFile}
						</Text>
					</Stack>
					<MetadataList style={styles.metadataCompact}>
						{PROPERTIES.map((prop) => (
							<MetadataListItem key={prop.label} label={prop.label}>
								{prop.value}
							</MetadataListItem>
						))}
					</MetadataList>
					<Stack direction="vertical" gap={2} style={styles.propertyActions}>
						<Button label="Format Document" size="sm" variant="secondary" />
						<Button label="Go to Definition" size="sm" variant="secondary" />
						<Button label="Find References" size="sm" variant="secondary" />
					</Stack>
				</Stack>
			) : (
				<Stack direction="vertical" gap={1}>
					<List>
						{HISTORY_ITEMS.map((item) => (
							<ListItem
								key={item.label}
								label={item.label}
								endContent={
									<Text type="supporting" color="secondary" maxLines={1} hasTabularNumbers>
										{item.time}
									</Text>
								}
								startContent={<StatusDot variant="neutral" label="Timeline marker" />}
							/>
						))}
					</List>
				</Stack>
			)}
		</Stack>
	);

	return (
		<Layout
			height="fill"
			style={pageStyle}
			// Below 768 the two side panels have no room beside the editor; these
			// are the only controls that reach them there. Desktop keeps the
			// resize handles and omits the header entirely.
			header={
				isMobile ? (
					<LayoutHeader hasDivider padding={4}>
						<Stack direction="horizontal" gap={2} vAlign="center" wrap="wrap">
							<Button
								label="Browse files"
								variant="secondary"
								aria-haspopup="dialog"
								aria-expanded={isFileTreeOpen}
								onClick={() => setFileTreeOpen(true)}
							/>
							<Button
								label="File properties"
								variant="secondary"
								aria-haspopup="dialog"
								aria-expanded={isPropertiesOpen}
								onClick={() => setPropertiesOpen(true)}
							/>
						</Stack>
					</LayoutHeader>
				) : undefined
			}
			content={
				<LayoutContent padding={0}>
					<VisuallyHidden as="h1">Code editor</VisuallyHidden>
					<Layout
						height="fill"
						start={
							isMobile ? undefined : (
								<>
									{!startPanel.isCollapsed && (
										<LayoutPanel width={startPanel.size} hasDivider={false} padding={4}>
											{fileExplorer}
										</LayoutPanel>
									)}
									<ResizeHandle
										direction="horizontal"
										hasDivider
										isAlwaysVisible={false}
										resizable={startPanel.props}
										label="Resize file explorer"
									/>
								</>
							)
						}
						content={
							<LayoutContent padding={0}>
								<Layout
									height="fill"
									content={
										<LayoutContent padding={0}>
											<Stack direction="vertical" style={styles.contentFill}>
												<StackItem size="fill" style={styles.editorArea}>
													<CodeBlock
														code={EDITOR_CODE}
														language="typescript"
														container="section"
														hasLanguageLabel={false}
														hasLineNumbers
														highlightLines={[21]}
														hasCopyButton={false}
														size="sm"
														style={codeBlockFlush}
													/>
												</StackItem>
												<ResizeHandle
													direction="vertical"
													hasDivider
													isReversed
													isAlwaysVisible={false}
													resizable={bottomPanel.props}
													label="Resize terminal"
												/>
												{!bottomPanel.isCollapsed && (
													<Stack
														direction="vertical"
														height={bottomPanel.size}
														style={styles.terminalPanel}
													>
														<TabList
															value={activeTermTab}
															onChange={(val) => setActiveTermTab(val)}
															size="sm"
															hasDivider={false}
															style={styles.tabListPadding}
														>
															<Tab label="Terminal" value="terminal" />
															<Tab label="Problems" value="problems" />
															<Tab label="Output" value="output" />
															<Tab label="Debug" value="debug" />
														</TabList>
														<StackItem size="fill" style={styles.terminalWrapper}>
															{activeTermTab === "terminal" && (
																<CodeBlock
																	code={TERMINAL_OUTPUT}
																	language="bash"
																	container="section"
																	hasLanguageLabel={false}
																	hasCopyButton={false}
																	size="sm"
																	style={codeBlockFlush}
																/>
															)}
															{activeTermTab === "output" && (
																<CodeBlock
																	code={OUTPUT_LOG}
																	language="bash"
																	container="section"
																	hasLanguageLabel={false}
																	hasCopyButton={false}
																	size="sm"
																	style={codeBlockFlush}
																/>
															)}
															{activeTermTab === "problems" && (
																<Center style={{ height: "100%" }}>
																	<EmptyState
																		title="No problems"
																		description="The night watch reports no errors or warnings."
																		isCompact
																	/>
																</Center>
															)}
															{activeTermTab === "debug" && (
																<Center style={{ height: "100%" }}>
																	<EmptyState
																		title="No debug session"
																		description="Start debugging to inspect the night shift."
																		isCompact
																	/>
																</Center>
															)}
														</StackItem>
													</Stack>
												)}
											</Stack>
										</LayoutContent>
									}
									end={
										isMobile ? undefined : (
											<>
												<ResizeHandle
													direction="horizontal"
													hasDivider
													isReversed
													isAlwaysVisible={false}
													resizable={endPanel.props}
													label="Resize properties panel"
												/>
												{!endPanel.isCollapsed && (
													<LayoutPanel width={endPanel.size} hasDivider={false} padding={4}>
														{propertiesBody}
													</LayoutPanel>
												)}
											</>
										)
									}
								/>
							</LayoutContent>
						}
					/>
					{/* Below 768 the file tree and the properties rail are Drawers
					    opened from the header: as columns they would leave the
					    editor nothing. Both are gated on `isMobile`, so widening
					    the viewport restores the desktop panes without leaving an
					    overlay behind. DrawerHeader draws the close button only
					    when it is given onOpenChange. */}
					<Drawer
						side="start"
						label="File tree"
						isOpen={isMobile && isFileTreeOpen}
						onOpenChange={setFileTreeOpen}
						width={startPanel.size}
					>
						<Layout
							height="fill"
							header={<DrawerHeader title="File tree" onOpenChange={setFileTreeOpen} />}
							content={<LayoutContent padding={4}>{fileExplorer}</LayoutContent>}
						/>
					</Drawer>
					<Drawer
						side="end"
						label="File properties"
						isOpen={isMobile && isPropertiesOpen}
						onOpenChange={setPropertiesOpen}
						width={endPanel.size}
					>
						<Layout
							height="fill"
							header={<DrawerHeader title="File properties" onOpenChange={setPropertiesOpen} />}
							content={<LayoutContent padding={4}>{propertiesBody}</LayoutContent>}
						/>
					</Drawer>
				</LayoutContent>
			}
		/>
	);
}
