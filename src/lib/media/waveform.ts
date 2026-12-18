/** Pure helpers for waveform display, clip selection and local WAV trimming. */

export interface ClipSelection {
	startMs: number;
	endMs: number;
}

export interface TrimmedWav {
	bytes: Uint8Array;
	blob: Blob;
	sampleRate: number;
	channels: number;
	durationMs: number;
}

function clamp(value: number, min: number, max: number): number {
	if (!Number.isFinite(value)) return min;
	return Math.max(min, Math.min(max, value));
}

/**
 * Reduces PCM channels to a normalised peak envelope for drawing.
 * Each returned value is between 0 and 1; quiet recordings are normalised so
 * the waveform stays readable. Peak values never exceed the loudest bucket.
 */
export function extractPeaks(channels: Float32Array[], peakCount: number): Float32Array {
	const count = Math.max(1, Math.floor(peakCount));
	const peaks = new Float32Array(count);
	if (channels.length === 0) return peaks;

	let totalFrames = 0;
	for (const channel of channels) {
		if (channel.length > totalFrames) totalFrames = channel.length;
	}
	if (totalFrames === 0) return peaks;

	const bucketSize = totalFrames / count;
	let maxPeak = 0;
	for (let i = 0; i < count; i += 1) {
		const start = Math.floor(i * bucketSize);
		const end = Math.max(start + 1, Math.min(totalFrames, Math.ceil((i + 1) * bucketSize)));
		let peak = 0;
		for (let frame = start; frame < end; frame += 1) {
			for (const channel of channels) {
				const sample = channel[frame];
				if (sample === undefined) continue;
				const magnitude = Math.abs(sample);
				if (magnitude > peak) peak = magnitude;
			}
		}
		peaks[i] = peak;
		if (peak > maxPeak) maxPeak = peak;
	}

	if (maxPeak > 0) {
		const gain = 0.94 / maxPeak;
		for (let i = 0; i < count; i += 1) {
			peaks[i] = Math.min(1, peaks[i] * gain);
		}
	}

	return peaks;
}

/** Keeps a selection inside the clip and enforces a minimum clip length. */
export function clampSelection(
	selection: ClipSelection,
	durationMs: number,
	minSelectionMs = 100,
): ClipSelection {
	const duration = Math.max(0, Number.isFinite(durationMs) ? durationMs : 0);
	const min = Math.min(Math.max(0, minSelectionMs), duration);
	const rawStart = Number.isFinite(selection.startMs) ? selection.startMs : 0;
	const rawEnd = Number.isFinite(selection.endMs) ? selection.endMs : duration;
	const start = clamp(rawStart, 0, duration - min);
	const end = clamp(rawEnd, start + min, duration);
	return { startMs: start, endMs: end };
}

/**
 * Returns true when the selection covers the whole clip within a small
 * tolerance, in which case the original recording can be saved untouched.
 */
export function isFullSelection(
	selection: ClipSelection,
	durationMs: number,
	toleranceMs = 1,
): boolean {
	const duration = Math.max(0, Number.isFinite(durationMs) ? durationMs : 0);
	const tolerance = Math.max(0, Number.isFinite(toleranceMs) ? toleranceMs : 0);
	return selection.startMs <= tolerance && selection.endMs >= duration - tolerance;
}

/**
 * Moves one edge of a clip selection. Dragging or nudging the start edge keeps
 * the end fixed; moving the end edge keeps the start fixed. Both respect the
 * clip bounds and the minimum selection length.
 */
export function moveSelectionEdge(
	edge: 'start' | 'end',
	valueMs: number,
	selection: ClipSelection,
	durationMs: number,
	minSelectionMs = 100,
): ClipSelection {
	const duration = Math.max(0, Number.isFinite(durationMs) ? durationMs : 0);
	const min = Math.min(Math.max(0, minSelectionMs), duration);
	const current = clampSelection(selection, duration, min);
	if (edge === 'start') {
		return {
			startMs: clamp(valueMs, 0, Math.max(0, current.endMs - min)),
			endMs: current.endMs,
		};
	}
	return {
		startMs: current.startMs,
		endMs: clamp(valueMs, Math.min(duration, current.startMs + min), duration),
	};
}

