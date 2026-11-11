export function formatMoney(n: number, options?: { decimals?: number }): string {
	const decimals = options?.decimals ?? 2;
	if (!Number.isFinite(n)) return `$${String(n)}`;
	if (decimals === 0) {
		const grouped = Math.round(n)
			.toString()
			.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
		return `$${n < 0 ? "-" : ""}${grouped.replace("-", "")}`;
	}
	return `$${n.toFixed(decimals)}`;
}
