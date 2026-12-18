/** Helpers for exporting decoded recordings as WAV or MP3, fully in the browser. */

export type AudioExportFormat = 'original' | 'wav' | 'mp3';

export const MP3_BITRATE_KBPS = 128;

/**
 * LAME accepts MPEG-1/2 sample rates. We keep 16 kHz and above so the 128 kbps
 * bitrate stays valid for every target rate (MPEG-2.5 has a lower bitrate cap).
 */
const MP3_SAMPLE_RATES = [16000, 22050, 24000, 32000, 44100, 48000] as const;

/** Returns a sample rate supported by the MP3 encoder, resampling only when needed. */
export function targetMp3SampleRate(sampleRate: number): number {
	if (!Number.isFinite(sampleRate) || sampleRate <= 0) return 44100;
	if ((MP3_SAMPLE_RATES as readonly number[]).includes(sampleRate)) return sampleRate;
	if (sampleRate >= 48000) return 48000;
	let best: (typeof MP3_SAMPLE_RATES)[number] = MP3_SAMPLE_RATES[0];
	let bestDelta = Math.abs(sampleRate - best);
	for (const candidate of MP3_SAMPLE_RATES) {
		const delta = Math.abs(sampleRate - candidate);
		if (delta < bestDelta) {
			best = candidate;
			bestDelta = delta;
		}
	}
	return best;
}

/** Linear-interpolation resampler used only when the decoded rate is not MP3-compatible. */
export function resampleLinear(channel: Float32Array, inputRate: number, outputRate: number): Float32Array {
	if (
		channel.length === 0 ||
		!Number.isFinite(inputRate) ||
		!Number.isFinite(outputRate) ||
		inputRate <= 0 ||
		outputRate <= 0 ||
		inputRate === outputRate
	) {
		return channel;
	}
	const length = Math.max(1, Math.round((channel.length * outputRate) / inputRate));
	const output = new Float32Array(length);
	const ratio = inputRate / outputRate;
	const lastIndex = channel.length - 1;
	for (let i = 0; i < length; i += 1) {
		const position = i * ratio;
		const leftIndex = Math.min(lastIndex, Math.floor(position));
		const rightIndex = Math.min(lastIndex, leftIndex + 1);
		const fraction = position - leftIndex;
		const left = channel[leftIndex] ?? 0;
		const right = channel[rightIndex] ?? 0;
		output[i] = left + (right - left) * fraction;
	}
	return output;
}

function floatingToPcm16(channels: Float32Array[], frameCount: number): Int16Array[] {
	return channels.map((channel) => {
		const pcm = new Int16Array(frameCount);
		for (let i = 0; i < frameCount; i += 1) {
			const value = channel[i] ?? 0;
			const clamped = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
			pcm[i] = Math.round(clamped < 0 ? clamped * 32768 : clamped * 32767);
		}
		return pcm;
	});
}

/**
 * Encodes mono or stereo float channels as a constant-bitrate MP3 file.
 * The LAME encoder is loaded on demand so it stays out of the initial page bundle.
 */
export async function encodeMp3(
	channels: Float32Array[],
	sampleRate: number,
	bitrateKbps = MP3_BITRATE_KBPS,
): Promise<Uint8Array> {
	if (channels.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
		throw new Error('No audio data to encode');
	}
	const source = channels.slice(0, 2);
	const targetRate = targetMp3SampleRate(sampleRate);
	const resampled = source.map((channel) => resampleLinear(channel, sampleRate, targetRate));
	const frameCount = resampled.reduce((longest, channel) => Math.max(longest, channel.length), 0);
	if (frameCount === 0) throw new Error('No audio data to encode');

	const pcm = floatingToPcm16(resampled, frameCount);
	const { Mp3Encoder } = await import('@breezystack/lamejs');
	const encoder = new Mp3Encoder(pcm.length, targetRate, bitrateKbps);
	const parts: Uint8Array[] = [];
	// LAME works on 1152-sample MPEG frames; batching a few frames keeps calls cheap.
	const blockSize = 1152 * 10;

	const push = (encoded: Uint8Array | Int8Array) => {
		if (encoded.length === 0) return;
		const view = new Uint8Array(encoded.buffer, encoded.byteOffset, encoded.byteLength);
		parts.push(view.slice());
	};

	let blockIndex = 0;
	for (let offset = 0; offset < frameCount; offset += blockSize) {
		const end = Math.min(frameCount, offset + blockSize);
		const left = pcm[0].subarray(offset, end);
		const encoded =
			pcm.length === 1
				? encoder.encodeBuffer(left)
				: encoder.encodeBuffer(left, pcm[1].subarray(offset, end));
		push(encoded);
		// Let the browser paint the spinner/label while longer recordings encode.
		blockIndex += 1;
		if (blockIndex % 8 === 0) {
			await new Promise<void>((resolve) => setTimeout(resolve, 0));
		}
	}
	push(encoder.flush());

	const total = parts.reduce((sum, part) => sum + part.length, 0);
	if (total === 0) throw new Error('MP3 encoding produced no data');
	const bytes = new Uint8Array(total);
	let position = 0;
	for (const part of parts) {
		bytes.set(part, position);
		position += part.length;
	}
	return bytes;
}

/** Encodes the chosen channels as an MP3 Blob suitable for download. */
export async function encodeMp3Blob(
	channels: Float32Array[],
	sampleRate: number,
	bitrateKbps = MP3_BITRATE_KBPS,
): Promise<Blob> {
	const bytes = await encodeMp3(channels, sampleRate, bitrateKbps);
	return new Blob([bytes.buffer as ArrayBuffer], { type: 'audio/mpeg' });
}
