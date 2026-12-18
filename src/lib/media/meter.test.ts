import { describe, expect, it } from 'vitest';
import {
	CLIPPING_THRESHOLD,
	computePeak,
	computeRms,
	dbToPercent,
	isClipping,
	linearToDbfs,
	METER_FLOOR_DB,
	rmsToDbfs,
} from './meter';

describe('computeRms and computePeak', () => {
	it('returns zero for empty buffers', () => {
		const empty = new Float32Array(0);
		expect(computeRms(empty)).toBe(0);
		expect(computePeak(empty)).toBe(0);
	});

	it('computes RMS and peak for a known signal', () => {
		const samples = new Float32Array([0.5, -0.5, 0.5, -0.5]);
		expect(computeRms(samples)).toBeCloseTo(0.5, 6);
		expect(computePeak(samples)).toBeCloseTo(0.5, 6);
	});

	it('finds the largest absolute value regardless of sign', () => {
		expect(computePeak(new Float32Array([0.1, -0.95, 0.3]))).toBeCloseTo(0.95, 6);
	});
});

describe('dBFS conversions', () => {
	it('clamps silence to the floor', () => {
		expect(linearToDbfs(0)).toBe(METER_FLOOR_DB);
		expect(linearToDbfs(-1)).toBe(METER_FLOOR_DB);
		expect(linearToDbfs(Number.NaN)).toBe(METER_FLOOR_DB);
	});

	it('converts amplitude to dBFS', () => {
		expect(linearToDbfs(1)).toBe(0);
		expect(linearToDbfs(0.5)).toBeCloseTo(-6.0206, 3);
		expect(linearToDbfs(0.1)).toBeCloseTo(-20, 5);
		expect(rmsToDbfs(0.5)).toBeCloseTo(-6.0206, 3);
	});

	it('clamps amplification above 0 dBFS', () => {
		expect(linearToDbfs(2)).toBe(0);
	});

	it('honours a custom floor', () => {
		expect(linearToDbfs(0.000001, -90)).toBe(-90);
	});
});

describe('dbToPercent', () => {
	it('maps the floor to 0 and 0 dBFS to 100', () => {
		expect(dbToPercent(METER_FLOOR_DB)).toBe(0);
		expect(dbToPercent(0)).toBe(100);
		expect(dbToPercent(-30)).toBeCloseTo(50, 5);
	});

	it('clamps out-of-range values and handles non-finite input', () => {
		expect(dbToPercent(-120)).toBe(0);
		expect(dbToPercent(12)).toBe(100);
		expect(dbToPercent(Number.NEGATIVE_INFINITY)).toBe(0);
	});
});

describe('isClipping', () => {
	it('only flags signals at or above the threshold', () => {
		expect(isClipping(0.2)).toBe(false);
		expect(isClipping(CLIPPING_THRESHOLD)).toBe(true);
		expect(isClipping(1)).toBe(true);
		expect(isClipping(1.2)).toBe(true);
	});
});
