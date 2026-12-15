/**
 * Pacing for the scripted runs played by src/scripts/trace.ts. The run is scripted, so these
 * durations only pace the animation; they are never shown as latencies.
 */
export const LEAD = 250;
export const GAP = 160;
const STEP_MIN = 520;
const STEP_MAX = 950;

/** On-screen duration of one step, from its scripted weight. */
export const stepDuration = (weight: number): number => Math.min(STEP_MAX, Math.max(STEP_MIN, weight * 3.2));
