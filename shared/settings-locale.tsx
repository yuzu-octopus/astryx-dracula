// Locale STATE + SECTION shared by the settings sidebar and dialog templates.
//
// WHY a separate file: both templates render the same currency/timezone rows
// with the same defaults and lookups, and shared/settings-rows.tsx is already
// at its size limit (see the note above InfoTile in
// templates/settings-dialog.tsx), so the machine lives here, not there. Data
// stays in shared/settings-data.ts — only state + presentation move, never
// the option lists.

import { Selector } from "@astryxdesign/core/Selector";
import { CURRENCIES, TIMEZONES } from "astryx-dracula/shared/settings-data";
import {
	beginLocaleDraft,
	commitLocaleDraft,
	discardLocaleDraft,
	editLocaleDraft,
	type LocaleDraft,
	type LocaleValues,
} from "astryx-dracula/shared/settings-locale-config";
import { ExpandableRow } from "astryx-dracula/shared/settings-rows";
import { type CSSProperties, useState } from "react";

// The three locale atoms both templates pinned independently (en-CA/CAD/ET).
// One hook so a default or fallback change lands once, not twice.
export interface LocaleSettings {
	language: string;
	setLanguage: (value: string) => void;
	currency: string;
	setCurrency: (value: string) => void;
	timezone: string;
	setTimezone: (value: string) => void;
}

export function useLocaleSettings(): LocaleSettings {
	const [language, setLanguage] = useState("en-CA");
	const [currency, setCurrency] = useState("CAD");
	const [timezone, setTimezone] = useState("ET");
	return { language, setLanguage, currency, setCurrency, timezone, setTimezone };
}

// Currency + timezone rows. The templates differ only in expand/collapse
// wiring (inline setExpandedRow vs handleEdit/handleCancel/handleSave) and row
// padding (the sidebar pads its rows, the dialog does not), so both arrive as
// props. Rows default to dividerless — plan 012 decided `false` — so these
// call sites omit the prop; pass `hasDivider` only at a real group boundary.
export function LocaleSection({
	locale,
	expandedRow,
	onEdit,
	onCancel,
	onSave,
	style,
}: {
	locale: LocaleSettings;
	expandedRow: string | null;
	onEdit: (row: string) => void;
	onCancel: () => void;
	onSave: () => void;
	style?: CSSProperties;
}) {
	const { currency, setCurrency, timezone, setTimezone } = locale;
	const [draft, setDraft] = useState<LocaleDraft | null>(null);
	const editDraft = (patch: Partial<LocaleValues>) => {
		setDraft((prev) => {
			const base = prev?.isActive ? prev : beginLocaleDraft({ currency, timezone });
			return editLocaleDraft(base, patch);
		});
	};
	const handleEdit = (row: string) => {
		setDraft(beginLocaleDraft({ currency, timezone }));
		onEdit(row);
	};
	const handleSave = () => {
		const committed = draft ? commitLocaleDraft(draft) : null;
		if (committed) {
			setCurrency(committed.currency);
			setTimezone(committed.timezone);
		}
		setDraft(null);
		onSave();
	};
	const handleCancel = () => {
		setDraft((prev) => (prev ? discardLocaleDraft(prev) : prev));
		onCancel();
	};
	return (
		<>
			<ExpandableRow
				label="Preferred currency"
				value={CURRENCIES.find((c) => c.value === currency)?.label ?? currency}
				isExpanded={expandedRow === "currency"}
				onEdit={() => handleEdit("currency")}
				onCancel={handleCancel}
				onSave={handleSave}
				style={style}
			>
				<Selector
					label="Currency"
					isLabelHidden
					size="lg"
					value={draft?.current.currency ?? currency}
					onChange={(value) => editDraft({ currency: value })}
					options={CURRENCIES}
				/>
			</ExpandableRow>
			<ExpandableRow
				label="Time zone"
				value={TIMEZONES.find((t) => t.value === timezone)?.label ?? timezone}
				isExpanded={expandedRow === "timezone"}
				onEdit={() => handleEdit("timezone")}
				onCancel={handleCancel}
				onSave={handleSave}
				style={style}
			>
				<Selector
					label="Time zone"
					isLabelHidden
					size="lg"
					value={draft?.current.timezone ?? timezone}
					onChange={(value) => editDraft({ timezone: value })}
					options={TIMEZONES}
				/>
			</ExpandableRow>
		</>
	);
}
