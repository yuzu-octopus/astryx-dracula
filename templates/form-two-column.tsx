// Copyright (c) Meta Platforms, Inc. and affiliates.
// XLE (canonical structure of the tree below; the CLI had no XLE validator
// after `astryx layout` was removed in 0.7.0, so this is a reading aid and a
// human drift check — update it with the file, never alone):
//   Ctr > S.transparent[mw=1100 w=100% p=10] > V[g=10] > (G[c={min:280,max:2} g=10 a=center] > (V[g=6] > (V[g=3] > Hd"Let's conjure together"[level=1 t=display-1] + Tx"Tell us what you're brewing"[t=body]) + (AR[ratio=4/3] > Scene{SceneCastle})) + (C[p=4] > V[g=4] > Hd"Your details"[level=2] + TI"Full name"[req] + (G[c={min:180} g=3] > TI"Email"[req] + TI"Company name") + (G[c={min:180} g=3] > TI"Job title" + TI"Phone number") + (V[g=2] > Tx"What are you reaching out about?"[t=label] + (H[g=2] > Tk"Reason"*7)) + SE"Budget range" + TA"Project details" + Bn.success"Sent into the night" + (V[a=stretch] > B.primary"Send it into the night"))) + (V[g=6] > D + (G[c={min:200} g=6] > (V[g=1 a=center] > Tx"General"[t=supporting] + Lk"hello@castle.dracula")*3))

import { AspectRatio } from "@astryxdesign/core/AspectRatio";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { Center } from "@astryxdesign/core/Center";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Section } from "@astryxdesign/core/Section";
import { Selector } from "@astryxdesign/core/Selector";
import { Heading, Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Token } from "@astryxdesign/core/Token";
import { galleryImageClip } from "astryx-dracula/shared/gallery-image";
import { SceneCastle } from "astryx-dracula/shared/scene-castle";
import { Check } from "lucide-react";
import { type CSSProperties, useState } from "react";

const INQUIRY_REASONS = [
	"New business",
	"General inquiry",
	"Press & media",
	"Partnerships",
	"Product feedback",
	"Technical support",
	"Other",
];

const BUDGET_OPTIONS = [
	"Under $10k",
	"$10k – $50k",
	"$50k – $100k",
	"$100k – $500k",
	"$500k+",
	"Not sure yet",
];

const CONTACT_COLUMNS = [
	{ label: "General inquiries", email: "hello@castle.dracula" },
	{ label: "New business", email: "newbiz@castle.dracula" },
	{ label: "Press & partnerships", email: "press@castle.dracula" },
];

// Castle illustration lives in shared/scene-castle (`card` variant:
// harvest-yellow moon, fg-stroke bats). Fill + radius-clip live in
// shared/gallery-image (no Image primitive, #2582).
const pageStyle: CSSProperties = {
	minHeight: "100%",
};

/**
 * Form (Two-column) — marketing contact form template.
 *
 * Layout:
 *   Top: two-column — left has headline + description + illustration,
 *        right has the contact form on a card.
 *   Bottom: three-column contact info strip.
 *
 * Responsive contract (both grids reflow on their own; no JS breakpoints):
 *   Form grid (min 280px tracks, capped at 2 columns): two columns from a
 *   680px viewport up, one column below that.
 *   Contact strip (min 200px tracks): three columns from 728px, two columns
 *   from 504px, one column below.
 */
