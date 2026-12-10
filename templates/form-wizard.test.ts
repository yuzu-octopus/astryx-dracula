// Characterization suite for plan 008 follow-ups — form-wizard
// validation matrix, bound to the pure helpers in
// templates/form-wizard-logic.ts (errorsByStep, parseEmails), which the
// component imports. Real implementation, no mocks.
import { describe, expect, test } from "bun:test";
import { errorsByStep, parseEmails, TAKEN_SLUGS, type WizardFields } from "./form-wizard-logic";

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
