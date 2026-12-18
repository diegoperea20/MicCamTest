import { isOverconstrainedError } from './errors';

function unsupportedError(): Error {
	const error = new Error('getUserMedia is not available');
	error.name = 'NotSupportedError';
	return error;
}

/**
 * Requests media with `primary` constraints. If the browser rejects them as
 * over-constrained and a `fallback` is supplied, retries once with it.
 */
export async function getUserMediaWithFallback(
	primary: MediaStreamConstraints,
	fallback?: MediaStreamConstraints,
): Promise<MediaStream> {
	const mediaDevices =
		typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
	if (!mediaDevices?.getUserMedia) throw unsupportedError();

	try {
		return await mediaDevices.getUserMedia(primary);
	} catch (error) {
		if (fallback && isOverconstrainedError(error)) {
			return mediaDevices.getUserMedia(fallback);
		}
		throw error;
	}
}

/** Stops every track on a stream, ignoring already-ended tracks. */
export function stopStream(stream: MediaStream | null | undefined): void {
	if (!stream) return;
	for (const track of stream.getTracks()) {
		try {
			track.stop();
		} catch {
			// Track was already stopped by the browser.
		}
	}
}
