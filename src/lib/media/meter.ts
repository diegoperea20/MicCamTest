export const METER_FLOOR_DB = -60;
export const CLIPPING_THRESHOLD = 0.985;

/** Root-mean-square amplitude of a time-domain buffer (0..1+). */
export function computeRms(samples: Float32Array): number {
	if (samples.length === 0) return 0;
	let sum = 0;
	for (let i = 0; i < samples.length; i += 1) {
		sum += samples[i] * samples[i];
	}
	return Math.sqrt(sum / samples.length);
}

/** Largest absolute sample in a time-domain buffer. */
export function computePeak(samples: Float32Array): number {
	let peak = 0;
	for (let i = 0; i < samples.length; i += 1) {
		const value = Math.abs(samples[i]);
		if (value > peak) peak = value;
	}
	return peak;
}

/** Converts a linear amplitude (0..1+) to dBFS, clamped between floor and 0 dBFS. */
export function linearToDbfs(value: number, floor = METER_FLOOR_DB): number {
	if (!(value > 0)) return floor;
	const db = 20 * Math.log10(value);
	return Math.max(floor, Math.min(0, db));
}

export function rmsToDbfs(rms: number, floor = METER_FLOOR_DB): number {
	return linearToDbfs(rms, floor);
}

/** Maps a dBFS value to a 0..100 percentage for progress bars. */
export function dbToPercent(db: number, floor = METER_FLOOR_DB): number {
	if (!Number.isFinite(db)) return 0;
	return Math.max(0, Math.min(100, ((db - floor) / (0 - floor)) * 100));
}

export function isClipping(peak: number, threshold = CLIPPING_THRESHOLD): boolean {
	return peak >= threshold;
}