export default function TwoColumnForm() {
	const [fullName, setFullName] = useState("");
	const [email, setEmail] = useState("");
	const [company, setCompany] = useState("");
	const [jobTitle, setJobTitle] = useState("");
	const [phone, setPhone] = useState("");
	const [inquiryReason, setInquiryReason] = useState("");
	const [budget, setBudget] = useState("");
	const [details, setDetails] = useState("");
	const [submitted, setSubmitted] = useState(false);

	const errors = submitted
		? {
				fullName: !fullName.trim() ? "Required" : undefined,
				email: !email.trim() ? "Required" : undefined,
				details: !details.trim() ? "Required" : undefined,
			}
		: {};

	const isValid = fullName.trim() !== "" && email.trim() !== "" && details.trim() !== "";

	const handleSubmit = () => setSubmitted(true);

	return (
		<Center style={pageStyle}>
			<Section maxWidth={1100} width="100%" padding={10} variant="transparent">
				<VStack gap={10}>
					<Grid columns={{ minWidth: 280, max: 2 }} align="center" gap={10}>
						<VStack gap={6}>
							<VStack gap={3}>
								<Heading level={1} type="display-1">
									Let&apos;s conjure together
								</Heading>
								<Text type="body" color="secondary">
									Tell us what you&apos;re brewing and we&apos;ll help you find the best path
									through the night.
								</Text>
							</VStack>
							<AspectRatio ratio={4 / 3} style={galleryImageClip}>
								<SceneCastle variant="card" />
							</AspectRatio>
						</VStack>

						<Card padding={4}>
							<VStack gap={4}>
								<Heading level={2}>Your details</Heading>
								<TextInput
									label="Full name"
									isRequired
									placeholder="Full name"
									autoComplete="name"
									value={fullName}
									onChange={setFullName}
									status={errors.fullName ? { type: "error", message: errors.fullName } : undefined}
								/>
								<Grid columns={{ minWidth: 180 }} gap={3}>
									<TextInput
										label="Email"
										isRequired
										type="email"
										placeholder="Email"
										autoComplete="email"
										value={email}
										onChange={setEmail}
										status={errors.email ? { type: "error", message: errors.email } : undefined}
									/>
									<TextInput
										label="Company name"
										placeholder="Company name"
										autoComplete="organization"
										value={company}
										onChange={setCompany}
									/>
								</Grid>
								<Grid columns={{ minWidth: 180 }} gap={3}>
									<TextInput
										label="Job title"
										placeholder="Job title"
										autoComplete="organization-title"
										value={jobTitle}
										onChange={setJobTitle}
									/>
									<TextInput
										label="Phone number"
										type="tel"
										placeholder="Phone number"
										autoComplete="tel"
										value={phone}
										onChange={setPhone}
									/>
								</Grid>

								<VStack gap={2}>
									<Text type="label" id="inquiry-reasons-label">
										What are you reaching out about?
									</Text>
									<HStack gap={2} wrap="wrap" role="group" aria-labelledby="inquiry-reasons-label">
										{INQUIRY_REASONS.map((reason) => {
											const isSelected = inquiryReason === reason;
											return (
												<Token
													key={reason}
													label={reason}
													color={isSelected ? "yellow" : "default"}
													icon={
														isSelected ? (
															<Icon icon={Check} size="xsm" color="inherit" />
														) : undefined
													}
													description={isSelected ? "Selected" : undefined}
													onClick={() =>
														setInquiryReason((prev) => (prev === reason ? "" : reason))
													}
												/>
											);
										})}
									</HStack>
								</VStack>
								<Selector
									label="Budget range"
									options={BUDGET_OPTIONS}
									value={budget}
									onChange={setBudget}
									placeholder="Select a budget range…"
								/>
								<TextArea
									label="Project details"
									isRequired
									placeholder="Project details"
									value={details}
									onChange={setDetails}
									status={errors.details ? { type: "error", message: errors.details } : undefined}
								/>
								{submitted && isValid && (
									<Banner
										status="success"
										// Core 0.7.0 stopped deriving the live-region role from
										// `status`, so this banner states its own. It mirrors the
										// submit result, and a screen reader must hear it.
										role="status"
										title="Sent into the night"
										description="The coven received your message and will answer after dark."
									/>
								)}
								{/* hAlign="stretch" = full-width button workaround; Button
                    has no full-width prop (#2600). */}
								<VStack hAlign="stretch">
									<Button label="Send it into the night" variant="primary" onClick={handleSubmit} />
								</VStack>
							</VStack>
						</Card>
					</Grid>

					<VStack gap={6}>
						<Divider />
						<Grid columns={{ minWidth: 200 }} gap={6}>
							{CONTACT_COLUMNS.map((col) => (
								<VStack key={col.label} gap={1} hAlign="center">
									<Text type="supporting" color="secondary">
										{col.label}
									</Text>
									<Link href={`mailto:${col.email}`} hasUnderline>
										{col.email}
									</Link>
								</VStack>
							))}
						</Grid>
					</VStack>
				</VStack>
			</Section>
		</Center>
	);
}
