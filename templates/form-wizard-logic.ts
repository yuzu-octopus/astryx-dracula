//   pure step progress and validation helpers for form-wizard.tsx — no components render here; the tree lives in form-wizard.tsx.
export const PLANS = [
	{
		id: "starter",
		label: "Starter",
		pricePerSeat: 0,
		seatLimit: 5,
		description: "Up to 5 members, 3 projects, community support.",
	},
	{
		id: "growth",
		label: "Growth",
		pricePerSeat: 24,
		seatLimit: 250,
		description: "Unlimited projects, integrations, and standard support.",
	},
	{
		id: "scale",
		label: "Scale",
		pricePerSeat: 48,
		seatLimit: 2000,
		description: "Advanced controls, a 99.9% SLA, and a dedicated CSM.",
	},
];

// Reserved slugs the backend would reject; checked client-side so the person
// finds out while typing rather than after pressing Create.
export const TAKEN_SLUGS = ["admin", "app", "api", "grimoire", "support"];

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/** Split a textarea of addresses on newlines and commas, dropping blanks. */
export function parseEmails(raw: string): string[] {
	return raw
		.split(/[\n,]/)
		.map((line) => line.trim())
		.filter(Boolean);
}

export interface WizardFields {
	name: string;
	slug: string;
	invites: string;
	planId: string;
	seats: number;
	acceptedTerms: boolean;
}

// One rule set, keyed by step index, so a step's validity is a lookup and the
// first key is the first field on the page.
export function errorsByStep(fields: WizardFields): Record<string, string>[] {
	const emails = parseEmails(fields.invites);
	const invalidEmails = emails.filter((email) => !EMAIL_PATTERN.test(email));
	const plan = PLANS.find((p) => p.id === fields.planId) ?? PLANS[0];
	const inviteCount = emails.length;

	const workspace: Record<string, string> = {};
	if (!fields.name.trim()) {
		workspace.name = "Enter a name for the workspace.";
	}
	if (!fields.slug.trim()) {
		workspace.slug = "Enter a URL for the workspace.";
	} else if (!SLUG_PATTERN.test(fields.slug)) {
		workspace.slug =
			"Use lowercase letters, numbers, and hyphens, starting and ending with a letter or number.";
	} else if (TAKEN_SLUGS.includes(fields.slug)) {
		workspace.slug = `grimoire.app/${fields.slug} is already taken.`;
	}

	const team: Record<string, string> = {};
	if (invalidEmails.length > 0) {
		team.invites = `Not a valid email address: ${invalidEmails.join(", ")}`;
	}

	const planStep: Record<string, string> = {};
	if (fields.seats < 1) {
		planStep.seats = "A workspace needs at least one seat.";
	} else if (fields.seats > plan.seatLimit) {
		planStep.seats = `${plan.label} tops out at ${plan.seatLimit} seats. Choose a larger plan or reduce the seat count.`;
	} else if (fields.seats < inviteCount + 1) {
		planStep.seats = `You are inviting ${inviteCount} ${
			inviteCount === 1 ? "person" : "people"
		} plus yourself, so you need at least ${inviteCount + 1} seats.`;
	}

	const review: Record<string, string> = {};
	if (!fields.acceptedTerms) {
		review.terms = "Accept the terms to create the workspace.";
	}

	return [workspace, team, planStep, review];
}
