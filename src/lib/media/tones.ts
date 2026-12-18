export const TONE_IDS = ['left', 'right', 'both', 'sweep'] as const;
export type ToneId = (typeof TONE_IDS)[number];

interface ToneDefinition {
	durationSeconds: number;
}

export const TONE_DEFINITIONS: Record<ToneId, ToneDefinition> = {
	left: { durationSeconds: 2.2 },
	right: { durationSeconds: 2.2 },
	both: { durationSeconds: 2.2 },
	sweep: { durationSeconds: 4.4 },
};

const CHANNELS = 2;
const BYTES_PER_SAMPLE = 2;
const HEADER_BYTES = 44;
const BASE_FREQUENCY = 440;
const SWEEP_START_HZ = 100;
const SWEEP_END_HZ = 8000;
const VOICE_AMPLITUDE = 0.28;
const SWEEP_AMPLITUDE = 0.22;

function writeAscii(view: DataView, offset: number, text: string): void {
	for (let i = 0; i < text.length; i += 1) {
		view.setUint8(offset + i, text.charCodeAt(i));
	}
}

function clampSample(value: number): number {
	return Math.max(-1, Math.min(1, value));
}

/**
 * Generates a complete 16-bit stereo PCM WAV file in memory for a test tone.
 * left/right use one silent channel; both and sweep use both channels.
 */
export function generateToneWav(toneId: ToneId, sampleRate = 48000): Uint8Array {
	const { durationSeconds } = TONE_DEFINITIONS[toneId];
	const frameCount = Math.max(1, Math.round(durationSeconds * sampleRate));
	const dataSize = frameCount * CHANNELS * BYTES_PER_SAMPLE;
	const bytes = new Uint8Array(HEADER_BYTES + dataSize);
	const view = new DataView(bytes.buffer);

	writeAscii(view, 0, 'RIFF');
	view.setUint32(4, 36 + dataSize, true);
	writeAscii(view, 8, 'WAVE');
	writeAscii(view, 12, 'fmt ');
	view.setUint32(16, 16, true); // PCM fmt chunk size
	view.setUint16(20, 1, true); // PCM format
	view.setUint16(22, CHANNELS, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * CHANNELS * BYTES_PER_SAMPLE, true); // byte rate
	view.setUint16(32, CHANNELS * BYTES_PER_SAMPLE, true); // block align
	view.setUint16(34, 16, true); // bits per sample
	writeAscii(view, 36, 'data');
	view.setUint32(40, dataSize, true);

	const fadeFrames = Math.min(Math.round(0.02 * sampleRate), Math.floor(frameCount / 2));
	const sweepK = Math.log(SWEEP_END_HZ / SWEEP_START_HZ) / durationSeconds;

	for (let i = 0; i < frameCount; i += 1) {
		const t = i / sampleRate;
		let sample: number;

		if (toneId === 'sweep') {
			const phase = ((2 * Math.PI * SWEEP_START_HZ) / sweepK) * (Math.exp(sweepK * t) - 1);
			sample = Math.sin(phase) * SWEEP_AMPLITUDE;
		} else {
			sample = Math.sin(2 * Math.PI * BASE_FREQUENCY * t) * VOICE_AMPLITUDE;
		}

		if (fadeFrames > 0) {
			if (i < fadeFrames) sample *= i / fadeFrames;
			else if (i >= frameCount - fadeFrames) sample *= (frameCount - 1 - i) / fadeFrames;
		}

		const left = toneId === 'right' ? 0 : clampSample(sample);
		const right = toneId === 'left' ? 0 : clampSample(sample);
		const frameOffset = HEADER_BYTES + i * CHANNELS * BYTES_PER_SAMPLE;
		view.setInt16(frameOffset, Math.round(left * 32767), true);
		view.setInt16(frameOffset + BYTES_PER_SAMPLE, Math.round(right * 32767), true);
	}

	return bytes;
}

/** Creates a self-contained audio/wav Blob for playback through an HTMLAudioElement. */
export function createToneBlob(toneId: ToneId, sampleRate = 48000): Blob {
	const bytes = generateToneWav(toneId, sampleRate);
	const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
	return new Blob([buffer], { type: 'audio/wav' });
}
