/* Suites for the locale draft helpers: begin snapshots the committed
   values, edits land only in the draft, commit returns the edited values,
   and discard restores the snapshot — after which the draft is inert.
   Real implementation, no mocks. */
import { describe, expect, test } from "bun:test";
import {
	beginLocaleDraft,
	commitLocaleDraft,
	discardLocaleDraft,
	editLocaleDraft,
} from "./settings-locale-config";

describe("locale draft helpers", () => {
	test("begin snapshots the values and starts active", () => {
		const draft = beginLocaleDraft({ currency: "CAD", timezone: "ET" });
		expect(draft.isActive).toBe(true);
		expect(draft.original).toEqual({ currency: "CAD", timezone: "ET" });
		expect(draft.current).toEqual({ currency: "CAD", timezone: "ET" });
	});

	test("begin copies the input, so later mutation cannot leak in", () => {
		const values = { currency: "CAD", timezone: "ET" };
		const draft = beginLocaleDraft(values);
		values.currency = "EUR";
		expect(draft.original.currency).toBe("CAD");
		expect(draft.current.currency).toBe("CAD");
	});

	test("edit changes only the named field of current, not original", () => {
		const draft = beginLocaleDraft({ currency: "CAD", timezone: "ET" });
		const edited = editLocaleDraft(draft, { currency: "EUR" });
		expect(edited.current).toEqual({ currency: "EUR", timezone: "ET" });
		expect(edited.original).toEqual({ currency: "CAD", timezone: "ET" });
	});

	test("edit does not mutate the draft it was given", () => {
		const draft = beginLocaleDraft({ currency: "CAD", timezone: "ET" });
		editLocaleDraft(draft, { currency: "EUR", timezone: "PT" });
		expect(draft.current).toEqual({ currency: "CAD", timezone: "ET" });
	});

	test("commit returns the edited values", () => {
		const draft = editLocaleDraft(beginLocaleDraft({ currency: "CAD", timezone: "ET" }), {
			currency: "GBP",
			timezone: "PT",
		});
		expect(commitLocaleDraft(draft)).toEqual({ currency: "GBP", timezone: "PT" });
	});

	test("commit with no edits returns the snapshot unchanged", () => {
		const draft = beginLocaleDraft({ currency: "CAD", timezone: "ET" });
		expect(commitLocaleDraft(draft)).toEqual({ currency: "CAD", timezone: "ET" });
	});

	test("discard returns the original values and deactivates the draft", () => {
		const draft = editLocaleDraft(beginLocaleDraft({ currency: "CAD", timezone: "ET" }), {
			currency: "EUR",
			timezone: "PT",
		});
		const discarded = discardLocaleDraft(draft);
		expect(discarded.isActive).toBe(false);
		expect(discarded.current).toEqual({ currency: "CAD", timezone: "ET" });
		expect(discarded.original).toEqual({ currency: "CAD", timezone: "ET" });
	});

	test("commit after discard returns null instead of the discarded edits", () => {
		const draft = editLocaleDraft(beginLocaleDraft({ currency: "CAD", timezone: "ET" }), {
			currency: "EUR",
		});
		expect(commitLocaleDraft(discardLocaleDraft(draft))).toBeNull();
	});

	test("edit after discard is a no-op", () => {
		const draft = discardLocaleDraft(beginLocaleDraft({ currency: "CAD", timezone: "ET" }));
		const edited = editLocaleDraft(draft, { currency: "EUR" });
		expect(edited.isActive).toBe(false);
		expect(edited.current).toEqual({ currency: "CAD", timezone: "ET" });
	});
});
