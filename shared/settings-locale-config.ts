/* Pure draft helpers for the locale rows in settings-locale.tsx.
   A draft snapshots the committed currency/timezone when editing begins,
   collects edits in `current`, and is either committed (its current values
   become the new committed values) or discarded (current resets to the
   snapshot). All helpers are pure: they never mutate their input draft,
   and a discarded draft is inactive — committing or editing it is a no-op
   (commit returns null) rather than a late write of stale values. */

export interface LocaleValues {
	currency: string;
	timezone: string;
}

export interface LocaleDraft {
	original: LocaleValues;
	current: LocaleValues;
	isActive: boolean;
}

export function beginLocaleDraft(values: LocaleValues): LocaleDraft {
	return {
		original: { ...values },
		current: { ...values },
		isActive: true,
	};
}

export function editLocaleDraft(draft: LocaleDraft, patch: Partial<LocaleValues>): LocaleDraft {
	if (!draft.isActive) return draft;
	return { ...draft, current: { ...draft.current, ...patch } };
}

export function commitLocaleDraft(draft: LocaleDraft): LocaleValues | null {
	if (!draft.isActive) return null;
	return { ...draft.current };
}

export function discardLocaleDraft(draft: LocaleDraft): LocaleDraft {
	return { original: { ...draft.original }, current: { ...draft.original }, isActive: false };
}
