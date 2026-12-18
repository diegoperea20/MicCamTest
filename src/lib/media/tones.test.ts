import { describe, expect, it } from 'vitest';
import { createToneBlob, generateToneWav, TONE_DEFINITIONS } from './tones';

function readAscii(bytes: Uint8Array, offset: number, length: number): string {
	return String.fromCharCode(...bytes.slice(offset, offset + length));
}

function readInt16(view: DataView, frame: number, channel: 0 | 1): number {
	const offset = 44 + (frame * 2 + channel) * 2;
	return view.getInt16(offset, true);
}

/** Peak amplitude of a channel within a short window, so tests never land on a zero crossing. */
function channelPeak(view: DataView, startFrame: number, channel: 0 | 1, windowFrames = 200): number {
	let peak = 0;
	for (let i = 0; i < windowFrames; i += 1) {
		peak = Math.max(peak, Math.abs(readInt16(view, startFrame + i, channel)));
	}
	return peak;
}

describe('generateToneWav', () => {
	it('writes a valid stereo 16-bit PCM WAV header', () => {
		const sampleRate = 48000;
		const bytes = generateToneWav('both', sampleRate);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const expectedDataSize = Math.round(TONE_DEFINITIONS.both.durationSeconds * sampleRate) * 2 * 2;

		expect(readAscii(bytes, 0, 4)).toBe('RIFF');
		expect(readAscii(bytes, 8, 4)).toBe('WAVE');
		expect(readAscii(bytes, 12, 4)).toBe('fmt ');
		expect(readAscii(bytes, 36, 4)).toBe('data');
		expect(view.getUint32(4, true)).toBe(36 + expectedDataSize);
		expect(view.getUint16(20, true)).toBe(1);
		expect(view.getUint16(22, true)).toBe(2);
		expect(view.getUint32(24, true)).toBe(sampleRate);
		expect(view.getUint32(28, true)).toBe(sampleRate * 2 * 2);
		expect(view.getUint16(32, true)).toBe(4);
		expect(view.getUint16(34, true)).toBe(16);
		expect(view.getUint32(40, true)).toBe(expectedDataSize);
		expect(bytes.length).toBe(44 + expectedDataSize);
	});

	it('puts the left tone only on the left channel', () => {
		const bytes = generateToneWav('left', 8000);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const middle = Math.round(TONE_DEFINITIONS.left.durationSeconds * 8000 * 0.25);
		expect(channelPeak(view, middle, 0)).toBeGreaterThan(1000);
		expect(channelPeak(view, middle, 1)).toBe(0);
	});

	it('puts the right tone only on the right channel', () => {
		const bytes = generateToneWav('right', 8000);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const middle = Math.round(TONE_DEFINITIONS.right.durationSeconds * 8000 * 0.25);
		expect(channelPeak(view, middle, 0)).toBe(0);
		expect(channelPeak(view, middle, 1)).toBeGreaterThan(1000);
	});

	it('plays the both tone on both channels at equal level', () => {
		const bytes = generateToneWav('both', 8000);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		const middle = Math.round(TONE_DEFINITIONS.both.durationSeconds * 8000 * 0.25);
		expect(channelPeak(view, middle, 0)).toBe(channelPeak(view, middle, 1));
		expect(channelPeak(view, middle, 0)).toBeGreaterThan(1000);
	});

	it('fades in and out to avoid clicks', () => {
		const bytes = generateToneWav('both', 8000);
		const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
		expect(readInt16(view, 0, 0)).toBe(0);
		expect(readInt16(view, 0, 1)).toBe(0);
	});

	it('sweeps frequencies and lasts longer than the fixed tones', () => {
		const sweep = generateToneWav('sweep', 8000);
		const both = generateToneWav('both', 8000);
		expect(sweep.length).toBeGreaterThan(both.length);

		const view = new DataView(sweep.buffer, sweep.byteOffset, sweep.byteLength);
		const sampleRate = 8000;
		const startFrame = Math.round(0.2 * sampleRate);
		const endFrame = Math.round((TONE_DEFINITIONS.sweep.durationSeconds - 0.2) * sampleRate);
		// Early part crosses zero far less often than the high-frequency end.
		let earlyZeroCrossings = 0;
		let lateZeroCrossings = 0;
		for (let i = 1; i < 400; i += 1) {
			const a = readInt16(view, startFrame + i - 1, 0);
			const b = readInt16(view, startFrame + i, 0);
			if (a <= 0 && b > 0) earlyZeroCrossings += 1;
			const c = readInt16(view, endFrame + i - 1, 0);
			const d = readInt16(view, endFrame + i, 0);
			if (c <= 0 && d > 0) lateZeroCrossings += 1;
		}
		expect(lateZeroCrossings).toBeGreaterThan(earlyZeroCrossings * 3);
	});
});

describe('createToneBlob', () => {
	it('wraps the WAV bytes in an audio/wav Blob', async () => {
		const blob = createToneBlob('left', 8000);
		expect(blob.type).toBe('audio/wav');
		const bytes = generateToneWav('left', 8000);
		expect(blob.size).toBe(bytes.length);
		const buffer = await blob.arrayBuffer();
		expect(new Uint8Array(buffer).slice(0, 4)).toEqual(new Uint8Array([82, 73, 70, 70]));
	});
});
