// Shared daily-revenue line chart plus the rounded product swatch. Absorbs the
// table-page-chart / shoe-store clones (only CHART_MAX and ticks differ) and
// the theme-showcase ThumbSwatch as a sized variant. Chart panel Card keeps
// the one shared chart-panel style until the theme pins a Card variant
// (wave 2): import CHART_PANEL_STYLE rather than restating it.

import { Card } from "@astryxdesign/core/Card";
import { Icon } from "@astryxdesign/core/Icon";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Text } from "@astryxdesign/core/Text";
import {
	clamp,
	formatAxisTick,
	pointX,
	valueToY,
	xTickIndices,
} from "astryx-dracula/shared/chart-geometry";
import { CHART_HUES } from "astryx-dracula/shared/chart-hues";
import { CHART_LABEL_SIZE, ChartLabel } from "astryx-dracula/shared/chart-labels";
import { CHART_PANEL_STYLE } from "astryx-dracula/shared/chart-panel-style";
import type { SceneHue } from "astryx-dracula/shared/scene-hues";
import { Square } from "lucide-react";
import type { CSSProperties } from "react";

// ============= SHARED CHART-PANEL CARD STYLE =============

// ============= PRODUCT SWATCH =============

const swatchStyle: CSSProperties = { flexShrink: 0 };

// Rounded product swatch: Dracula surface with a per-product accent glyph (one 36px size).
// `accent` is an art treatment, so it takes the same `SceneHue` union as
// `SceneTile.hue` — one art-treatment vocabulary, two consumers. A free-form
// `string` here is what let `--dracula-purple` reach a product swatch.
export function ProductSwatch({ accent, label }: { accent: SceneHue; label: string }) {
	return (
		<svg
			viewBox="0 0 36 36"
			width={36}
			height={36}
			style={swatchStyle}
			role="img"
			aria-label={`${label} swatch`}
		>
			{/* A surface, not a data mark: the plate behind a product swatch wears the
          card tier. --color-background-card is byte-identical to the old
          --dracula-bg-light (#343746). */}
			<rect width={36} height={36} rx={5} fill="var(--color-background-card)" />
			<rect
				x={1}
				y={1}
				width={34}
				height={34}
				rx={4}
				fill="none"
				stroke="var(--color-widget-content-border)"
			/>
			<circle cx={18} cy={18} r={7} fill="none" stroke={accent} strokeWidth={3} />
		</svg>
	);
}

// ============= REVENUE CHART =============

// Role token, not a --dracula-* primitive. Byte-identical (--color-data-
// categorical-cyan IS #8BE9FD) and routed through chart-hues.ts so the line
// colour is the sanctioned vocabulary rather than a literal decided here.
const REVENUE_LINE = CHART_HUES.cyan;
const CHART_W = 540;
const CHART_H = 200;
const CHART_PAD_LEFT = 44;
const CHART_PAD_RIGHT = 12;
const CHART_PAD_TOP = 12;
const CHART_BASELINE = 164;
const CHART_PLOT_W = CHART_W - CHART_PAD_LEFT - CHART_PAD_RIGHT;

// X-axis label budget, counted in ticks rather than baked into a stride: five
// intervals is the most the 484-unit plot carries with a tick-width of air
// still between neighbours — a sixth drops the tightest pair to ~20px on a
// 390px viewport, and the final pair needs room on top of that. Six ticks is
// the ceiling, and the stride comes from the point count.
const CHART_MAX_X_TICKS = 6;
// A tick is as wide as its own text — the mono face advances 0.6em a glyph, so
// `Jan 1` and `Jan 13` are different widths, and the last pair is decided by
// that difference. Measured, not assumed.
const CHART_TICK_ADVANCE = 0.6 * CHART_LABEL_SIZE;
// The final tick is end-anchored here instead of centred on its own point,
// which is what buys it room inside the right pad. The price is the
// `CHART_TICK_PIN` it hangs back plus half a tick box of approach from the
// left, and that is the air the grid below has to leave it.
const CHART_LAST_TICK_X = CHART_W - CHART_PAD_RIGHT - 2;
const CHART_TICK_PIN = CHART_PAD_LEFT + CHART_PLOT_W - CHART_LAST_TICK_X;

interface RevenuePoint {
	date: string;
	revenue: number;
}

