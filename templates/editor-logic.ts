//   pure block guard helpers for editor.tsx — no components render here; the tree lives in editor.tsx.
// Copyright (c) Meta Platforms, Inc. and affiliates.
// Pure block-prop boundary guards for the editor template: Probe C
// guards narrow the branch-head casts in BlockPreview. A wrong-shaped
// prop throws a visible Error at the boundary instead of crashing deeper
// (Table's data.map) or rendering a silently wrong union member
// (Button variant/size). Valid inputs render identically.

export type Transaction = {
	id: string;
	name: string;
	category: string;
	date: string;
	amount: string;
	isPositive?: boolean;
};

export function textProp(value: unknown): string {
	if (value === undefined || value === null || value === "") {
		return "";
	}
	if (typeof value !== "string") {
		throw new Error(`Block prop must be a string, got ${typeof value}`);
	}
	return value;
}

export function buttonVariant(value: unknown): "primary" | "secondary" | "ghost" {
	if (value === undefined || value === null || value === "") {
		return "primary";
	}
	if (value === "primary" || value === "secondary" || value === "ghost") {
		return value;
	}
	throw new Error(`Block button variant is unknown: ${String(value)}`);
}

export function buttonSize(value: unknown): "sm" | "md" | "lg" {
	if (value === undefined || value === null || value === "") {
		return "md";
	}
	if (value === "sm" || value === "md" || value === "lg") {
		return value;
	}
	throw new Error(`Block button size is unknown: ${String(value)}`);
}

export function transactionItems(value: unknown): Transaction[] {
	if (value === undefined || value === null) {
		return [];
	}
	if (!Array.isArray(value)) {
		throw new Error("Block features items must be an array");
	}
	return value as Transaction[];
}

export function cardItemsProp(value: unknown): Array<{ title: string; description: string }> {
	if (value === undefined || value === null) {
		return [];
	}
	if (!Array.isArray(value)) {
		throw new Error("Block cards must be an array");
	}
	return value as Array<{ title: string; description: string }>;
}
