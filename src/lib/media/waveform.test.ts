import { describe, expect, it } from 'vitest';
import {
	channelsFromAudioBuffer,
	clampSelection,
	decodeAudioBlob,
	encodePcm16Wav,
	extractPeaks,
	isFullSelection,
	moveSelectionEdge,
	sliceChannels,
	trimChannelsToWav,
} from './waveform';

function ascii(bytes: Uint8Array, start: number, length: number): string {
	return String.fromCharCode(...bytes.slice(start, start + length));
}

describe('extractPeaks', () => {
	it('returns zeros for empty or silent input', () => {
		expect(Array.from(extractPeaks([], 4))).toEqual([0, 0, 0, 0]);
		expect(Array.from(extractPeaks([new Float32Array(0)], 4))).toEqual([0, 0, 0, 0]);
		expect(Array.from(extractPeaks([new Float32Array(16)], 4))).toEqual([0, 0, 0, 0]);
	});

	it('normalises the loudest bucket to a readable level', () => {
		const channel = new Float32Array([0.1, 0.1, 0.5, -0.5, 0.2, 0.2, 0.05, 0.05]);
		const peaks = extractPeaks([channel], 4);
		expect(peaks).toHaveLength(4);
		expect(peaks[0]).toBeCloseTo(0.94 * (0.1 / 0.5), 5);
		expect(peaks[1]).toBeCloseTo(0.94, 5);
		expect(peaks[2]).toBeCloseTo(0.94 * (0.2 / 0.5), 5);
		expect(peaks[3]).toBeCloseTo(0.94 * (0.05 / 0.5), 5);
	});

	it('combines channels by taking the largest magnitude per bucket', () => {
		const left = new Float32Array([0.1, 0.1, 0.1, 0.1]);
		const right = new Float32Array([0.2, -0.8, 0.3, 0.4]);
		const peaks = extractPeaks([left, right], 2);
		expect(peaks[0]).toBeCloseTo(0.94, 5);
		expect(peaks[1]).toBeCloseTo(0.94 * (0.4 / 0.8), 5);
	});

	it('handles more buckets than frames without throwing', () => {
		const peaks = extractPeaks([new Float32Array([0.25, 0.5])], 5);
		expect(peaks).toHaveLength(5);
		expect(peaks[0]).toBeCloseTo(0.94 * 0.5, 5);
		expect(Number.isFinite(peaks[4])).toBe(true);
	});

	it('clamps the requested count to at least one peak', () => {
		expect(extractPeaks([new Float32Array([0.5])], 0)).toHaveLength(1);
	});
});

describe('clampSelection', () => {
	it('keeps selections inside the clip and enforces the minimum length', () => {
		expect(clampSelection({ startMs: -50, endMs: 5000 }, 4000, 100)).toEqual({ startMs: 0, endMs: 4000 });
		expect(clampSelection({ startMs: 3900, endMs: 3500 }, 4000, 100)).toEqual({ startMs: 3900, endMs: 4000 });
		expect(clampSelection({ startMs: 1000, endMs: 1000 }, 4000, 100)).toEqual({ startMs: 1000, endMs: 1100 });
	});

	it('handles invalid numbers and selections touching the end', () => {
		expect(clampSelection({ startMs: Number.NaN, endMs: Number.NaN }, 2000, 100)).toEqual({
			startMs: 0,
			endMs: 2000,
		});
		expect(clampSelection({ startMs: 1950, endMs: 2000 }, 2000, 100)).toEqual({ startMs: 1900, endMs: 2000 });
		expect(clampSelection({ startMs: 10, endMs: 20 }, 0, 100)).toEqual({ startMs: 0, endMs: 0 });
	});
});

describe('moveSelectionEdge', () => {
	const base = { startMs: 1000, endMs: 3000 };

	it('moves the start edge without passing the end minus the minimum', () => {
		expect(moveSelectionEdge('start', 1200, base, 5000, 100)).toEqual({ startMs: 1200, endMs: 3000 });
		expect(moveSelectionEdge('start', 5000, base, 5000, 100)).toEqual({ startMs: 2900, endMs: 3000 });
		expect(moveSelectionEdge('start', -100, base, 5000, 100)).toEqual({ startMs: 0, endMs: 3000 });
	});

	it('moves the end edge without passing the start plus the minimum', () => {
		expect(moveSelectionEdge('end', 3500, base, 5000, 100)).toEqual({ startMs: 1000, endMs: 3500 });
		expect(moveSelectionEdge('end', 200, base, 5000, 100)).toEqual({ startMs: 1000, endMs: 1100 });
		expect(moveSelectionEdge('end', 9000, base, 5000, 100)).toEqual({ startMs: 1000, endMs: 5000 });
	});

	it('clamps an out-of-bounds selection before moving an edge', () => {
		expect(moveSelectionEdge('end', 5000, { startMs: -1000, endMs: 4000 }, 5000, 100)).toEqual({
			startMs: 0,
			endMs: 5000,
		});
	});
});

