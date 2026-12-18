export type RecordingKind = 'audio' | 'video';

export const AUDIO_MIME_CANDIDATES = [
	'audio/webm;codecs=opus',
	'audio/ogg;codecs=opus',
	'audio/mp4;codecs=mp4a.40.2',
	'audio/mp4',
	'audio/webm',
] as const;

export const VIDEO_MIME_CANDIDATES = [
	'video/webm;codecs=vp9,opus',
	'video/webm;codecs=vp8,opus',
	'video/webm',
	'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
	'video/mp4;codecs=avc1.42E01E',
	'video/mp4',
] as const;

export type MimeSupportChecker = (mimeType: string) => boolean;

function browserMimeSupport(mimeType: string): boolean {
	return (
		typeof MediaRecorder !== 'undefined' &&
		typeof MediaRecorder.isTypeSupported === 'function' &&
		MediaRecorder.isTypeSupported(mimeType)
	);
}

/**
 * Returns the first supported explicit MIME type, or null when the browser
 * should be allowed to pick its own default container.
 */
export function pickSupportedMimeType(
	kind: RecordingKind,
	isSupported: MimeSupportChecker = browserMimeSupport,
): string | null {
	const candidates = kind === 'audio' ? AUDIO_MIME_CANDIDATES : VIDEO_MIME_CANDIDATES;
	for (const candidate of candidates) {
		if (isSupported(candidate)) return candidate;
	}
	return null;
}

/** Picks the download extension from the actual MIME type reported by MediaRecorder. */
export function extensionForMimeType(mimeType: string, _kind: RecordingKind = 'audio'): string {
	const normalized = mimeType.toLowerCase();
	if (normalized.includes('webm')) return 'webm';
	if (normalized.includes('mp4')) return 'mp4';
	if (normalized.includes('ogg')) return 'ogg';
	if (normalized.includes('mpeg')) return 'mp3';
	if (normalized.includes('wav')) return 'wav';
	if (normalized.includes('aac')) return 'aac';
	return 'webm';
}

/** Human-readable container/codec label. Returns null for an empty MIME type. */
export function describeMimeType(mimeType: string, kind: RecordingKind): string | null {
	if (!mimeType.trim()) return null;
	const normalized = mimeType.toLowerCase();

	if (normalized.includes('webm')) {
		if (normalized.includes('vp9')) return 'WebM · VP9 + Opus';
		if (normalized.includes('vp8')) return 'WebM · VP8 + Opus';
		if (normalized.includes('opus')) return 'WebM · Opus';
		return 'WebM';
	}

	if (normalized.includes('mp4')) {
		if (kind === 'audio') {
			return normalized.includes('mp4a') || normalized.includes('aac') ? 'MP4 · AAC' : 'MP4';
		}
		const video = normalized.includes('avc1') ? 'H.264' : normalized.includes('hvc1') ? 'HEVC' : '';
		const audio = normalized.includes('mp4a') ? 'AAC' : '';
		if (video && audio) return `MP4 · ${video} + ${audio}`;
		if (video) return `MP4 · ${video}`;
		return 'MP4';
	}

	if (normalized.includes('ogg')) {
		return normalized.includes('opus') ? 'Ogg · Opus' : 'Ogg';
	}

	if (normalized.includes('mpeg')) return 'MP3';
	if (normalized.includes('wav')) return 'WAV';
	if (normalized.includes('aac')) return 'AAC';
	return mimeType.trim();
}
