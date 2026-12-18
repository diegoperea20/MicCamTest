import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '../../data/site';
import type { MediaErrorCode } from '../../i18n/errors';
import { buildRecordingFileName } from './format';
import {
	describeMimeType,
	extensionForMimeType,
	pickSupportedMimeType,
	type RecordingKind,
} from './formats';
import { stopStream } from './stream';
import { useBeforeUnload } from './useBeforeUnload';

export type RecorderPhase = 'idle' | 'recording' | 'paused' | 'stopping' | 'ready' | 'error';

export interface RecordingResult {
	url: string;
	blob: Blob;
	mimeType: string;
	extension: string;
	formatLabel: string;
	durationMs: number;
	size: number;
	fileName: string;
}

function createRecorder(stream: MediaStream, kind: RecordingKind): { recorder: MediaRecorder; mimeType: string } {
	if (typeof MediaRecorder === 'undefined') {
		const error = new Error('MediaRecorder is not available');
		error.name = 'NotSupportedError';
		throw error;
	}

	const preferred = pickSupportedMimeType(kind);
	if (preferred) {
		try {
			return { recorder: new MediaRecorder(stream, { mimeType: preferred }), mimeType: preferred };
		} catch {
			// Fall through to the browser's default container.
		}
	}

	return { recorder: new MediaRecorder(stream), mimeType: '' };
}

/**
 * Shared MediaRecorder state machine for the voice and video recorders.
 * Keeps chunks in memory only, releases the stream after finalising and
 * revokes the preview URL when discarded.
 */
