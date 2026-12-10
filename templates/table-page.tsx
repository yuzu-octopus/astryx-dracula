// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   L[h=fill] > (LH[divider p=6] > H[g=2 a=center] > (SI[fill] > Hd"Familiars"[level=1 t=display-2]) + IB"Filter"[variant=ghost] + IB"Download"[variant=ghost] + B.primary"Add") + (LC[p=3] > V[g=4] > (H[g=2] > SI[fill] > PS"Search familiars…" + SE{TransferListSelector}"Columns"[commit=staged]) + (T[hover density=balanced dv=rows] > (TR > THC"Name" + THC"Biography" + THC"Age") + (TR > TC*3)*38))

/**
 * Familiars — the full roster of the crypt's companions, with a PowerSearch field filter bar above one dense table. (Frame/responsive/container: see XLE header above.)
 */

import { Avatar } from "@astryxdesign/core/Avatar";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import {
	HStack,
	Layout,
	LayoutContent,
	LayoutHeader,
	StackItem,
	VStack,
} from "@astryxdesign/core/Layout";
import type { PowerSearchFilter } from "@astryxdesign/core/PowerSearch";
import { PowerSearch, usePowerSearchConfig } from "@astryxdesign/core/PowerSearch";
import type { TableColumn } from "@astryxdesign/core/Table";
import { pixel, proportional, Table } from "@astryxdesign/core/Table";
import { Heading, Text } from "@astryxdesign/core/Text";
import type { TransferListOption } from "@astryxdesign/core/TransferList";
import { TransferListSelector } from "@astryxdesign/core/TransferList";
import { Download, Filter, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { useMemo, useState } from "react";

interface FamiliarRow extends Record<string, unknown> {
	id: string;
	name: string;
	kind: string;
	biography: string;
	age: number;
}

const allFamiliars: FamiliarRow[] = [
	{
		id: "1",
		name: "Vlad",
		kind: "Vampire Bat",
		biography:
			'I love brooding in the belfry and hate garlic bread, and you might wonder how well those things mix. The answer is "not that well."',
		age: 17,
	},
	{
		id: "2",
		name: "Alucard",
		kind: "Black Cat",
		biography: "This is a black cat summoned by crossing the lobby at midnight",
		age: 2,
	},
	{
		id: "3",
		name: "Archer",
		kind: "Hellhound",
		biography: "I'm an 8 year old direwolf and I haunt the moors with my mom and dad.",
		age: 9,
	},
	{
		id: "4",
		name: "Archie",
		kind: "Raven",
		biography: "Carrion crow at heart, raven by trade.",
		age: 5,
	},
	{
		id: "5",
		name: "Argos",
		kind: "Bloodhound",
		biography: "Faithful hellhound who never gives up the scent.",
		age: 23,
	},
	{
		id: "6",
		name: "Banjo",
		kind: "Imp",
		biography:
			"Banjo was rescued from a cursed carnival in Concord, CA. He's a mischievous imp that loves to juggle skulls on the beach.",
		age: 9,
	},
	{
		id: "7",
		name: "Barley",
		kind: "Wisp",
		biography: "Teacup-sized wisp with a full-sized haunting.",
		age: 4,
	},
	{
		id: "8",
		name: "Beast",
		kind: "Iron Boar",
		biography: "Summers in Transylvania, winters in the crypt.",
		age: 14,
	},
	{
		id: "9",
		name: "Belki",
		kind: "Mist Ferret",
		biography: "Belki is actually three bats in an overcoat.",
		age: 6,
	},
	{
		id: "10",
		name: "Bella",
		kind: "Obsidian Panther",
		biography: "Shadow panther by day, lap cat by night.",
		age: 10,
	},
	{
		id: "11",
		name: "Brienne",
		kind: "Thorn Hedgehog",
		biography: "Brienne of Bark, the cream mini hedgehog.",
		age: 7,
	},
	{
		id: "12",
		name: "Bruno",
		kind: "Gargoyle",
		biography:
			"Bruno is a gargoyle. He's a stony fellow. I never needed more than a day to teach him to scowl.",
		age: 5,
	},
	{
		id: "13",
		name: "Cabo",
		kind: "Swamp Rat",
		biography: "Cabo is a mix of swamp rat, imp, and unknown. Fat and grumpy but lovable.",
		age: 9,
	},
	{
		id: "14",
		name: "Chai",
		kind: "Moon Moth",
		biography: "Moonlight and graveyards are the only two things that matter.",
		age: 1,
	},
	{
		id: "15",
		name: "Charlie",
		kind: "Direwolf",
		biography: "The goodest boy in the whole haunted wood.",
		age: 3,
	},
	{
		id: "16",
		name: "Coco",
		kind: "Coffin Beetle",
		biography: "Loves coffins and crumbs more than anything.",
		age: 6,
	},
	{
		id: "17",
		name: "Daisy",
		kind: "Bloodhound",
		biography: "Will follow any blood trail anywhere, anytime.",
		age: 8,
	},
	{
		id: "18",
		name: "Duke",
		kind: "Hellhound",
		biography: "Guard hound by day, couch potato by night.",
		age: 11,
	},
	{
		id: "19",
		name: "Ella",
		kind: "Nightmare Mare",
		biography: "Short legs, big nightmares, endless midnight gallops.",
		age: 4,
	},
	{
		id: "20",
		name: "Finn",
		kind: "Frost Lynx",
		biography: "Loves snowstorms and howling at the blood moon.",
		age: 7,
	},
	{
		id: "21",
		name: "Ginger",
		kind: "Ember Salamander",
		biography: "Red and rambunctious with boundless hellfire.",
		age: 5,
	},
	{
		id: "22",
		name: "Hank",
		kind: "Grave Toad",
		biography: "Warts for days and a croak that never quits.",
		age: 9,
	},
	{
		id: "23",
		name: "Izzy",
		kind: "Shadow Fox",
		biography: "Smarter than most necromancers I know.",
		age: 3,
	},
	{
		id: "24",
		name: "Jax",
		kind: "Iron Boar",
		biography: "Gentle giant who loves kids and belly scratches.",
		age: 6,
	},
	{
		id: "25",
		name: "Koda",
		kind: "Obsidian Panther",
		biography: "Loyal, fluffy, and fiercely protective of the crypt.",
		age: 8,
	},
	{
		id: "26",
		name: "Luna",
		kind: "Night Owl",
		biography: "A cloud on silent wings with a permanent stare.",
		age: 2,
	},
	{
		id: "27",
		name: "Max",
		kind: "Gargoyle",
		biography: "Looks tough, but melts for ear scratches.",
		age: 10,
	},
	{
		id: "28",
		name: "Nala",
		kind: "Sable Marten",
		biography: "Hypoallergenic and proud of it.",
		age: 4,
	},
	{
		id: "29",
		name: "Oscar",
		kind: "Cave Eel",
		biography: "Long boy of the underground rivers with big dreams.",
		age: 12,
	},
	{
		id: "30",
		name: "Penny",
		kind: "Moon Moth",
		biography: "Lap moth extraordinaire and candle connoisseur.",
		age: 7,
	},
	{
		id: "31",
		name: "Rex",
		kind: "Hellhound",
		biography: "Fast, fearless, and first to the blood bowl.",
		age: 5,
	},
	{
		id: "32",
		name: "Sadie",
		kind: "Direwolf",
		biography: "Herds everything, including the ghosts.",
		age: 3,
	},
	{
		id: "33",
		name: "Tucker",
		kind: "Bloodhound",
		biography: "Tennis ball enthusiast and professional fetcher of bones.",
		age: 6,
	},
	{
		id: "34",
		name: "Willow",
		kind: "Nightmare Mare",
		biography: "Retired racer, full-time lounger in the mist.",
		age: 8,
	},
	{
		id: "35",
		name: "Zeus",
		kind: "Gargoyle",
		biography: "Thinks he is a lap gargoyle despite weighing 150 lbs.",
		age: 4,
	},
	{
		id: "36",
		name: "Rosie",
		kind: "Imp",
		biography: "Tiny but mighty with a cackle bigger than her bite.",
		age: 2,
	},
	{
		id: "37",
		name: "Scout",
		kind: "Raven",
		biography: "Adventure buddy who never says no to a midnight flight.",
		age: 5,
	},
	{
		id: "38",
		name: "Teddy",
		kind: "Albino Crocodile",
		biography: "Gentle giant of the castle moat.",
		age: 7,
	},
];

const kindValues = Array.from(new Set(allFamiliars.map((f) => f.kind)), (kind) => ({
	value: kind,
	label: kind,
}));

const fieldDefs = [
	{ key: "name", type: "string", label: "Name" },
	{ key: "kind", type: "enum", label: "Kind", enumValues: kindValues },
	{ key: "biography", type: "string", label: "Biography" },
] as const;

const columns: TableColumn<FamiliarRow>[] = [
	{
		key: "name",
		header: "Name",
		width: proportional(2),
		renderCell: (item: FamiliarRow) => (
			<HStack gap={3} vAlign="center">
				<Avatar name={item.name} size="md" />
				<StackItem size="fill">
					<VStack gap={0}>
						<Text type="body" maxLines={1}>
							{item.name}
						</Text>
						<Text type="supporting" color="secondary" maxLines={1}>
							{item.kind}
						</Text>
					</VStack>
				</StackItem>
			</HStack>
		),
	},
	{
		key: "biography",
		header: "Biography",
		width: proportional(5),
		renderCell: (item: FamiliarRow) => <Text type="body">{item.biography}</Text>,
	},
	{
		key: "age",
		header: "Age",
		width: pixel(80),
		renderCell: (item: FamiliarRow) => (
			<Text type="body" hasTabularNumbers>
				{item.age}
			</Text>
		),
	},
];

const columnOptions: TransferListOption[] = columns.map((column, index) => ({
	value: column.key,
	label: typeof column.header === "string" ? column.header : column.key,
	// Pin the first column so the table can never end up with zero columns.
	...(index === 0
		? { isTransferDisabled: true, disabledMessage: "The Name column is always visible" }
		: {}),
}));

// A definite ancestor for `Layout height="fill"`. 100dvh, not minHeight: '100%':
// a percentage min-height against an indefinite containing block computes to 0
// (CSS 2.1 10.5), so the document would keep the scroll instead of the content
// pane. Same shape as dashboard.tsx and table-page-heatmap-status.tsx.
const pageStyle: CSSProperties = { height: "100dvh" };

export default function TablePage() {
	const [filters, setFilters] = useState<PowerSearchFilter[]>([]);
	const { config, applyFilters } = usePowerSearchConfig(fieldDefs, "Familiars");
	const [visibleColumnKeys, setVisibleColumnKeys] = useState<string[]>(() =>
		columns.map((column) => column.key),
	);

	const filtered = useMemo(() => {
		return applyFilters(filters, allFamiliars);
	}, [filters, applyFilters]);

	const visibleColumns = useMemo(
		() => columns.filter((column) => visibleColumnKeys.includes(column.key)),
		[visibleColumnKeys],
	);

	return (
		<Layout
			style={pageStyle}
			height="fill"
			header={
				<LayoutHeader hasDivider padding={6}>
					<HStack gap={2} vAlign="center">
						<StackItem size="fill">
							{/* maxLines={1} for symmetry with the other order-desk headers.
                  "Familiars" measures 189px at 35px and fits on one line today,
                  so this is a floor against a longer title rather than a fix
                  for a visible break — but the row has 129.2px of controls and
                  24px of gaps against a 342px content box, so it has ~0px of
                  slack. Tooltip keeps the full value reachable (SC 1.4.10). */}
							<Heading level={1} type="display-2" maxLines={1}>
								Familiars
							</Heading>
						</StackItem>
						<IconButton
							label="Filter"
							icon={<Icon icon={Filter} size="sm" />}
							variant="ghost"
							tooltip="Filter"
						/>
						<IconButton
							label="Download"
							icon={<Icon icon={Download} size="sm" />}
							variant="ghost"
							tooltip="Export"
						/>
						<Button label="Add" variant="primary" icon={<Icon icon={Plus} size="sm" />} />
					</HStack>
				</LayoutHeader>
			}
			content={
				<LayoutContent padding={3}>
					<VStack gap={4}>
						<HStack gap={2} vAlign="center">
							<StackItem size="fill">
								<PowerSearch
									config={config}
									filters={filters}
									onChange={(newFilters) => {
										setFilters([...newFilters]);
									}}
									placeholder="Search familiars…"
									resultCount={filtered.length}
								/>
							</StackItem>
							<TransferListSelector
								label="Visible columns"
								isLabelHidden
								triggerLabel="Columns"
								options={columnOptions}
								value={visibleColumnKeys}
								onChange={setVisibleColumnKeys}
								commitBehavior="staged"
								width="min(38rem, calc(100vw - 2 * var(--space-3) - 2 * var(--space-viewport)))"
								selectedLabel="Visible columns"
								availableLabel="Hidden columns"
								hasSelectAll
							/>
						</HStack>
						<Table<FamiliarRow>
							data={filtered}
							columns={visibleColumns}
							idKey="id"
							density="balanced"
							dividers="rows"
							hasHover
						/>
					</VStack>
				</LayoutContent>
			}
		/>
	);
}
