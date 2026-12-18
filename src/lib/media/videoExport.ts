/** Converts a recorded WebM (or other container) to an MP4 with H.264 + AAC via WebCodecs. */

export interface Mp4ExportOptions {
	onProgress?: (progress: number) => void;
}

/**
 * Transcodes a completed in-memory recording to MP4 using Mediabunny.
 * The library is imported lazily so it is only fetched when a user asks for MP4.
 */
export async function convertToMp4(blob: Blob, options: Mp4ExportOptions = {}): Promise<Blob> {
	const { Input, Output, Conversion, ALL_FORMATS, BlobSource, BufferTarget, Mp4OutputFormat, Quality } =
		await import('mediabunny');

	const input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
	const target = new BufferTarget();
	const output = new Output({
		format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
		target,
	});

	let conversion: Awaited<ReturnType<typeof Conversion.init>>;
	try {
		conversion = await Conversion.init({
			input,
			output,
			video: {
				codec: 'avc',
				quality: new Quality({ bitrate: 3_000_000 }),
			},
			audio: {
				codec: 'aac',
				quality: new Quality({ bitrate: 128_000 }),
			},
			showWarnings: false,
		});
	} catch (error) {
		await output.cancel().catch(() => undefined);
		throw error;
	}

	if (!conversion.isValid) {
		await output.cancel().catch(() => undefined);
		throw new Error('MP4 conversion is not supported in this browser');
	}

	conversion.onProgress = (progress) => {
		if (Number.isFinite(progress)) {
			options.onProgress?.(Math.max(0, Math.min(1, progress)));
		}
	};

	try {
		await conversion.execute();
	} catch (error) {
		await output.cancel().catch(() => undefined);
		throw error;
	}

	const buffer = target.buffer;
	if (!buffer || buffer.byteLength === 0) {
		throw new Error('MP4 conversion produced no data');
	}
	return new Blob([buffer], { type: 'video/mp4' });
}
