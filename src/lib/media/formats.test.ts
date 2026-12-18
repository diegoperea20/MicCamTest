import { describe, expect, it } from 'vitest';
import {
	AUDIO_MIME_CANDIDATES,
	describeMimeType,
	extensionForMimeType,
	pickSupportedMimeType,
	VIDEO_MIME_CANDIDATES,
} from './formats';

describe('pickSupportedMimeType', () => {
	it('picks the first supported audio candidate', () => {
		const supported = new Set(['audio/mp4', 'audio/webm']);
		expect(pickSupportedMimeType('audio', (mime) => supported.has(mime))).toBe('audio/mp4');
	});

	it('picks video candidates in priority order', () => {
		expect(pickSupportedMimeType('video', (mime) => mime === 'video/webm;codecs=vp8,opus' || mime === 'video/mp4')).toBe(
			'video/webm;codecs=vp8,opus',
		);
	});

	it('returns null so the browser can choose its default container', () => {
		expect(pickSupportedMimeType('audio', () => false)).toBeNull();
		expect(pickSupportedMimeType('video', () => false)).toBeNull();
	});

	it('checks every candidate as a last resort', () => {
		const firstAudio = AUDIO_MIME_CANDIDATES[0];
		const firstVideo = VIDEO_MIME_CANDIDATES[0];
		expect(pickSupportedMimeType('audio', (mime) => mime === firstAudio)).toBe(firstAudio);
		expect(pickSupportedMimeType('video', (mime) => mime === firstVideo)).toBe(firstVideo);
	});
});

describe('extensionForMimeType', () => {
	it('derives the extension from the real MIME type', () => {
		expect(extensionForMimeType('audio/webm;codecs=opus')).toBe('webm');
		expect(extensionForMimeType('video/webm;codecs=vp9,opus')).toBe('webm');
		expect(extensionForMimeType('audio/mp4;codecs=mp4a.40.2')).toBe('mp4');
		expect(extensionForMimeType('video/mp4')).toBe('mp4');
		expect(extensionForMimeType('audio/ogg;codecs=opus')).toBe('ogg');
		expect(extensionForMimeType('audio/mpeg')).toBe('mp3');
		expect(extensionForMimeType('audio/wav')).toBe('wav');
	});

	it('is case-insensitive and falls back to webm for unknown containers', () => {
		expect(extensionForMimeType('AUDIO/WEBM')).toBe('webm');
		expect(extensionForMimeType('application/octet-stream')).toBe('webm');
		expect(extensionForMimeType('')).toBe('webm');
	});
});

describe('describeMimeType', () => {
	it('describes common audio formats', () => {
		expect(describeMimeType('audio/webm;codecs=opus', 'audio')).toBe('WebM · Opus');
		expect(describeMimeType('audio/ogg;codecs=opus', 'audio')).toBe('Ogg · Opus');
		expect(describeMimeType('audio/mp4;codecs=mp4a.40.2', 'audio')).toBe('MP4 · AAC');
	});

	it('describes common video formats', () => {
		expect(describeMimeType('video/webm;codecs=vp9,opus', 'video')).toBe('WebM · VP9 + Opus');
		expect(describeMimeType('video/webm;codecs=vp8,opus', 'video')).toBe('WebM · VP8 + Opus');
		expect(describeMimeType('video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video')).toBe('MP4 · H.264 + AAC');
		expect(describeMimeType('video/mp4;codecs=avc1.42E01E', 'video')).toBe('MP4 · H.264');
	});

	it('returns null for empty MIME types and preserves unknown ones', () => {
		expect(describeMimeType('   ', 'audio')).toBeNull();
		expect(describeMimeType('audio/x-custom', 'audio')).toBe('audio/x-custom');
	});
});