export function RevenueChart({
	data,
	chartMax,
	gridTicks,
	ariaLabel = "Daily revenue, January 1 to 15",
	caption = "Daily revenue · Jan 1–15",
}: {
	data: RevenuePoint[];
	chartMax: number;
	gridTicks: number[];
	ariaLabel?: string;
	caption?: string;
}) {
	if (data.length === 0 || !Number.isFinite(chartMax) || chartMax <= 0) {
		return (
			<VStack gap={3}>
				<Card padding={4} style={CHART_PANEL_STYLE}>
					<Text type="supporting" color="secondary">
						No data
					</Text>
				</Card>
				<Text type="supporting" color="secondary">
					{caption}
				</Text>
				<HStack gap={2} vAlign="center">
					<Icon icon={Square} size="xsm" style={{ color: REVENUE_LINE }} />
					<Text type="supporting" color="secondary">
						Revenue
					</Text>
				</HStack>
			</VStack>
		);
	}
	const plotH = CHART_BASELINE - CHART_PAD_TOP;
	const single = data.length === 1;
	const points = data.map((d, i) => ({
		date: d.date,
		x: pointX(i, data.length, CHART_PAD_LEFT, CHART_PLOT_W),
		// Non-finite revenue sits on the baseline; every point clamps into
		// the plot so an out-of-domain value cannot draw outside the axes.
		y: clamp(
			valueToY(Number.isFinite(d.revenue) ? d.revenue : 0, 0, chartMax, CHART_BASELINE, plotH),
			CHART_PAD_TOP,
			CHART_BASELINE,
		),
	}));
	const dateTicks = new Set(
		xTickIndices(
			data.map((d) => d.date),
			{
				plotWidth: CHART_PLOT_W,
				maxTicks: CHART_MAX_X_TICKS,
				tickAdvance: CHART_TICK_ADVANCE,
				pin: CHART_TICK_PIN,
			},
		),
	);
	const linePath = points
		.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
		.join(" ");
	const areaPath =
		points.length > 1
			? `${linePath} L${points[points.length - 1].x.toFixed(1)},${CHART_BASELINE} L${points[0].x.toFixed(1)},${CHART_BASELINE} Z`
			: "";
	return (
		<VStack gap={3}>
			<Card padding={4} style={CHART_PANEL_STYLE}>
				<svg viewBox={`0 0 ${CHART_W} ${CHART_H}`} width="100%" role="img" aria-label={ariaLabel}>
					{gridTicks.map((tick) => {
						const y = valueToY(tick, 0, chartMax, CHART_BASELINE, plotH);
						return (
							<g key={tick}>
								<line
									x1={CHART_PAD_LEFT}
									y1={y}
									x2={CHART_W - CHART_PAD_RIGHT}
									y2={y}
									stroke="var(--color-graph-gridlines)"
									strokeDasharray={tick === 0 ? undefined : "3 3"}
									opacity={tick === 0 ? 1 : 0.5}
								/>
								<ChartLabel x={CHART_PAD_LEFT - 6} y={y + 3} textAnchor="end">
									{formatAxisTick(tick)}
								</ChartLabel>
							</g>
						);
					})}
					{areaPath !== "" && <path d={areaPath} fill={REVENUE_LINE} opacity={0.25} />}
					<path
						d={linePath}
						fill="none"
						stroke={REVENUE_LINE}
						strokeWidth={2}
						strokeLinejoin="round"
						strokeLinecap="round"
					/>
					{single ? <circle cx={points[0].x} cy={points[0].y} r={3} fill={REVENUE_LINE} /> : null}
					{points.map(
						(p, i) =>
							dateTicks.has(i) && (
								<ChartLabel
									key={p.date}
									x={single ? p.x : i === points.length - 1 ? CHART_LAST_TICK_X : p.x}
									y={CHART_H - 8}
									textAnchor={single ? "middle" : i === points.length - 1 ? "end" : "middle"}
								>
									{p.date}
								</ChartLabel>
							),
					)}
				</svg>
			</Card>
			<Text type="supporting" color="secondary">
				{caption}
			</Text>
			<HStack gap={2} vAlign="center">
				<Icon icon={Square} size="xsm" style={{ color: REVENUE_LINE }} />
				<Text type="supporting" color="secondary">
					Revenue
				</Text>
			</HStack>
		</VStack>
	);
}
