import type { MediaErrorCode } from '../../i18n/errors';

export type MediaErrorContext = 'microphone' | 'camera' | 'capture' | 'speaker' | 'recorder' | 'unknown';

export function getErrorName(error: unknown): string {
	if (typeof error === 'object' && error !== null && 'name' in error) {
		const name = (error as { name?: unknown }).name;
		return typeof name === 'string' ? name : '';
	}
	return '';
}

export function isOverconstrainedError(error: unknown): boolean {
	const name = getErrorName(error);
	return name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError';
}

/**
 * Converts any DOMException/unknown thrown by a media API into a stable,
 * translatable error code.
 */
export function classifyMediaError(
	error: unknown,
	context: MediaErrorContext = 'unknown',
): MediaErrorCode {
	const name = getErrorName(error);

	if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
		return context === 'speaker' ? 'sink-not-allowed' : 'permission-denied';
	}

	if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
		return context === 'speaker' ? 'no-audio-output' : 'no-device';
	}

	if (name === 'NotReadableError' || name === 'TrackStartError') {
		return 'device-busy';
	}

	if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
		return 'overconstrained';
	}

	if (name === 'AbortError') {
		return context === 'speaker' ? 'sink-failed' : 'aborted';
	}

	if (name === 'SecurityError') {
		return 'security';
	}

	if (name === 'NotSupportedError') {
		return context === 'recorder' ? 'recorder-unsupported' : 'unsupported';
	}

	if (name === 'InvalidStateError') {
		if (context === 'speaker') return 'sink-failed';
		if (context === 'recorder') return 'recorder-failed';
		return 'unknown';
	}

	if (name === 'TypeError') {
		return context === 'recorder' ? 'recorder-failed' : 'unsupported';
	}

	return context === 'recorder' ? 'recorder-failed' : 'unknown';
}
