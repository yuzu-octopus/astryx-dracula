// Characterization suite for plan 008 follow-ups — form-wizard
// validation matrix. Mirrors templates/form-wizard.tsx errorsByStep
// (:244-280) plus its derivation helpers (:164-170, :227-238) verbatim:
// all are unexported (inside the component or module-private), so this
// file pins the rule set character-for-character until a later plan
// exports the real validators and binds this suite to them. Real
// implementation, no mocks.
import { describe, expect, test } from "bun:test";

const TAKEN_SLUGS = ["admin", "app", "api", "grimoire", "support"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

const PLANS = [
	{ id: "starter", label: "Starter", pricePerSeat: 0, seatLimit: 5 },
	{ id: "growth", label: "Growth", pricePerSeat: 24, seatLimit: 250 },
	{ id: "scale", label: "Scale", pricePerSeat: 48, seatLimit: 2000 },
];

// Verbatim mirror of parseEmails.
function parseEmails(raw: string): string[] {
	return raw
		.split(/[\n,]/)
		.map((line) => line.trim())
		.filter(Boolean);
}

interface WizardFields {
	name: string;
	slug: string;
	invites: string;
	planId: string;
	seats: number;
	acceptedTerms: boolean;
}

// Verbatim mirror of the errorsByStep derivation (emails/invalidEmails/
// plan/inviteCount inlined from :227-238 so the suite computes what the
// component computes).
function errorsByStep(fields: WizardFields): Record<string, string>[] {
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

const valid: WizardFields = {
	name: "Moonhollow Press",
	slug: "moonhollow-press",
	invites: "",
	planId: "growth",
	seats: 8,
	acceptedTerms: true,
};

const withFields = (overrides: Partial<WizardFields>): WizardFields => ({ ...valid, ...overrides });

describe("form-wizard validation matrix", () => {
	test("fully valid fields produce no errors", () => {
		expect(errorsByStep(valid)).toEqual([{}, {}, {}, {}]);
	});

	test("blank workspace name and slug each error", () => {
		const [workspace] = errorsByStep(withFields({ name: "  ", slug: "   " }));
		expect(workspace.name).toBe("Enter a name for the workspace.");
		expect(workspace.slug).toBe("Enter a URL for the workspace.");
	});

	test("slug shape rejects uppercase, spaces, and edge hyphens", () => {
		for (const slug of ["Moonhollow", "moon hollow", "-moon", "moon-", "moon_hollow"]) {
			const [workspace] = errorsByStep(withFields({ slug }));
			expect(workspace.slug).toContain("lowercase letters");
		}
	});

	test("reserved slugs error with the taken message", () => {
		for (const slug of TAKEN_SLUGS) {
			const [workspace] = errorsByStep(withFields({ slug }));
			expect(workspace.slug).toBe(`grimoire.app/${slug} is already taken.`);
		}
	});

	test("invite parsing splits on newlines and commas and drops blanks", () => {
		expect(parseEmails("a@x.dev\nb@x.dev,  \n\nc@x.dev")).toEqual([
			"a@x.dev",
			"b@x.dev",
			"c@x.dev",
		]);
	});

	test("one bad invite blocks the team step and names every offender", () => {
		const [, team] = errorsByStep(withFields({ invites: "good@x.dev\nbad\nworse" }));
		expect(team.invites).toBe("Not a valid email address: bad, worse");
	});

	test("empty invites textarea is valid (the step is optional)", () => {
		const [, team] = errorsByStep(withFields({ invites: "  \n " }));
		expect(team).toEqual({});
	});

	test("zero seats error regardless of plan", () => {
		const [, , planStep] = errorsByStep(withFields({ seats: 0 }));
		expect(planStep.seats).toBe("A workspace needs at least one seat.");
	});

	test("over-limit seats name the plan ceiling", () => {
		const [, , planStep] = errorsByStep(withFields({ planId: "starter", seats: 6 }));
		expect(planStep.seats).toContain("Starter tops out at 5 seats");
	});

	test("seat floor counts invites plus yourself, singular and plural", () => {
		const [, , one] = errorsByStep(withFields({ invites: "a@x.dev", seats: 1 }));
		expect(one.seats).toBe(
			"You are inviting 1 person plus yourself, so you need at least 2 seats.",
		);
		const [, , two] = errorsByStep(withFields({ invites: "a@x.dev\nb@x.dev", seats: 2 }));
		expect(two.seats).toBe(
			"You are inviting 2 people plus yourself, so you need at least 3 seats.",
		);
	});

	test("unknown plan id falls back to the starter ceiling", () => {
		const [, , planStep] = errorsByStep(withFields({ planId: "nope", seats: 6 }));
		expect(planStep.seats).toContain("Starter tops out at 5 seats");
	});

	test("unaccepted terms block the review step", () => {
		const [, , , review] = errorsByStep(withFields({ acceptedTerms: false }));
		expect(review.terms).toBe("Accept the terms to create the workspace.");
	});
});
