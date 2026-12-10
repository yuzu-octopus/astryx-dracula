// Non-integer decimals (fractions, NaN) misrender or throw through
// toFixed, and an integer outside its accepted range throws RangeError,
// so the option is normalized first: non-integer falls back to 2, integer
// clamps to the 0-to-100 range. The minus sign comes from the rounded
// value, so a magnitude that rounds to zero never renders $-0.
export function formatMoney(n: number, options?: { decimals?: number }): string {
	const requested = options?.decimals ?? 2;
	const decimals = Number.isInteger(requested) ? Math.min(100, Math.max(0, requested)) : 2;
	if (!Number.isFinite(n)) return `$${String(n)}`;
	if (decimals === 0) {
		const rounded = Math.round(n);
		const grouped = Math.abs(rounded)
			.toString()
			.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
		return `$${rounded < 0 ? "-" : ""}${grouped}`;
	}
	const fixed = n.toFixed(decimals);
	const negative = Number(fixed) < 0;
	return `$${negative ? "-" : ""}${fixed.replace("-", "")}`;
}
