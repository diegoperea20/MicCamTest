import { describe, expect, it } from 'vitest';
import { classifyMediaError, getErrorName, isOverconstrainedError } from './errors';

function domError(name: string): Error {
	const error = new Error(name);
	error.name = name;
	return error;
}

describe('classifyMediaError', () => {
	it('maps permission errors, with a speaker-specific code for output selection', () => {
		expect(classifyMediaError(domError('NotAllowedError'), 'microphone')).toBe('permission-denied');
		expect(classifyMediaError(domError('NotAllowedError'), 'camera')).toBe('permission-denied');
		expect(classifyMediaError(domError('NotAllowedError'), 'speaker')).toBe('sink-not-allowed');
		expect(classifyMediaError(domError('PermissionDeniedError'), 'capture')).toBe('permission-denied');
	});

	it('maps missing devices, including the legacy aliases', () => {
		expect(classifyMediaError(domError('NotFoundError'), 'microphone')).toBe('no-device');
		expect(classifyMediaError(domError('DevicesNotFoundError'), 'camera')).toBe('no-device');
		expect(classifyMediaError(domError('NotFoundError'), 'speaker')).toBe('no-audio-output');
	});

	it('maps busy, overconstrained, aborted and security errors', () => {
		expect(classifyMediaError(domError('NotReadableError'))).toBe('device-busy');
		expect(classifyMediaError(domError('TrackStartError'))).toBe('device-busy');
		expect(classifyMediaError(domError('OverconstrainedError'))).toBe('overconstrained');
		expect(classifyMediaError(domError('ConstraintNotSatisfiedError'))).toBe('overconstrained');
		expect(classifyMediaError(domError('AbortError'), 'microphone')).toBe('aborted');
		expect(classifyMediaError(domError('AbortError'), 'speaker')).toBe('sink-failed');
		expect(classifyMediaError(domError('SecurityError'))).toBe('security');
	});

	it('maps recorder-specific errors', () => {
		expect(classifyMediaError(domError('NotSupportedError'), 'recorder')).toBe('recorder-unsupported');
		expect(classifyMediaError(domError('InvalidStateError'), 'recorder')).toBe('recorder-failed');
		expect(classifyMediaError(domError('TypeError'), 'recorder')).toBe('recorder-failed');
		expect(classifyMediaError(new Error('boom'), 'recorder')).toBe('recorder-failed');
	});

	it('falls back to unknown for anything else', () => {
		expect(classifyMediaError(new Error('boom'))).toBe('unknown');
		expect(classifyMediaError(null)).toBe('unknown');
		expect(classifyMediaError('text')).toBe('unknown');
		expect(getErrorName({ name: 42 })).toBe('');
	});
});

describe('isOverconstrainedError', () => {
	it('recognises both modern and legacy names', () => {
		expect(isOverconstrainedError(domError('OverconstrainedError'))).toBe(true);
		expect(isOverconstrainedError(domError('ConstraintNotSatisfiedError'))).toBe(true);
		expect(isOverconstrainedError(domError('NotFoundError'))).toBe(false);
		expect(isOverconstrainedError(undefined)).toBe(false);
	});
});
