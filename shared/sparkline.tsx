// Merged trend-bar sparkline: absorbs the dashboard max-normalized fixed
// geometry and the portfolio range-normalized step geometry behind one mode
// switch. Purple stays out of the chart so it keeps meaning "interactive".

import { rangeBarHeight, scaledBarHeight, slotX } from "astryx-dracula/shared/chart-geometry";
import { CHART_HUES } from "astryx-dracula/shared/chart-hues";

export interface SparkPoint {
	id: string;
	value: number;
}

interface SparklineProps {
	data: SparkPoint[];
	/** REQUIRED and unique per instance: 4+ sparklines sharing one name is an
	 *  a11y defect (the portfolio bug this module fixes). */
	label: string;
	positive: boolean;
	/** max: fixed geometry normalized against the series max (dashboard tiles).
	 *  range: step geometry normalized against the series range (market rows).
	 *  @default 'max' */
	mode?: "max" | "range";
	/** @default false */
	isCompact?: boolean;
}

export function Sparkline({
	data,
	label,
	positive,
	mode = "max",
	isCompact = false,
}: SparklineProps) {
	// Role tokens, not --dracula-* primitives. Byte-identical values
	// (--color-data-categorical-green IS #50FA7B), so this is a vocabulary
	// change with no visual delta -- it just means the sparkline agrees with
	// chart-hues.ts instead of being the one chart module that decided alone.
	// Reported by a consumer whose test asserted their sparkline fill equalled
	// their CHART_HUES.green and stopped agreeing across a version bump.
	const fill = positive ? CHART_HUES.green : CHART_HUES.red;
	// Non-finite values carry no magnitude: sanitized to zero before any
	// geometry so a single NaN cannot poison the max, the range, and every bar.
	const clean = (value: number) => (Number.isFinite(value) ? value : 0);
	const values = data.map((point) => clean(point.value));
	if (mode === "range") {
		const max = values.reduce((top, value) => Math.max(top, value), -Infinity);
		const min = values.reduce((low, value) => Math.min(low, value), Infinity);
		const range = Math.max(1, max - min);
		const step = 300 / data.length;
		const height = isCompact ? 24 : 40;
		const baseline = isCompact ? 21 : 36;
		const plot = isCompact ? 18 : 32;
		const floor = isCompact ? 2 : 3;
		// Invariant: barWidth ≤ step, so bars never overlap and the last bar
		// ends at (n-1)*step + barWidth ≤ 300. The old max(1.5, step-1) floor
		// broke this once step < 1.5 (n > 200); capping at step fixes it while
		// leaving every step ≥ 1.5 (n ≤ 200) pixel-identical.
		const barWidth = Math.min(Math.max(1.5, step - 1), Math.max(1, step));
		return (
			<svg viewBox={`0 0 300 ${height}`} width="100%" height={height} role="img" aria-label={label}>
				{data.map((point, slot) => {
					const barHeight = rangeBarHeight(clean(point.value), min, range, plot, floor);
					return (
						<rect
							key={point.id}
							x={slotX(slot, 0, step)}
							y={baseline - barHeight}
							width={barWidth}
							height={barHeight}
							rx={Math.min(2, barWidth / 2)}
							fill={fill}
						/>
					);
				})}
			</svg>
		);
	}
	const max = values.reduce((top, value) => Math.max(top, value), 1);
	// Stride derives from length so a long series cannot clip past the
	// 300-unit frame; capped at the legacy 10 so short series (every
	// current tile) keep their exact positions. Bar width derives from
	// stride (legacy 7 at stride ≥ 8, else floor(stride)-1, min 1) so the
	// invariant lastBarX + width = (n-1)*stride + width ≤ 300 holds and
	// bars never overlap (width ≤ stride). A fixed 7 broke both once
	// stride < 7 (n ≥ 44).
	const stride = Math.min(10, 300 / data.length);
	const barWidth = stride >= 8 ? 7 : Math.max(1, Math.floor(stride) - 1);
	return (
		<svg viewBox="0 0 300 40" width="100%" height={40} role="img" aria-label={label}>
			{data.map((point, day) => {
				const barHeight = scaledBarHeight(clean(point.value), max, 32, 3);
				return (
					<rect
						key={point.id}
						x={slotX(day, 0, stride)}
						y={36 - barHeight}
						width={barWidth}
						height={barHeight}
						rx={Math.min(3.5, barWidth / 2)}
						fill={fill}
					/>
				);
			})}
		</svg>
	);
}
