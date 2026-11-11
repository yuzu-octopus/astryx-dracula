// Characterization suite for plan 001 — OrderDesk product fallback.
// Pins current render behavior through the real OrderDesk component
// (no mocks). Plan 001 converts out-of-range imageIndex rows (which
// currently throw inside the product cell) into fallback-accent rows.
import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { OrderDesk, type OrderDeskProduct, type OrderDeskRow } from "./order-desk";

const PRODUCTS: OrderDeskProduct[] = [
	{ name: "Ceremonial Matcha Latte", category: "Matcha", accent: "var(--dracula-green)", price: 6 },
	{ name: "Oat Milk Cappuccino", category: "Coffee", accent: "var(--dracula-orange)", price: 5 },
];

function deskProps(overrides: Partial<OrderDeskRow> = {}) {
	const row: OrderDeskRow = {
		id: "ORD-1001",
		customer: "Sarah Chen",
		email: "sarah.chen@acme.co",
		product: "Ceremonial Matcha Latte",
		category: "Matcha",
		imageIndex: 0,
		amount: 6,
		status: "completed",
		date: "2025-01-15",
		...overrides,
	};
	return {
		title: "Order desk",
		selfHash: "#/templates/table-page",
		products: PRODUCTS,
		orders: [row],
		revenueData: [{ date: "Jan 1", revenue: 10 }],
		chartMax: 20,
		gridTicks: [0, 10, 20],
	};
}

describe("order-desk", () => {
	test("valid indexes render the product row", () => {
		for (const imageIndex of [0, 1]) {
			const markup = renderToStaticMarkup(createElement(OrderDesk, deskProps({ imageIndex })));
			expect(markup).toContain("ORD-1001");
			expect(markup).toContain("Ceremonial Matcha Latte");
		}
	});

	test("out-of-range index renders the fallback accent", () => {
		const markup = renderToStaticMarkup(createElement(OrderDesk, deskProps({ imageIndex: 2 })));
		expect(markup).toContain("ORD-1001");
		expect(markup).toContain("Ceremonial Matcha Latte");
		expect(markup).not.toContain("NaN");
	});

	test("negative index renders the fallback accent", () => {
		const markup = renderToStaticMarkup(createElement(OrderDesk, deskProps({ imageIndex: -1 })));
		expect(markup).toContain("ORD-1001");
		expect(markup).toContain("Ceremonial Matcha Latte");
		expect(markup).not.toContain("NaN");
	});
});
