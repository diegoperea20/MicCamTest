import { describe, expect, it } from 'vitest';
import {
	encodeMp3,
	encodeMp3Blob,
	MP3_BITRATE_KBPS,
	resampleLinear,
	targetMp3SampleRate,
} from './audioExport';

function sineWave(sampleRate: number, seconds: number, frequency = 440, amplitude = 0.25): Float32Array {
	const frames = Math.max(1, Math.round(sampleRate * seconds));
	const samples = new Float32Array(frames);
	for (let i = 0; i < frames; i += 1) {
		samples[i] = amplitude * Math.sin((2 * Math.PI * frequency * i) / sampleRate);
	}
	return samples;
}

function looksLikeMp3(bytes: Uint8Array): boolean {
	if (bytes.length < 4) return false;
	// Optional ID3v2 tag.
	if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return true;
	// MPEG audio frame sync: eleven set bits.
	return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
}

describe('targetMp3SampleRate', () => {
	it('keeps rates the encoder supports untouched', () => {
		for (const rate of [16000, 22050, 24000, 32000, 44100, 48000]) {
			expect(targetMp3SampleRate(rate)).toBe(rate);
		}
	});

	it('maps unsupported and invalid rates to a safe rate', () => {
		expect(targetMp3SampleRate(96000)).toBe(48000);
		expect(targetMp3SampleRate(192000)).toBe(48000);
		expect(targetMp3SampleRate(8000)).toBe(16000);
		expect(targetMp3SampleRate(12000)).toBe(16000);
		expect(targetMp3SampleRate(0)).toBe(44100);
		expect(targetMp3SampleRate(Number.NaN)).toBe(44100);
	});
});

describe('resampleLinear', () => {
	it('returns the original channel when no resampling is needed', () => {
		const channel = new Float32Array([0.1, 0.2, 0.3]);
		expect(resampleLinear(channel, 48000, 48000)).toBe(channel);
		expect(resampleLinear(channel, 0, 48000)).toBe(channel);
		expect(resampleLinear(channel, 44100, 0)).toBe(channel);
	});

	it('interpolates between samples when resampling', () => {
		const channel = new Float32Array([0, 1, 0, -1]);
		const upsampled = resampleLinear(channel, 2, 4);
		expect(upsampled).toHaveLength(8);
		expect(upsampled[0]).toBeCloseTo(0, 6);
		expect(upsampled[1]).toBeCloseTo(0.5, 6);
		expect(upsampled[2]).toBeCloseTo(1, 6);
		expect(upsampled[3]).toBeCloseTo(0.5, 6);
		expect(upsampled[4]).toBeCloseTo(0, 6);
		expect(upsampled[5]).toBeCloseTo(-0.5, 6);

		const downsampled = resampleLinear(channel, 4, 2);
		expect(downsampled).toHaveLength(2);
		expect(downsampled[0]).toBeCloseTo(0, 6);
		expect(downsampled[1]).toBeCloseTo(0, 6);
	});

	it('handles empty channels safely', () => {
		expect(resampleLinear(new Float32Array(0), 44100, 48000)).toHaveLength(0);
	});
});

describe('encodeMp3', () => {
	it('encodes a mono signal as an MPEG audio stream', async () => {
		const bytes = await encodeMp3([sineWave(44100, 0.08)], 44100);
		expect(bytes).toBeInstanceOf(Uint8Array);
		expect(bytes.length).toBeGreaterThan(500);
		expect(looksLikeMp3(bytes)).toBe(true);
	});

	it('encodes stereo and resamples unsupported sample rates', async () => {
		const left = sineWave(96000, 0.05, 440);
		const right = sineWave(96000, 0.05, 660);
		const bytes = await encodeMp3([left, right], 96000);
		expect(bytes.length).toBeGreaterThan(500);
		expect(looksLikeMp3(bytes)).toBe(true);
	});

	it('rejects empty channels and invalid sample rates', async () => {
		await expect(encodeMp3([], 44100)).rejects.toThrow(/No audio data/);
		await expect(encodeMp3([new Float32Array(0)], 44100)).rejects.toThrow(/No audio data/);
		await expect(encodeMp3([sineWave(44100, 0.02)], 0)).rejects.toThrow(/No audio data/);
	});
});

describe('encodeMp3Blob', () => {
	it('wraps the encoded bytes in an audio/mpeg Blob', async () => {
		const blob = await encodeMp3Blob([sineWave(48000, 0.06)], 48000);
		expect(blob.type).toBe('audio/mpeg');
		expect(blob.size).toBeGreaterThan(500);
		const bytes = new Uint8Array(await blob.arrayBuffer());
		expect(looksLikeMp3(bytes)).toBe(true);
		expect(MP3_BITRATE_KBPS).toBe(128);
	});
});
