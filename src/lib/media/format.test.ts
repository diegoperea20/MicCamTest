import { describe, expect, it } from 'vitest';
import {
	buildRecordingFileName,
	buildSnapshotFileName,
	formatBytes,
	formatDuration,
	formatTimecode,
	replaceFileExtension,
} from './format';

describe('formatDuration', () => {
	it('formats minutes and seconds', () => {
		expect(formatDuration(0)).toBe('00:00');
		expect(formatDuration(999)).toBe('00:00');
		expect(formatDuration(1000)).toBe('00:01');
		expect(formatDuration(59_999)).toBe('00:59');
		expect(formatDuration(60_000)).toBe('01:00');
		expect(formatDuration(125_400)).toBe('02:05');
	});

	it('adds hours for long recordings', () => {
		expect(formatDuration(3_600_000)).toBe('1:00:00');
		expect(formatDuration(3_661_000)).toBe('1:01:01');
	});

	it('handles invalid and negative input safely', () => {
		expect(formatDuration(-5000)).toBe('00:00');
		expect(formatDuration(Number.NaN)).toBe('00:00');
		expect(formatDuration(Number.POSITIVE_INFINITY)).toBe('00:00');
	});
});

describe('formatBytes', () => {
	it('formats zero and small values in bytes', () => {
		expect(formatBytes(0)).toBe('0 B');
		expect(formatBytes(-10)).toBe('0 B');
		expect(formatBytes(512)).toBe('512 B');
	});

	it('formats kilobytes, megabytes and gigabytes', () => {
		expect(formatBytes(1024, 'en')).toBe('1 KB');
		expect(formatBytes(1536, 'en')).toBe('1.5 KB');
		expect(formatBytes(1024 * 1024, 'en')).toBe('1 MB');
		expect(formatBytes(1024 ** 3, 'en')).toBe('1 GB');
	});

	it('uses locale decimal separators', () => {
		expect(formatBytes(1536, 'es')).toBe('1,5 KB');
		expect(formatBytes(1536, 'en')).toBe('1.5 KB');
	});
});

describe('formatTimecode', () => {
	it('shows tenths of a second for audio editors', () => {
		expect(formatTimecode(0)).toBe('00:00.0');
		expect(formatTimecode(99)).toBe('00:00.0');
		expect(formatTimecode(100)).toBe('00:00.1');
		expect(formatTimecode(1250)).toBe('00:01.2');
		expect(formatTimecode(59_999)).toBe('00:59.9');
		expect(formatTimecode(60_000)).toBe('01:00.0');
		expect(formatTimecode(125_400)).toBe('02:05.4');
	});

	it('adds hours for long recordings and clamps invalid values', () => {
		expect(formatTimecode(3_600_000)).toBe('1:00:00.0');
		expect(formatTimecode(3_661_950)).toBe('1:01:01.9');
		expect(formatTimecode(-500)).toBe('00:00.0');
		expect(formatTimecode(Number.NaN)).toBe('00:00.0');
	});
});

describe('replaceFileExtension', () => {
	it('swaps the extension while keeping the base name', () => {
		expect(replaceFileExtension('miccamtest-voz-20260102-030405.webm', 'wav')).toBe(
			'miccamtest-voz-20260102-030405.wav',
		);
		expect(replaceFileExtension('take.mp4', '.wav')).toBe('take.wav');
		expect(replaceFileExtension('recording', 'wav')).toBe('recording.wav');
	});
});

describe('file names', () => {
	const fixed = new Date(2026, 0, 2, 3, 4, 5);

	it('builds a timestamped recording name with the real extension', () => {
		expect(buildRecordingFileName('miccamtest-voz', 'webm', fixed)).toBe('miccamtest-voz-20260102-030405.webm');
		expect(buildRecordingFileName('miccamtest-video', 'mp4', fixed)).toBe('miccamtest-video-20260102-030405.mp4');
	});

	it('builds PNG snapshot names', () => {
		expect(buildSnapshotFileName(undefined, fixed)).toBe('miccamtest-foto-20260102-030405.png');
		expect(buildSnapshotFileName('miccamtest-photo', fixed)).toBe('miccamtest-photo-20260102-030405.png');
	});
});