export function useRecorder(locale: Locale, kind: RecordingKind, filePrefix: string) {
	const [phase, setPhase] = useState<RecorderPhase>('idle');
	const [elapsedMs, setElapsedMs] = useState(0);
	const [result, setResult] = useState<RecordingResult | null>(null);
	const [errorCode, setErrorCode] = useState<MediaErrorCode | null>(null);

	const recorderRef = useRef<MediaRecorder | null>(null);
	const streamRef = useRef<MediaStream | null>(null);
	const chunksRef = useRef<Blob[]>([]);
	const timerRef = useRef<number | null>(null);
	const accumulatedRef = useRef(0);
	const segmentStartRef = useRef(0);
	const resultUrlRef = useRef<string | null>(null);
	const failedRef = useRef(false);
	const elapsedRef = useRef(0);

	const updatePhase = useCallback((next: RecorderPhase) => {
		setPhase(next);
	}, []);

	const clearTimer = useCallback(() => {
		if (timerRef.current !== null) {
			window.clearInterval(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	const startTimer = useCallback(() => {
		clearTimer();
		timerRef.current = window.setInterval(() => {
			const recorder = recorderRef.current;
			if (recorder && recorder.state === 'recording') {
				const current = accumulatedRef.current + (performance.now() - segmentStartRef.current);
				elapsedRef.current = current;
				setElapsedMs(current);
			}
		}, 200);
	}, [clearTimer]);

	const revokeResult = useCallback(() => {
		if (resultUrlRef.current) {
			URL.revokeObjectURL(resultUrlRef.current);
			resultUrlRef.current = null;
		}
	}, []);

	const releaseStream = useCallback(() => {
		stopStream(streamRef.current);
		streamRef.current = null;
	}, []);

	const finalize = useCallback(
		(recorder: MediaRecorder, chosenMime: string, durationMs: number) => {
			clearTimer();
			releaseStream();

			if (failedRef.current) return;

			const mimeType = (recorder.mimeType || chosenMime || (kind === 'audio' ? 'audio/webm' : 'video/webm')).trim();
			const chunks = chunksRef.current;
			chunksRef.current = [];
			const blob = new Blob(chunks, { type: mimeType });

			if (blob.size === 0) {
				updatePhase('error');
				setErrorCode('recorder-failed');
				return;
			}

			revokeResult();
			const url = URL.createObjectURL(blob);
			resultUrlRef.current = url;
			const extension = extensionForMimeType(mimeType, kind);
			setElapsedMs(durationMs);
			setResult({
				url,
				blob,
				mimeType,
				extension,
				formatLabel: describeMimeType(mimeType, kind) ?? mimeType,
				durationMs,
				size: blob.size,
				fileName: buildRecordingFileName(filePrefix, extension),
			});
			updatePhase('ready');
		},
		[clearTimer, filePrefix, kind, releaseStream, revokeResult, updatePhase],
	);

	const fail = useCallback(
		(code: MediaErrorCode) => {
			failedRef.current = true;
			clearTimer();
			const recorder = recorderRef.current;
			if (recorder) {
				recorder.ondataavailable = null;
				recorder.onstop = null;
				recorder.onerror = null;
				try {
					if (recorder.state !== 'inactive') recorder.stop();
				} catch {
					// Ignore cleanup failure.
				}
			}
			recorderRef.current = null;
			chunksRef.current = [];
			releaseStream();
			setErrorCode(code);
			updatePhase('error');
		},
		[clearTimer, releaseStream, updatePhase],
	);

	const start = useCallback(
		(stream: MediaStream): boolean => {
			clearTimer();
			releaseStream();
			revokeResult();
			setResult(null);
			setErrorCode(null);
			setElapsedMs(0);
			failedRef.current = false;
			accumulatedRef.current = 0;
			chunksRef.current = [];
			streamRef.current = stream;

			let recorder: MediaRecorder;
			let chosenMime = '';
			try {
				const created = createRecorder(stream, kind);
				recorder = created.recorder;
				chosenMime = created.mimeType;
			} catch (error) {
				const name = typeof error === 'object' && error && 'name' in error ? String(error.name) : '';
				releaseStream();
				setErrorCode(name === 'NotSupportedError' ? 'recorder-unsupported' : 'recorder-failed');
				updatePhase('error');
				return false;
			}

			recorderRef.current = recorder;
			recorder.ondataavailable = (event: BlobEvent) => {
				if (event.data && event.data.size > 0) chunksRef.current.push(event.data);
			};
			recorder.onerror = () => {
				fail('recorder-failed');
			};
			recorder.onstop = () => {
				const finalElapsed = Math.max(0, elapsedRef.current);
				finalize(recorder, chosenMime, finalElapsed);
			};

			try {
				// Timeslice keeps memory bounded and gives browsers regular dataavailable events.
				recorder.start(1000);
			} catch {
				recorderRef.current = null;
				releaseStream();
				setErrorCode('recorder-failed');
				updatePhase('error');
				return false;
			}

			segmentStartRef.current = performance.now();
			elapsedRef.current = 0;
			setElapsedMs(0);
			updatePhase('recording');
			startTimer();
			return true;
		},
		[clearTimer, fail, finalize, kind, releaseStream, revokeResult, startTimer, updatePhase],
	);

	const pause = useCallback(() => {
		const recorder = recorderRef.current;
		if (!recorder || recorder.state !== 'recording') return;
		try {
			recorder.pause();
		} catch {
			return;
		}
		const current = accumulatedRef.current + (performance.now() - segmentStartRef.current);
		accumulatedRef.current = current;
		elapsedRef.current = current;
		clearTimer();
		setElapsedMs(current);
		updatePhase('paused');
	}, [clearTimer, updatePhase]);

	const resume = useCallback(() => {
		const recorder = recorderRef.current;
		if (!recorder || recorder.state !== 'paused') return;
		try {
			recorder.resume();
		} catch {
			return;
		}
		segmentStartRef.current = performance.now();
		startTimer();
		updatePhase('recording');
	}, [startTimer, updatePhase]);

	const stop = useCallback(() => {
		const recorder = recorderRef.current;
		if (!recorder || recorder.state === 'inactive') return;
		if (recorder.state === 'recording') {
			accumulatedRef.current += performance.now() - segmentStartRef.current;
		}
		elapsedRef.current = accumulatedRef.current;
		clearTimer();
		setElapsedMs(accumulatedRef.current);
		updatePhase('stopping');
		try {
			recorder.stop();
		} catch {
			fail('recorder-failed');
		}
	}, [clearTimer, fail, updatePhase]);

	const reset = useCallback(() => {
		clearTimer();
		releaseStream();
		revokeResult();
		recorderRef.current = null;
		chunksRef.current = [];
		accumulatedRef.current = 0;
		elapsedRef.current = 0;
		setResult(null);
		setElapsedMs(0);
		setErrorCode(null);
		updatePhase('idle');
	}, [clearTimer, releaseStream, revokeResult, updatePhase]);

	useEffect(() => {
		return () => {
			clearTimer();
			const recorder = recorderRef.current;
			if (recorder) {
				recorder.ondataavailable = null;
				recorder.onstop = null;
				recorder.onerror = null;
				try {
					if (recorder.state !== 'inactive') recorder.stop();
				} catch {
					// Ignore cleanup failure.
				}
			}
			stopStream(streamRef.current);
			streamRef.current = null;
			if (resultUrlRef.current) {
				URL.revokeObjectURL(resultUrlRef.current);
				resultUrlRef.current = null;
			}
		};
	}, [clearTimer]);

	useBeforeUnload(phase === 'recording' || phase === 'paused' || phase === 'stopping');

	return {
		locale,
		phase,
		elapsedMs,
		result,
		errorCode,
		start,
		pause,
		resume,
		stop,
		reset,
	};
}