/** Copies [startMs, endMs) out of each channel. */
export function sliceChannels(
	channels: Float32Array[],
	sampleRate: number,
	startMs: number,
	endMs: number,
): Float32Array[] {
	if (channels.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) return [];
	const totalFrames = channels.reduce((longest, channel) => Math.max(longest, channel.length), 0);
	if (totalFrames === 0) return channels.map(() => new Float32Array(0));

	const startFrame = clamp(Math.floor((startMs / 1000) * sampleRate), 0, totalFrames);
	const endFrame = clamp(Math.ceil((endMs / 1000) * sampleRate), startFrame, totalFrames);
	return channels.map((channel) => channel.slice(startFrame, endFrame));
}

/** Encodes PCM channels as a 16-bit little-endian RIFF/WAVE file. */
export function encodePcm16Wav(channels: Float32Array[], sampleRate: number): Uint8Array {
	const source = channels.length > 0 ? channels : [new Float32Array(0)];
	const channelCount = source.length;
	const frameCount = source.reduce((longest, channel) => Math.max(longest, channel.length), 0);
	const bytesPerSample = 2;
	const dataSize = frameCount * channelCount * bytesPerSample;
	const bytes = new Uint8Array(44 + dataSize);
	const view = new DataView(bytes.buffer);

	const writeAscii = (offset: number, text: string) => {
		for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
	};

	writeAscii(0, 'RIFF');
	view.setUint32(4, 36 + dataSize, true);
	writeAscii(8, 'WAVE');
	writeAscii(12, 'fmt ');
	view.setUint32(16, 16, true);
	view.setUint16(20, 1, true); // PCM
	view.setUint16(22, channelCount, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * channelCount * bytesPerSample, true);
	view.setUint16(32, channelCount * bytesPerSample, true);
	view.setUint16(34, 16, true);
	writeAscii(36, 'data');
	view.setUint32(40, dataSize, true);

	let offset = 44;
	for (let frame = 0; frame < frameCount; frame += 1) {
		for (let channel = 0; channel < channelCount; channel += 1) {
			const value = source[channel][frame] ?? 0;
			const clamped = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
			view.setInt16(offset, Math.round(clamped * 32767), true);
			offset += bytesPerSample;
		}
	}

	return bytes;
}

/** Slices decoded channels to the chosen clip and encodes it as a WAV Blob. */
export function trimChannelsToWav(
	channels: Float32Array[],
	sampleRate: number,
	startMs: number,
	endMs: number,
): TrimmedWav {
	const sliced = sliceChannels(channels, sampleRate, startMs, endMs);
	const bytes = encodePcm16Wav(sliced, sampleRate);
	const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
	const frameCount = sliced.reduce((longest, channel) => Math.max(longest, channel.length), 0);
	return {
		bytes,
		blob: new Blob([buffer], { type: 'audio/wav' }),
		sampleRate,
		channels: Math.max(1, sliced.length),
		durationMs: sampleRate > 0 ? (frameCount / sampleRate) * 1000 : 0,
	};
}

/** Extracts channel buffers from a decoded AudioBuffer without copying them. */
export function channelsFromAudioBuffer(buffer: AudioBuffer): Float32Array[] {
	const channels: Float32Array[] = [];
	for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
		channels.push(buffer.getChannelData(channel));
	}
	return channels;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
	if (typeof window === 'undefined') return null;
	const legacy = (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;
	if (typeof window.AudioContext === 'function') return window.AudioContext;
	return typeof legacy === 'function' ? legacy : null;
}

/**
 * Decodes a recorded Blob in memory so its waveform can be drawn and trimmed.
 * The temporary AudioContext is always closed, including on failure.
 */
export async function decodeAudioBlob(blob: Blob): Promise<AudioBuffer> {
	const Ctor = getAudioContextConstructor();
	if (!Ctor) throw new Error('Web Audio API is not available');
	const context = new Ctor();
	try {
		const data = await blob.arrayBuffer();
		return await new Promise<AudioBuffer>((resolve, reject) => {
			let settled = false;
			const succeed = (buffer: AudioBuffer) => {
				if (settled) return;
				settled = true;
				resolve(buffer);
			};
			const fail = (error: unknown) => {
				if (settled) return;
				settled = true;
				reject(error instanceof Error ? error : new Error('Audio decoding failed'));
			};
			try {
				// Older Safari only supports the callback form, so support both.
				const maybePromise = context.decodeAudioData(data, succeed, fail) as Promise<AudioBuffer> | undefined;
				if (maybePromise && typeof maybePromise.then === 'function') {
					void maybePromise.then(succeed, fail);
				}
			} catch (error) {
				fail(error);
			}
		});
	} finally {
		void context.close().catch(() => undefined);
	}
}