describe('isFullSelection', () => {
	it('detects full, trimmed and tolerance cases', () => {
		expect(isFullSelection({ startMs: 0, endMs: 2000 }, 2000)).toBe(true);
		expect(isFullSelection({ startMs: 0.4, endMs: 1999.6 }, 2000, 1)).toBe(true);
		expect(isFullSelection({ startMs: 1, endMs: 2000 }, 2000, 1)).toBe(true);
		expect(isFullSelection({ startMs: 2, endMs: 2000 }, 2000, 1)).toBe(false);
		expect(isFullSelection({ startMs: 0, endMs: 1999 }, 2000, 0.5)).toBe(false);
		expect(isFullSelection({ startMs: 0, endMs: 0 }, 0)).toBe(true);
	});
});

describe('sliceChannels and trimming', () => {
	const sampleRate = 10; // 10 frames per second keeps the maths easy
	const left = new Float32Array(Array.from({ length: 20 }, (_, index) => index / 20));
	const right = new Float32Array(Array.from({ length: 20 }, (_, index) => -index / 20));

	it('slices frames between the rounded start and end times', () => {
		// 10 frames per second: 200 ms is frame 2 and 500 ms is frame 5.
		const sliced = sliceChannels([left, right], sampleRate, 200, 500);
		expect(sliced).toHaveLength(2);
		expect(sliced[0]).toHaveLength(3);
		[0.1, 0.15, 0.2].forEach((value, index) => expect(sliced[0][index]).toBeCloseTo(value, 6));
		[-0.1, -0.15, -0.2].forEach((value, index) => expect(sliced[1][index]).toBeCloseTo(value, 6));
	});

	it('clamps out-of-range slice bounds and rejects invalid sample rates', () => {
		const sliced = sliceChannels([left], sampleRate, -500, 99_000);
		expect(sliced[0]).toHaveLength(20);
		expect(sliceChannels([left], 0, 0, 1000)).toEqual([]);
		expect(sliceChannels([], 10, 0, 1000)).toEqual([]);
	});

	it('encodes a 16-bit PCM WAV header and samples', () => {
		const channels = [new Float32Array([0, 1, -1, 0.5]), new Float32Array([0.25, -0.25, 0, 0])];
		const bytes = encodePcm16Wav(channels, 8000);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

		expect(ascii(bytes, 0, 4)).toBe('RIFF');
		expect(view.getUint32(4, true)).toBe(36 + 4 * 2 * 2);
		expect(ascii(bytes, 8, 4)).toBe('WAVE');
		expect(ascii(bytes, 12, 4)).toBe('fmt ');
		expect(view.getUint32(16, true)).toBe(16);
		expect(view.getUint16(20, true)).toBe(1);
		expect(view.getUint16(22, true)).toBe(2);
		expect(view.getUint32(24, true)).toBe(8000);
		expect(view.getUint32(28, true)).toBe(8000 * 2 * 2);
		expect(view.getUint16(32, true)).toBe(4);
		expect(view.getUint16(34, true)).toBe(16);
		expect(ascii(bytes, 36, 4)).toBe('data');
		expect(view.getUint32(40, true)).toBe(4 * 2 * 2);
		expect(bytes).toHaveLength(44 + 16);

		// Interleaved frames: (L0, R0), (L1, R1), ...
		const samples = Array.from({ length: 8 }, (_, index) => view.getInt16(44 + index * 2, true));
		expect(samples).toEqual([0, 8192, 32767, -8192, -32767, 0, 16384, 0]);
	});

	it('encodes silence for non-finite input and empty channels', () => {
		const bytes = encodePcm16Wav([new Float32Array([Number.NaN, 2])], 16000);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		expect(view.getInt16(44, true)).toBe(0);
		expect(view.getInt16(46, true)).toBe(32767);

		const empty = encodePcm16Wav([], 16000);
		expect(empty).toHaveLength(44);
		expect(new DataView(empty.buffer).getUint16(22, true)).toBe(1);
	});

	it('trims decoded channels to a WAV blob with the right duration', () => {
		const trimmed = trimChannelsToWav([left, right], sampleRate, 200, 500);
		expect(trimmed.sampleRate).toBe(10);
		expect(trimmed.channels).toBe(2);
		expect(trimmed.durationMs).toBeCloseTo(300, 5);
		expect(trimmed.blob.type).toBe('audio/wav');
		expect(trimmed.blob.size).toBe(trimmed.bytes.byteLength);
		expect(trimmed.bytes.byteLength).toBe(44 + 3 * 2 * 2);
	});

	it('probes a decoded AudioBuffer without copying channel data', () => {
		const buffer = {
			numberOfChannels: 2,
			getChannelData: (channel: number) => (channel === 0 ? left : right),
		} as unknown as AudioBuffer;
		const channels = channelsFromAudioBuffer(buffer);
		expect(channels).toHaveLength(2);
		expect(channels[0]).toBe(left);
		expect(channels[1]).toBe(right);
	});

	it('rejects decoding when Web Audio is unavailable', async () => {
		await expect(decodeAudioBlob(new Blob([new Uint8Array([1, 2, 3])]))).rejects.toThrow(/Web Audio API/);
	});
});
