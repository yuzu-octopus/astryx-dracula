import {
	Badge,
	Banner,
	Button,
	Card,
	Code,
	CommentPin,
	Grid,
	Heading,
	HStack,
	Kbd,
	Link,
	ProgressBar,
	SelectableCard,
	SelectableCardGroup,
	StatusDot,
	Text,
	TransferList,
	TransferListSelector,
	VStack,
} from "@astryxdesign/core";
import { useState } from "react";
import { DataBar } from "../shared/data-bar";

export function Gallery() {
	const [plan, setPlan] = useState<string | null>("pro");
	const [fields, setFields] = useState<string[]>(["name"]);
	const [visibleFields, setVisibleFields] = useState<string[]>(["title"]);
	const transferOptions = [
		{ value: "name", label: "Name" },
		{ value: "email", label: "Email" },
		{ value: "role", label: "Role" },
	];
	const columnOptions = [
		{ value: "title", label: "Title" },
		{ value: "owner", label: "Owner" },
		{ value: "due", label: "Due date" },
	];
	return (
		<VStack gap={6}>
			<VStack gap={1}>
				<Heading level={2}>Component System</Heading>
				<Text type="body" color="secondary">
					Statuses, interactive surfaces, and taxonomy wearing the dark Dracula ramp.
				</Text>
			</VStack>

			{/* System Banners */}
			<VStack gap={3}>
				<Heading level={3}>System Banners</Heading>
				<Grid columns={{ minWidth: 280, max: 2 }} gap={3}>
					<Banner
						status="info"
						title="Deploy preview active"
						description="Preview branch synced with Dracula tokens."
					/>
					<Banner
						status="success"
						title="All contract checks green"
						description="Zero color drift detected across 12 spec tokens."
					/>
					<Banner
						status="warning"
						title="Prebuilt CSS rebuild recommended"
						description="Generated stylesheet is 1 revision behind source."
					/>
					<Banner
						status="error"
						title="Hex drift prevented"
						description="Audit blocked an unregistered color value from entering build."
					/>
				</Grid>
			</VStack>

			{/* Actions and Badges Grid */}
			<Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
				{/* Buttons */}
				<Card padding={4}>
					<VStack gap={4}>
						<VStack gap={0.5}>
							<Heading level={3}>Actions & Buttons</Heading>
							<Text type="supporting" color="secondary">
								Variants, sizes, and states
							</Text>
						</VStack>

						<VStack gap={2}>
							<Text type="label" color="secondary">
								Standard Variants
							</Text>
							<HStack gap={2} wrap="wrap">
								<Button label="Primary" variant="primary" />
								<Button label="Secondary" variant="secondary" />
								<Button label="Ghost" variant="ghost" />
								<Button label="Destructive" variant="destructive" />
							</HStack>
						</VStack>

						<VStack gap={2}>
							<Text type="label" color="secondary">
								States
							</Text>
							<HStack gap={2} wrap="wrap" vAlign="center">
								<Button label="Loading…" isLoading variant="secondary" />
								<Button label="Disabled" isDisabled variant="ghost" />
							</HStack>
						</VStack>
					</VStack>
				</Card>

				{/* Taxonomy and Badges */}
				<Card padding={4}>
					<VStack gap={4}>
						<VStack gap={0.5}>
							<Heading level={3}>Taxonomy & Badges</Heading>
							<Text type="supporting" color="secondary">
								Categorical labels & presence dots
							</Text>
						</VStack>

						<VStack gap={2}>
							<Text type="label" color="secondary">
								Spectral Color Ramps
							</Text>
							<HStack gap={1.5} wrap="wrap">
								<Badge label="purple" variant="purple" />
								<Badge label="pink" variant="pink" />
								<Badge label="cyan" variant="cyan" />
								<Badge label="green" variant="green" />
								<Badge label="yellow" variant="yellow" />
								<Badge label="orange" variant="orange" />
								<Badge label="red" variant="red" />
							</HStack>
						</VStack>

						<VStack gap={2}>
							<Text type="label" color="secondary">
								Semantic Status & Indicators
							</Text>
							<HStack gap={2} wrap="wrap" vAlign="center">
								<HStack gap={1} vAlign="center">
									<StatusDot variant="success" label="Active" isPulsing />
									<Text type="supporting">Production</Text>
								</HStack>
								<HStack gap={1} vAlign="center">
									<StatusDot variant="warning" label="Warning" />
									<Text type="supporting">Staging</Text>
								</HStack>
								<HStack gap={1} vAlign="center">
									<StatusDot variant="error" label="Error" />
									<Text type="supporting">Canary</Text>
								</HStack>
								<HStack gap={1} vAlign="center">
									<StatusDot variant="info" label="Syncing" isPulsing />
									<Text type="supporting">Edge</Text>
								</HStack>
							</HStack>
						</VStack>
					</VStack>
				</Card>
			</Grid>

			{/* Progress & Shortcuts Card */}
			<Card padding={4}>
				<VStack gap={4}>
					<HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
						<VStack gap={0.5}>
							<Heading level={3}>Indicators & Utilities</Heading>
							<Text type="supporting" color="secondary">
								Linear loaders, key bindings, and token lookups
							</Text>
						</VStack>
						<Badge label="JetBrains Mono" variant="neutral" />
					</HStack>

					<Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
						{/* "Build pipeline execution" stays a ProgressBar: a build running
                to completion IS task progress, which is what that component is
                for. "Network bandwidth headroom" is a capacity magnitude, so
                it is a DataBar. Same card, two different questions. */}
						<ProgressBar
							label="Build pipeline execution"
							value={62}
							variant="neutral"
							hasValueLabel
						/>
						<DataBar
							label="Network bandwidth headroom"
							segments={[
								{ id: "used", value: 38, color: "var(--color-data-categorical-green, #50FA7B)" },
							]}
							hasValueLabel
							formatValue={(used) => `${used}% used`}
						/>
					</Grid>

					<Card
						padding={3}
						style={{
							backgroundColor: "var(--color-background)",
							border: "var(--border-width) solid var(--color-separator)",
						}}
					>
						<HStack justify="between" vAlign="center" wrap="wrap" gap={2}>
							<Text>
								Press <Kbd keys="mod+K" /> to command, inspect <Code>tokens.css</Code>, and follow{" "}
								<Link href="https://github.com/yuzu-octopus/astryx-dracula">
									the skill guidelines
								</Link>
								.
							</Text>
							<Badge label="Zero runtime" variant="green" />
						</HStack>
					</Card>
				</VStack>
			</Card>

			{/* Annotation pins and selectable cards */}
			<Grid columns={{ minWidth: 280, max: 2 }} gap={4}>
				<Card padding={4}>
					<VStack gap={4}>
						<VStack gap={0.5}>
							<Heading level={3}>Annotation Pins</Heading>
							<Text type="supporting" color="secondary">
								Comment threads anchored to a place
							</Text>
						</VStack>
						<HStack gap={2} vAlign="center">
							<CommentPin
								label="3 threads, 2 unread"
								participants={[
									{ id: "ada", name: "Ada Lovelace" },
									{ id: "grace", name: "Grace Hopper" },
								]}
								threadCount={3}
								unreadCount={2}
								isHighlighted
							/>
							<CommentPin
								label="1 thread from Ada Lovelace"
								participants={[{ id: "ada", name: "Ada Lovelace" }]}
							/>
						</HStack>
					</VStack>
				</Card>

				<Card padding={4}>
					<VStack gap={4}>
						<VStack gap={0.5}>
							<Heading level={3}>Selectable Cards</Heading>
							<Text type="supporting" color="secondary">
								One choice, radio semantics
							</Text>
						</VStack>
						<SelectableCardGroup label="Plan" value={plan} onChange={setPlan}>
							<SelectableCard value="basic" label="Basic">
								Basic
							</SelectableCard>
							<SelectableCard value="pro" label="Pro">
								Pro
							</SelectableCard>
						</SelectableCardGroup>
					</VStack>
				</Card>
			</Grid>

			{/* Transfer lists */}
			<Card padding={4}>
				<VStack gap={4}>
					<VStack gap={0.5}>
						<Heading level={3}>Transfer List</Heading>
						<Text type="supporting" color="secondary">
							Choose which fields travel with the record
						</Text>
					</VStack>
					<TransferList
						label="Fields"
						options={transferOptions}
						value={fields}
						onChange={setFields}
						hasSearch
						hasClear
						hasSelectAll
					/>
				</VStack>
			</Card>

			<Card padding={4}>
				<VStack gap={4}>
					<VStack gap={0.5}>
						<Heading level={3}>Transfer List Selector</Heading>
						<Text type="supporting" color="secondary">
							The same choice behind a selector popover
						</Text>
					</VStack>
					<TransferListSelector
						label="Visible columns"
						options={columnOptions}
						value={visibleFields}
						onChange={setVisibleFields}
						hasSearch
					/>
				</VStack>
			</Card>
		</VStack>
	);
}
