// Pure chart geometry: numbers in, numbers out. No rendering, no React.
// Every formula here was lifted verbatim from the module that owned it
// (revenue-chart ticks and scales, sparkline bar heights, the portfolio
// chart scale, the tech-report bar slots), so adopting a helper cannot
// move a pixel. Callers keep their own constants and pass them in.

/** Clamp a position into an inclusive range. */
export function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

/**
 * Y coordinate for a value on a linear axis: baseline minus the value's
 * share of the domain times the plot height. With a zero min this is the
 * revenue-chart formula; the portfolio chart passes its own domain.
 */
export function valueToY(
	value: number,
	min: number,
	max: number,
	baseline: number,
	plotHeight: number,
): number {
	return baseline - ((value - min) / (max - min)) * plotHeight;
}

/**
 * X coordinate of point `index` of `count` spread across a plot. A single
 * point sits at the plot centre instead of dividing by zero.
 */
export function pointX(index: number, count: number, left: number, plotWidth: number): number {
	return count === 1 ? left + plotWidth / 2 : left + (index / (count - 1)) * plotWidth;
}

/** X coordinate of bar slot `index` in a fixed-step row. */
export function slotX(index: number, left: number, step: number): number {
	return left + index * step;
}

/** Bar height normalized against the series max, floored so zero reads flat. */
export function scaledBarHeight(
	value: number,
	max: number,
	plotHeight: number,
	floor: number,
): number {
	return Math.max(floor, (value / max) * plotHeight);
}

/** Bar height normalized against the series range, floored the same way. */
export function rangeBarHeight(
	value: number,
	min: number,
	range: number,
	plotHeight: number,
	floor: number,
): number {
	return Math.max(floor, ((value - min) / range) * plotHeight);
}

/** Axis ticks switch to thousands once the scale leaves the hundreds. */
export function formatAxisTick(tick: number): string {
	return tick >= 1000 ? `$${tick / 1000}k` : `$${tick}`;
}

export interface XTickGeometry {
	plotWidth: number;
	maxTicks: number;
	tickAdvance: number;
	pin: number;
}

// Which points get a date tick. A fixed stride cannot answer this: `i % 3`
// plus a forced final tick puts that final tick 0-1 slots from its neighbour
// for two point counts in three, and one slot is `Jan 13` and `Jan 15` set
// solid. So the stride comes from the point count, and the final point only
// joins the axis once the pin has left it its air; when it has not, the
// crowded grid tick gives way instead, so the axis ends on a gap wider than
// every other one rather than on the narrowest one.
export function xTickIndices(labels: string[], geometry: XTickGeometry): number[] {
	const { plotWidth, maxTicks, tickAdvance, pin } = geometry;
	if (labels.length === 0) return [];
	const last = labels.length - 1;
	if (last < 1) return [last];
	const step = plotWidth / last;
	const width = (i: number) => labels[i].length * tickAdvance;
	// Clear space between two ticks: `slots` apart, less the half-box each side
	// shows. The final tick is the exception — it shows its whole box to the left
	// of its anchor, so its pair is the one that has to clear the most.
	const gap = (a: number, b: number) =>
		(b - a) * step - (width(a) + width(b)) / 2 - (b === last ? pin + width(b) / 2 : 0);
	const stride = Math.max(1, Math.ceil(last / (maxTicks - 1)));
	// The grid, minus whatever the pinned final tick has crowded out. Every
	// step of `end` down leaves the grid spacing even and gives the last pair
	// one stride more room, so the first grid that clears is the one to keep.
	let ticks = [0, last];
	for (let end = Math.floor(last / stride) * stride; end >= 0; end -= stride) {
		const grid: number[] = [];
		for (let i = 0; i <= end; i += stride) grid.push(i);
		if (grid[grid.length - 1] !== last) grid.push(last);
		// Every pair, in order, so the last one can be held to the tightest of
		// the rest instead of to the average.
		const gaps = grid.slice(0, -1).map((t, k) => gap(t, grid[k + 1]));
		const interior = gaps.slice(0, -1);
		const tightest = interior.reduce((low, gapSize) => Math.min(low, gapSize), Infinity);
		if (interior.length === 0 || gaps[gaps.length - 1] >= tightest) {
			ticks = grid;
			break;
		}
	}
	return ticks;
}
