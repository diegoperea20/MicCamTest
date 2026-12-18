import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '../../data/site';
import type { MediaErrorCode } from '../../i18n/errors';
import { TOOLS_UI } from '../../i18n/tools';
import { encodeMp3Blob, type AudioExportFormat } from '../../lib/media/audioExport';
import { canRecord } from '../../lib/media/capabilities';
import { downloadBlob } from '../../lib/media/download';
import { classifyMediaError } from '../../lib/media/errors';
import { formatBytes, formatDuration, formatTimecode, replaceFileExtension } from '../../lib/media/format';
import { dbToPercent, METER_FLOOR_DB } from '../../lib/media/meter';
import { getUserMediaWithFallback, stopStream } from '../../lib/media/stream';
import { useAudioMeter, SILENT_READING, type MeterReading } from '../../lib/media/useAudioMeter';
import { useCapabilities } from '../../lib/media/useCapabilities';
import { useMediaDevices } from '../../lib/media/useMediaDevices';
import { useRecorder } from '../../lib/media/useRecorder';
import {
	channelsFromAudioBuffer,
	decodeAudioBlob,
	extractPeaks,
	isFullSelection,
	moveSelectionEdge,
	sliceChannels,
	trimChannelsToWav,
	type ClipSelection,
} from '../../lib/media/waveform';
import { drawClipWaveform, drawLiveWaveform } from '../../lib/media/waveformCanvas';
import { Icon } from '../Icon';
import {
	capabilityErrorCode,
	DeviceSelect,
	ErrorAlert,
	formatDb,
	LoadingNotice,
	Notice,
	StatusPill,
} from './shared';

interface Props {
	locale: Locale;
}

const MIN_SELECTION_MS = 100;
const WAVEFORM_PEAKS = 320;
const EMPTY_SAMPLES = new Float32Array(0);
const FULL_SELECTION: ClipSelection = { startMs: 0, endMs: 0 };

export default function VoiceRecorder({ locale }: Props) {
	const toolsUi = TOOLS_UI[locale];
	const ui = toolsUi.voice;
	const common = toolsUi.common;
	const micUi = toolsUi.mic;
	const caps = useCapabilities();
	const capError = caps ? capabilityErrorCode(caps, 'record') : null;

	const recorder = useRecorder(locale, 'audio', locale === 'es' ? 'miccamtest-voz' : 'miccamtest-voice');
	const { phase, elapsedMs, result, errorCode } = recorder;

	const isRecording = phase === 'recording';
	const isPaused = phase === 'paused';
	const isStopping = phase === 'stopping';
	const isReady = phase === 'ready';

	const [requesting, setRequesting] = useState(false);
	const [captureError, setCaptureError] = useState<MediaErrorCode | null>(null);
	const [selectedId, setSelectedId] = useState('');
	const [refreshKey, setRefreshKey] = useState(0);
	const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
	const [reading, setReading] = useState<MeterReading>(SILENT_READING);
	const [peakHold, setPeakHold] = useState(METER_FLOOR_DB);
	const [clipping, setClipping] = useState(false);

	// Waveform editor state for the finished recording.
	const [decoding, setDecoding] = useState(false);
	const [decodeFailed, setDecodeFailed] = useState(false);
	const [peaks, setPeaks] = useState<Float32Array | null>(null);
	const [decodedDurationMs, setDecodedDurationMs] = useState(0);
	const [selection, setSelection] = useState<ClipSelection>(FULL_SELECTION);
	const [playheadMs, setPlayheadMs] = useState(0);
	const [isPlaying, setIsPlaying] = useState(false);
	const [savedFeedback, setSavedFeedback] = useState(false);
	const [saveError, setSaveError] = useState(false);
	const [formatChoice, setFormatChoice] = useState<AudioExportFormat>('original');
	const [exporting, setExporting] = useState(false);

	const { devices, loaded } = useMediaDevices('audioinput', refreshKey);

	const streamRef = useRef<MediaStream | null>(null);
	const captureTokenRef = useRef(0);
	const clipTimerRef = useRef<number | null>(null);
	const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
	const liveSamplesRef = useRef<Float32Array>(EMPTY_SAMPLES);

	// Editor refs mirror state so pointer, keyboard and rAF handlers never read stale values.
	const clipCanvasRef = useRef<HTMLCanvasElement | null>(null);
	const trackRef = useRef<HTMLDivElement | null>(null);
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const channelsRef = useRef<Float32Array[]>([]);
	const sampleRateRef = useRef(0);
	const durationMsRef = useRef(0);
	const peaksRef = useRef<Float32Array | null>(null);
	const selectionRef = useRef<ClipSelection>(FULL_SELECTION);
	const playheadRef = useRef(0);
	const playheadTickRef = useRef(0);
	const isPlayingRef = useRef(false);
	const rafRef = useRef(0);
	const decodeTokenRef = useRef(0);
	const draggingEdgeRef = useRef<'start' | 'end' | null>(null);
	const savedTimerRef = useRef<number | null>(null);
	const exportTokenRef = useRef(0);

	const clearClipTimer = useCallback(() => {
		if (clipTimerRef.current !== null) {
			window.clearTimeout(clipTimerRef.current);
			clipTimerRef.current = null;
		}
	}, []);

	const resetMeter = useCallback(() => {
		setReading(SILENT_READING);
		setPeakHold(METER_FLOOR_DB);
		setClipping(false);
		clearClipTimer();
	}, [clearClipTimer]);

	const stopLoop = useCallback(() => {
		if (rafRef.current) {
			cancelAnimationFrame(rafRef.current);
			rafRef.current = 0;
		}
	}, []);

	const drawClip = useCallback(() => {
		const canvas = clipCanvasRef.current;
		const currentPeaks = peaksRef.current;
		const duration = durationMsRef.current;
		if (!canvas || !currentPeaks || duration <= 0) return;
		drawClipWaveform(canvas, currentPeaks, duration, selectionRef.current, playheadRef.current);
	}, []);

	const syncPlayheadText = useCallback((milliseconds: number) => {
		const rounded = Math.round(Math.max(0, milliseconds) / 100) * 100;
		playheadTickRef.current = rounded;
		setPlayheadMs(rounded);
	}, []);

	const seekAudioTo = useCallback((milliseconds: number) => {
		const audio = audioRef.current;
		if (!audio) return;
		try {
			if (audio.readyState >= 1) audio.currentTime = Math.max(0, milliseconds) / 1000;
		} catch {
			// Ignore seek failures; playback still starts from the browser's position.
		}
	}, []);

	const pausePlayback = useCallback(
		(resetToStart: boolean) => {
			const audio = audioRef.current;
			stopLoop();
			isPlayingRef.current = false;
			setIsPlaying(false);
			if (audio) audio.pause();
			const { startMs } = selectionRef.current;
			if (resetToStart) {
				seekAudioTo(startMs);
				playheadRef.current = startMs;
				syncPlayheadText(startMs);
			} else {
				const currentMs = audio ? audio.currentTime * 1000 : playheadRef.current;
				const bounded = currentMs >= startMs ? currentMs : startMs;
				playheadRef.current = bounded;
				syncPlayheadText(bounded);
			}
			drawClip();
		},
		[drawClip, seekAudioTo, stopLoop, syncPlayheadText],
	);

	const startPlayback = useCallback(async () => {
		const audio = audioRef.current;
		if (!audio || !peaksRef.current || isPlayingRef.current) return;
		const range = selectionRef.current;
		if (range.endMs - range.startMs < 10) return;

		stopLoop();
		let targetMs = playheadRef.current;
		if (targetMs < range.startMs || targetMs >= range.endMs - 10) targetMs = range.startMs;
		const targetSeconds = targetMs / 1000;

		try {
			if (audio.readyState >= 1) {
				audio.currentTime = targetSeconds;
			} else {
				audio.addEventListener(
					'loadedmetadata',
					() => {
						try {
							audio.currentTime = targetSeconds;
						} catch {
							// Ignore seek failures on older Safari.
						}
					},
					{ once: true },
				);
			}
		} catch {
			// Ignore seek failures and start from the browser's position.
		}

		isPlayingRef.current = true;
		try {
			await audio.play();
		} catch {
			isPlayingRef.current = false;
			setIsPlaying(false);
			return;
		}

		// The user may have paused or discarded the clip while play() was pending.
		if (audioRef.current !== audio || !isPlayingRef.current) {
			audio.pause();
			return;
		}

		setIsPlaying(true);
		playheadRef.current = targetMs;
		syncPlayheadText(targetMs);
		drawClip();

		const step = () => {
			if (!isPlayingRef.current || audioRef.current !== audio) return;
			const currentRange = selectionRef.current;
			const currentMs = audio.currentTime * 1000;
			if (audio.ended || currentMs >= currentRange.endMs - 8) {
				pausePlayback(true);
				return;
			}
			const bounded = Math.min(currentRange.endMs, Math.max(currentRange.startMs, currentMs));
			playheadRef.current = bounded;
			drawClip();
			const rounded = Math.round(bounded / 100) * 100;
			if (rounded !== playheadTickRef.current) {
				playheadTickRef.current = rounded;
				setPlayheadMs(rounded);
			}
			rafRef.current = requestAnimationFrame(step);
		};
		rafRef.current = requestAnimationFrame(step);
	}, [drawClip, pausePlayback, stopLoop, syncPlayheadText]);

	const togglePlayback = useCallback(() => {
		if (isPlayingRef.current) {
			pausePlayback(false);
			return;
		}
		void startPlayback();
	}, [pausePlayback, startPlayback]);

	const applySelection = useCallback(
		(next: ClipSelection) => {
			selectionRef.current = next;
			setSelection(next);
			if (isPlayingRef.current) {
				const currentMs = playheadRef.current;
				if (currentMs < next.startMs || currentMs >= next.endMs) {
					pausePlayback(true);
					return;
				}
				drawClip();
				return;
			}
			playheadRef.current = next.startMs;
			syncPlayheadText(next.startMs);
			drawClip();
		},
		[drawClip, pausePlayback, syncPlayheadText],
	);

	const updateEdge = useCallback(
		(edge: 'start' | 'end', valueMs: number) => {
			const duration = durationMsRef.current;
			if (duration <= 0) return;
			const next = moveSelectionEdge(edge, valueMs, selectionRef.current, duration, MIN_SELECTION_MS);
			applySelection(next);
		},
		[applySelection],
	);

	/**
	 * Decode the finished recording in memory whenever a new result arrives,
	 * then draw its waveform. A fresh token cancels any in-flight decode when
	 * the user records again or leaves the page.
	 */
	useEffect(() => {
		const token = decodeTokenRef.current + 1;
		decodeTokenRef.current = token;
		stopLoop();
		isPlayingRef.current = false;
		setIsPlaying(false);
		const audio = audioRef.current;
		if (audio) audio.pause();
		if (savedTimerRef.current !== null) {
			window.clearTimeout(savedTimerRef.current);
			savedTimerRef.current = null;
		}
		setSavedFeedback(false);
		setSaveError(false);
		setFormatChoice('original');
		setExporting(false);
		exportTokenRef.current += 1;
		setDecoding(false);
		setDecodeFailed(false);
		setPeaks(null);
		peaksRef.current = null;
		channelsRef.current = [];
		sampleRateRef.current = 0;
		durationMsRef.current = 0;
		selectionRef.current = FULL_SELECTION;
		playheadRef.current = 0;
		playheadTickRef.current = 0;
		setSelection(FULL_SELECTION);
		setPlayheadMs(0);
		setDecodedDurationMs(0);

		if (phase !== 'ready' || !result) return;

		const fallbackDuration = Math.max(0, Number.isFinite(result.durationMs) ? result.durationMs : 0);
		durationMsRef.current = fallbackDuration;
		selectionRef.current = { startMs: 0, endMs: fallbackDuration };
		setDecodedDurationMs(fallbackDuration);
		setSelection({ startMs: 0, endMs: fallbackDuration });
		setDecoding(true);

		let cancelled = false;
		void decodeAudioBlob(result.blob)
			.then((buffer) => {
				if (cancelled || token !== decodeTokenRef.current) return;
				const channels = channelsFromAudioBuffer(buffer);
				const bufferDurationMs =
					Number.isFinite(buffer.duration) && buffer.duration > 0 ? buffer.duration * 1000 : fallbackDuration;
				const extracted = extractPeaks(channels, WAVEFORM_PEAKS);

				channelsRef.current = channels;
				sampleRateRef.current = buffer.sampleRate;
				peaksRef.current = extracted;
				durationMsRef.current = bufferDurationMs;
				selectionRef.current = { startMs: 0, endMs: bufferDurationMs };
				playheadRef.current = 0;
				playheadTickRef.current = 0;

				setPeaks(extracted);
				setDecodedDurationMs(bufferDurationMs);
				setSelection({ startMs: 0, endMs: bufferDurationMs });
				setPlayheadMs(0);
				setDecoding(false);
			})
			.catch(() => {
				if (cancelled || token !== decodeTokenRef.current) return;
				setDecoding(false);
				setDecodeFailed(true);
			});

		return () => {
			cancelled = true;
		};
	}, [phase, result, stopLoop]);

	// Redraw the clip waveform when the canvas mounts or its box changes size.
	useEffect(() => {
		if (!peaks) return;
		const canvas = clipCanvasRef.current;
		if (!canvas) return;
		drawClip();
		if (typeof ResizeObserver === 'undefined') {
			window.addEventListener('resize', drawClip);
			return () => window.removeEventListener('resize', drawClip);
		}
		const observer = new ResizeObserver(() => drawClip());
		observer.observe(canvas);
		return () => observer.disconnect();
	}, [peaks, drawClip]);

	const handleReading = useCallback(
		(next: MeterReading) => {
			setReading(next);
			setPeakHold((previous) => Math.max(next.peakDb, Math.max(METER_FLOOR_DB, previous - 0.25)));
			if (next.clipping) {
				setClipping(true);
				clearClipTimer();
				clipTimerRef.current = window.setTimeout(() => {
					setClipping(false);
					clipTimerRef.current = null;
				}, 1400);
			}
		},
		[clearClipTimer],
	);

	useAudioMeter(isRecording ? activeStream : null, handleReading, { active: isRecording });

	// Draw the live input waveform on the dark deck while capturing or paused.
	useEffect(() => {
		const samples = !isReady && (isRecording || isPaused) ? reading.samples : EMPTY_SAMPLES;
		liveSamplesRef.current = samples;
		const canvas = liveCanvasRef.current;
		if (canvas) drawLiveWaveform(canvas, samples);
	}, [reading, isReady, isRecording, isPaused]);

	// The live canvas only mounts outside the ready state; observe it then.
	const showLiveCanvas = caps !== null && !capError && !isReady;
	useEffect(() => {
		if (!showLiveCanvas) return;
		const canvas = liveCanvasRef.current;
		if (!canvas || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(() => drawLiveWaveform(canvas, liveSamplesRef.current));
		observer.observe(canvas);
		return () => observer.disconnect();
	}, [showLiveCanvas]);

	useEffect(() => {
		return () => {
			captureTokenRef.current += 1;
			decodeTokenRef.current += 1;
			exportTokenRef.current += 1;
			stopStream(streamRef.current);
			streamRef.current = null;
			if (clipTimerRef.current !== null) window.clearTimeout(clipTimerRef.current);
			stopLoop();
			isPlayingRef.current = false;
			const audio = audioRef.current;
			if (audio) audio.pause();
			if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
		};
	}, [stopLoop]);

	useEffect(() => {
		if (loaded && selectedId && !devices.some((device) => device.deviceId === selectedId)) {
			setSelectedId('');
		}
	}, [loaded, devices, selectedId]);

	const startRecording = async () => {
		if (!caps || !canRecord(caps)) return;
		const token = captureTokenRef.current + 1;
		captureTokenRef.current = token;

		setRequesting(true);
		setCaptureError(null);
		stopStream(streamRef.current);
		streamRef.current = null;
		setActiveStream(null);
		resetMeter();

		const baseAudio: MediaTrackConstraints = {
			echoCancellation: false,
			noiseSuppression: false,
			autoGainControl: false,
			channelCount: { ideal: 1 },
		};
		const primary: MediaStreamConstraints = {
			audio: selectedId ? { ...baseAudio, deviceId: { exact: selectedId } } : baseAudio,
			video: false,
		};
		const fallback: MediaStreamConstraints = {
			audio: selectedId ? { ...baseAudio, deviceId: { ideal: selectedId } } : true,
			video: false,
		};

		try {
			const stream = await getUserMediaWithFallback(primary, fallback);
			if (token !== captureTokenRef.current) {
				stopStream(stream);
				return;
			}
			streamRef.current = stream;
			setActiveStream(stream);
			setRefreshKey((value) => value + 1);
			const started = recorder.start(stream);
			if (!started) {
				stopStream(stream);
				streamRef.current = null;
				setActiveStream(null);
			}
			setRequesting(false);
		} catch (error) {
			if (token !== captureTokenRef.current) return;
			setCaptureError(classifyMediaError(error, 'microphone'));
			setRequesting(false);
			streamRef.current = null;
			setActiveStream(null);
		}
	};

	const handleNewRecording = () => {
		captureTokenRef.current += 1;
		decodeTokenRef.current += 1;
		exportTokenRef.current += 1;
		setExporting(false);
		stopLoop();
		isPlayingRef.current = false;
		const audio = audioRef.current;
		if (audio) audio.pause();
		if (savedTimerRef.current !== null) {
			window.clearTimeout(savedTimerRef.current);
			savedTimerRef.current = null;
		}
		stopStream(streamRef.current);
		streamRef.current = null;
		setActiveStream(null);
		setCaptureError(null);
		resetMeter();
		recorder.reset();
	};

	const handleSave = async () => {
		if (!result || phase !== 'ready' || decoding || exporting) return;
		setSaveError(false);
		const token = exportTokenRef.current + 1;
		exportTokenRef.current = token;
		try {
			const duration = durationMsRef.current;
			const full = isFullSelection(selectionRef.current, duration, 1);
			const canUseDecoded =
				!decodeFailed &&
				peaksRef.current !== null &&
				channelsRef.current.length > 0 &&
				sampleRateRef.current > 0;
			const format: AudioExportFormat = !canUseDecoded
				? 'original'
				: formatChoice === 'original'
					? full
						? 'original'
						: 'wav'
					: formatChoice;

			let blob: Blob;
			let fileName: string;

			if (format === 'original' || !canUseDecoded) {
				blob = result.blob;
				fileName = result.fileName;
			} else if (format === 'wav') {
				const trimmed = trimChannelsToWav(
					channelsRef.current,
					sampleRateRef.current,
					selectionRef.current.startMs,
					selectionRef.current.endMs,
				);
				if (trimmed.bytes.byteLength <= 44) throw new Error('Empty trimmed clip');
				blob = trimmed.blob;
				fileName = replaceFileExtension(result.fileName, 'wav');
			} else {
				setExporting(true);
				const sliced = sliceChannels(
					channelsRef.current,
					sampleRateRef.current,
					selectionRef.current.startMs,
					selectionRef.current.endMs,
				);
				const frameCount = sliced.reduce((longest, channel) => Math.max(longest, channel.length), 0);
				if (frameCount === 0) throw new Error('Empty trimmed clip');
				blob = await encodeMp3Blob(sliced, sampleRateRef.current);
				if (token !== exportTokenRef.current) return;
				fileName = replaceFileExtension(result.fileName, 'mp3');
			}

			if (token !== exportTokenRef.current) return;
			downloadBlob(blob, fileName);
			if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
			setSavedFeedback(true);
			savedTimerRef.current = window.setTimeout(() => {
				savedTimerRef.current = null;
				setSavedFeedback(false);
			}, 2800);
		} catch {
			if (token === exportTokenRef.current) setSaveError(true);
		} finally {
			if (token === exportTokenRef.current) setExporting(false);
		}
	};

	const edgeFromClientX = (clientX: number): number | null => {
		const track = trackRef.current;
		if (!track) return null;
		const rect = track.getBoundingClientRect();
		if (rect.width <= 0) return null;
		const fraction = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
		return fraction * durationMsRef.current;
	};

	const handlePointerDown = (edge: 'start' | 'end', event: PointerEvent) => {
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		const target = event.currentTarget as HTMLDivElement;
		if (!peaksRef.current) return;
		event.preventDefault();
		draggingEdgeRef.current = edge;
		try {
			target.setPointerCapture(event.pointerId);
		} catch {
			// Pointer capture is an enhancement; moves still work over the handle.
		}
		target.focus();
	};

	const handlePointerMove = (edge: 'start' | 'end', event: PointerEvent) => {
		if (draggingEdgeRef.current !== edge) return;
		const valueMs = edgeFromClientX(event.clientX);
		if (valueMs === null) return;
		updateEdge(edge, valueMs);
	};

	const handlePointerEnd = (edge: 'start' | 'end', event: PointerEvent) => {
		const target = event.currentTarget as HTMLDivElement;
		if (draggingEdgeRef.current === edge) draggingEdgeRef.current = null;
		try {
			if (target.hasPointerCapture(event.pointerId)) {
				target.releasePointerCapture(event.pointerId);
			}
		} catch {
			// Ignore release failures.
		}
	};

	const handleHandleKeyDown = (edge: 'start' | 'end', event: KeyboardEvent) => {
		const duration = durationMsRef.current;
		if (duration <= 0) return;
		const current = edge === 'start' ? selectionRef.current.startMs : selectionRef.current.endMs;
		const step = event.shiftKey ? 500 : 100;
		let target: number | null = null;
		switch (event.key) {
			case 'ArrowLeft':
			case 'ArrowDown':
				target = current - step;
				break;
			case 'ArrowRight':
			case 'ArrowUp':
				target = current + step;
				break;
			case 'PageDown':
				target = current - 1000;
				break;
			case 'PageUp':
				target = current + 1000;
				break;
			case 'Home':
				target = 0;
				break;
			case 'End':
				target = duration;
				break;
			default:
				return;
		}
		event.preventDefault();
		updateEdge(edge, target);
	};

	const effectiveError = captureError ?? errorCode ?? capError;
	const failed = Boolean(effectiveError) && !isRecording && !isPaused && !isReady;
	const isBusy = requesting || isStopping;

	const statusLabel = requesting
		? ui.requesting
		: isRecording
			? ui.statusRecording
			: isPaused
				? ui.statusPaused
				: isStopping
					? ui.statusStopping
					: isReady
						? ui.statusReady
						: failed
							? ui.statusError
							: ui.statusIdle;
	const statusTone = isRecording
		? 'live'
		: isPaused
			? 'warn'
			: isReady
				? 'good'
				: failed
					? 'warn'
					: 'neutral';

	const heading = isReady
		? ui.playbackTitle
		: isPaused
			? ui.statusPaused
			: isRecording
				? ui.statusRecording
				: isStopping
					? ui.statusStopping
					: ui.idleTitle;
	const description = isReady
		? ui.playbackHint
		: isPaused
			? ui.pausedHint
			: isRecording
				? ui.recordingHint
				: isStopping
					? ui.statusStopping
					: ui.idleBody;
	const deviceLocked = phase !== 'idle' && phase !== 'error';

	const totalDurationMs = decodedDurationMs > 0 ? decodedDurationMs : (result?.durationMs ?? 0);
	const startFraction = totalDurationMs > 0 ? Math.max(0, Math.min(1, selection.startMs / totalDurationMs)) : 0;
	const endFraction = totalDurationMs > 0 ? Math.max(startFraction, Math.min(1, selection.endMs / totalDurationMs)) : 1;
	const canEncode =
		!decodeFailed && Boolean(peaks) && channelsRef.current.length > 0 && sampleRateRef.current > 0;
	const fullSelection = isFullSelection(selection, totalDurationMs, 1);
	const effectiveFormat: AudioExportFormat = !canEncode
		? 'original'
		: formatChoice === 'original'
			? fullSelection
				? 'original'
				: 'wav'
			: formatChoice;
	const formatOptions: AudioExportFormat[] = fullSelection ? ['original', 'wav', 'mp3'] : ['wav', 'mp3'];
	const outputName = result
		? effectiveFormat === 'original'
			? result.fileName
			: replaceFileExtension(result.fileName, effectiveFormat)
		: '';
	const outputFormat = result
		? effectiveFormat === 'wav'
			? ui.trimmedFormat
			: effectiveFormat === 'mp3'
				? ui.mp3Format
				: `${ui.fullClip} · ${result.formatLabel}`
		: '';
	const liveDb = isRecording ? reading.db : METER_FLOOR_DB;
	const livePercent = dbToPercent(liveDb);
	const liveBadgeLabel = isRecording
		? ui.recBadge
		: isPaused
			? ui.pausedBadge
			: requesting
				? ui.requesting
				: ui.standbyBadge;

	return (
		<div class="panel p-5 sm:p-7">
			<div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
				<div class="min-w-0">
					<div role="status" aria-live="polite">
						<StatusPill active={isRecording || isPaused} tone={statusTone}>
							{statusLabel}
						</StatusPill>
					</div>
					<h2 class="mt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">{heading}</h2>
					<p class="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
				</div>

				<div class="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-line bg-surface-2/60 px-4 py-3">
					<span
						class={`h-2.5 w-2.5 shrink-0 rounded-full ${isRecording ? 'rec-dot bg-red-500' : isPaused ? 'bg-amber-500' : isReady ? 'bg-emerald-500' : 'bg-muted/50'}`}
						aria-hidden="true"
					/>
					<span class="font-mono text-2xl font-bold tabular-nums leading-none tracking-tight text-ink">
						{formatDuration(elapsedMs)}
					</span>
				</div>
			</div>

			{caps === null ? (
				<div class="mt-5">
					<LoadingNotice locale={locale} />
				</div>
			) : capError ? (
				<div class="mt-5">
					<ErrorAlert code={capError} locale={locale} />
				</div>
			) : (
				<>
					{!isReady && (
						<div class="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
							<DeviceSelect
								id="voice-device"
								label={ui.deviceLabel}
								value={selectedId}
								onChange={setSelectedId}
								devices={devices}
								loaded={loaded}
								locale={locale}
								defaultLabel={ui.defaultDevice}
								hint={ui.deviceHint}
								disabled={deviceLocked || isBusy}
								emptyMessage={deviceLocked ? undefined : ui.noDevices}
							/>

							<div class="flex flex-wrap gap-2 sm:justify-end">
								{isRecording && (
									<>
										<button type="button" class="btn btn-secondary" onClick={recorder.pause}>
											<Icon name="pause" class="h-4 w-4" />
											{ui.pause}
										</button>
										<button type="button" class="btn btn-danger" onClick={recorder.stop}>
											<Icon name="stop" class="h-4 w-4" />
											{ui.stop}
										</button>
									</>
								)}

								{isPaused && (
									<>
										<button type="button" class="btn btn-primary" onClick={recorder.resume}>
											<Icon name="play" class="h-4 w-4" />
											{ui.resume}
										</button>
										<button type="button" class="btn btn-danger" onClick={recorder.stop}>
											<Icon name="stop" class="h-4 w-4" />
											{ui.stop}
										</button>
									</>
								)}

								{isStopping && (
									<button type="button" class="btn btn-primary" disabled>
										<span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" aria-hidden="true" />
										{ui.statusStopping}
									</button>
								)}

								{!isRecording && !isPaused && !isStopping && (
									<button
										type="button"
										class="btn btn-primary w-full sm:w-auto"
										disabled={isBusy}
										onClick={() => {
											void startRecording();
										}}
									>
										{requesting ? (
											<span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" aria-hidden="true" />
										) : (
											<span class="h-2.5 w-2.5 rounded-full bg-current" aria-hidden="true" />
										)}
										{requesting ? ui.requesting : ui.start}
									</button>
								)}
							</div>
						</div>
					)}

					{effectiveError && (
						<div class="mt-5">
							<ErrorAlert code={effectiveError} locale={locale} />
						</div>
					)}

					{isReady && result ? (
						<div class="mt-6 space-y-4">
							{decodeFailed ? (
								<div class="panel-soft space-y-4 p-4 sm:p-5">
									<Notice variant="warn">{ui.decodeError}</Notice>
									<audio
										controls
										preload="metadata"
										src={result.url}
										class="w-full"
										aria-label={ui.playbackTitle}
									/>
									<div class="flex flex-col gap-2 sm:flex-row sm:items-center">
										<button type="button" class="btn btn-primary" onClick={() => { void handleSave(); }}>
											<Icon name="download" class="h-4 w-4" />
											{ui.save}
										</button>
										<button type="button" class="btn btn-secondary" onClick={handleNewRecording}>
											<Icon name="refresh" class="h-4 w-4" />
											{ui.newRecording}
										</button>
									</div>
								</div>
							) : (
								<div class="media-deck p-4 sm:p-6">
									<div class="flex items-center justify-between gap-3">
										<div class="flex min-w-0 items-baseline gap-2">
											<span class="font-mono text-2xl font-bold leading-none tracking-tight text-white tabular-nums sm:text-3xl">
												{formatTimecode(playheadMs)}
											</span>
											<span class="font-mono text-xs font-semibold text-zinc-400 sm:text-sm">
												/ {formatTimecode(totalDurationMs)}
											</span>
										</div>
										<button
											type="button"
											class="deck-icon-btn"
											aria-label={ui.newRecording}
											title={ui.newRecording}
											onClick={handleNewRecording}
										>
											<Icon name="x" class="h-4 w-4" />
										</button>
									</div>

									{decoding ? (
										<div class="mt-5 flex h-40 flex-col items-center justify-center gap-3 rounded-2xl bg-black/45 ring-1 ring-inset ring-white/10 sm:h-52">
											<span
												class="h-5 w-5 animate-spin rounded-full border-2 border-zinc-400/25 border-t-zinc-200"
												aria-hidden="true"
											/>
											<p class="text-sm font-semibold text-zinc-300/85" role="status">
												{ui.decoding}
											</p>
										</div>
									) : (
										<>
											<div class="relative mx-5 mt-5">
												<div
													ref={trackRef}
													class="relative h-40 rounded-2xl bg-black/45 ring-1 ring-inset ring-white/10 sm:h-52"
													role="group"
													aria-label={micUi.waveformTitle}
												>
													<canvas ref={clipCanvasRef} class="absolute inset-0 h-full w-full" aria-hidden="true" />

													<div
														class="pointer-events-none absolute inset-y-0 border-x border-white/20 bg-white/[0.045]"
														style={{
															left: `${(startFraction * 100).toFixed(3)}%`,
															width: `${((endFraction - startFraction) * 100).toFixed(3)}%`,
														}}
														aria-hidden="true"
													/>

													<div
														role="slider"
														tabIndex={0}
														class="deck-handle"
														style={{ left: `${(startFraction * 100).toFixed(3)}%` }}
														aria-label={ui.trimStartAria}
														aria-orientation="horizontal"
														aria-valuemin={0}
														aria-valuemax={Math.round(totalDurationMs)}
														aria-valuenow={Math.round(selection.startMs)}
														aria-valuetext={formatTimecode(selection.startMs)}
														onPointerDown={(event) => handlePointerDown('start', event)}
														onPointerMove={(event) => handlePointerMove('start', event)}
														onPointerUp={(event) => handlePointerEnd('start', event)}
														onPointerCancel={(event) => handlePointerEnd('start', event)}
														onLostPointerCapture={() => {
															if (draggingEdgeRef.current === 'start') draggingEdgeRef.current = null;
														}}
														onKeyDown={(event) => handleHandleKeyDown('start', event)}
													>
														<span class="deck-handle-pill" aria-hidden="true">
															<span class="deck-grip">
																<span class="deck-grip-dot" />
																<span class="deck-grip-dot" />
																<span class="deck-grip-dot" />
															</span>
														</span>
													</div>

													<div
														role="slider"
														tabIndex={0}
														class="deck-handle"
														style={{ left: `${(endFraction * 100).toFixed(3)}%` }}
														aria-label={ui.trimEndAria}
														aria-orientation="horizontal"
														aria-valuemin={0}
														aria-valuemax={Math.round(totalDurationMs)}
														aria-valuenow={Math.round(selection.endMs)}
														aria-valuetext={formatTimecode(selection.endMs)}
														onPointerDown={(event) => handlePointerDown('end', event)}
														onPointerMove={(event) => handlePointerMove('end', event)}
														onPointerUp={(event) => handlePointerEnd('end', event)}
														onPointerCancel={(event) => handlePointerEnd('end', event)}
														onLostPointerCapture={() => {
															if (draggingEdgeRef.current === 'end') draggingEdgeRef.current = null;
														}}
														onKeyDown={(event) => handleHandleKeyDown('end', event)}
													>
														<span class="deck-handle-pill" aria-hidden="true">
															<span class="deck-grip">
																<span class="deck-grip-dot" />
																<span class="deck-grip-dot" />
																<span class="deck-grip-dot" />
															</span>
														</span>
													</div>
												</div>
											</div>

											<div class="mx-5 mt-2.5 flex items-center justify-between font-mono text-[0.7rem] font-semibold tabular-nums text-zinc-200/80">
												<span>{formatTimecode(selection.startMs)}</span>
												<span class="text-zinc-500">{formatTimecode(selection.endMs)}</span>
											</div>

											<div class="mt-5 flex flex-wrap items-center gap-4">
												<button
													type="button"
													class="deck-round-btn"
													aria-label={isPlaying ? ui.pauseAria : ui.playAria}
													title={isPlaying ? ui.pauseAria : ui.playAria}
													onClick={togglePlayback}
												>
													<Icon name={isPlaying ? 'pause' : 'play'} class="h-5 w-5" />
												</button>

												<div class="min-w-0 flex-1">
													<p class="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-zinc-400/80">
														{ui.selectionLabel}
													</p>
													<p class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-sm font-semibold text-zinc-100">
														<span>
															{formatTimecode(selection.startMs)} <span class="text-zinc-500">→</span>{' '}
															{formatTimecode(selection.endMs)}
														</span>
														<span class="rounded-full bg-white/10 px-2 py-0.5 text-[0.68rem] text-zinc-100 ring-1 ring-white/20">
															{formatTimecode(selection.endMs - selection.startMs)}
														</span>
													</p>
												</div>

												<button
													type="button"
													class="deck-save-btn w-full sm:w-auto"
													disabled={decoding || exporting}
													onClick={() => {
														void handleSave();
													}}
												>
													{exporting ? (
														<span
															class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70"
															aria-hidden="true"
														/>
													) : (
														<Icon name="download" class="h-4 w-4" />
													)}
													{exporting ? ui.encodingMp3 : ui.save}
												</button>
											</div>

											<p class="mt-4 flex items-start gap-2 text-[0.7rem] leading-relaxed text-zinc-400/80">
												<Icon name="info" class="mt-0.5 h-3.5 w-3.5 shrink-0" />
												<span>{ui.trimHint}</span>
											</p>
										</>
									)}

									<audio ref={audioRef} src={result.url} preload="auto" class="hidden" aria-hidden="true" />
								</div>
							)}

							{savedFeedback && (
								<p
									class="flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-good-soft px-4 py-3 text-sm font-semibold text-good"
									role="status"
									aria-live="polite"
								>
									<Icon name="check" class="h-4 w-4 shrink-0" />
									{ui.saved}
								</p>
							)}
							{saveError && (
								<p
									class="flex items-center gap-2 rounded-2xl border border-red-500/25 bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
									role="alert"
								>
									<Icon name="alert-circle" class="h-4 w-4 shrink-0" />
									{ui.saveError}
								</p>
							)}

							<div class="rounded-2xl border border-line bg-surface-2/50 p-4 sm:p-5">
								<div class="flex flex-wrap items-center justify-between gap-3">
									<div class="min-w-0">
										<p class="field-label mb-0">{ui.outputLabel}</p>
										<p class="mt-1 break-all font-mono text-xs font-semibold text-ink">{outputName}</p>
									</div>
									<span class="chip border-brand-border bg-brand-soft text-brand">{outputFormat}</span>
								</div>
								{canEncode && (
									<div
										class="mt-4 border-t border-line/70 pt-4"
										role="radiogroup"
										aria-labelledby="voice-format-label"
										aria-describedby="voice-format-hint"
									>
										<p id="voice-format-label" class="field-label mb-0">
											{ui.outputFormatLabel}
										</p>
										<div class="mt-2.5 flex flex-wrap gap-2">
											{formatOptions.map((option) => {
												const checked = effectiveFormat === option;
												return (
													<label
														key={option}
														class={`inline-flex min-h-9 cursor-pointer select-none items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
															checked
																? 'border-brand bg-brand-soft text-brand'
																: 'border-line bg-surface text-muted hover:border-brand-border hover:text-ink'
														} ${exporting ? 'cursor-not-allowed opacity-55' : ''}`}
													>
														<input
															type="radio"
															name="voice-output-format"
															value={option}
															checked={checked}
															disabled={exporting}
															onChange={() => {
																setFormatChoice(option);
																setSaveError(false);
															}}
															class="h-3.5 w-3.5 accent-current"
														/>
														{option === 'original'
															? `${ui.originalOption} (${result.formatLabel})`
															: option === 'wav'
																? ui.wavOption
																: ui.mp3Option}
													</label>
												);
											})}
										</div>
										<p id="voice-format-hint" class="mt-2.5 text-xs leading-relaxed text-muted">
											{fullSelection ? ui.formatHint : ui.formatHintTrimmed}
										</p>
									</div>
								)}
							</div>

							<dl class="grid gap-3 sm:grid-cols-3">
								<div class="panel-soft p-4">
									<dt class="field-label">{common.format}</dt>
									<dd class="text-sm font-bold text-ink">{result.formatLabel}</dd>
								</div>
								<div class="panel-soft p-4">
									<dt class="field-label">{common.duration}</dt>
									<dd class="font-mono text-sm font-bold text-ink">{formatDuration(result.durationMs)}</dd>
								</div>
								<div class="panel-soft p-4">
									<dt class="field-label">{common.size}</dt>
									<dd class="font-mono text-sm font-bold text-ink">{formatBytes(result.size, locale)}</dd>
								</div>
							</dl>

							<p class="flex items-start gap-2 text-xs leading-relaxed text-muted">
								<Icon name="shield-check" class="mt-0.5 h-4 w-4 shrink-0 text-good" />
								<span>{ui.privacyNote}</span>
							</p>
						</div>
					) : (
						<>
							<div class="media-deck mt-6 p-4 sm:p-6">
								<div class="flex flex-wrap items-center justify-between gap-3">
									<span
										class={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] ${
											isRecording
												? 'border-red-400/30 bg-red-500/15 text-red-200'
												: isPaused
													? 'border-amber-300/30 bg-amber-400/10 text-amber-100'
													: 'border-white/10 bg-white/[0.04] text-zinc-400'
										}`}
									>
										<span
											class={`h-1.5 w-1.5 rounded-full ${
												isRecording ? 'rec-dot bg-red-400' : isPaused ? 'bg-amber-300' : 'bg-zinc-500'
											}`}
											aria-hidden="true"
										/>
										{liveBadgeLabel}
									</span>
									<span class="font-mono text-2xl font-bold leading-none tracking-tight text-white tabular-nums sm:text-3xl">
										{formatTimecode(elapsedMs)}
									</span>
								</div>

								<div class="relative mt-5 h-36 overflow-hidden rounded-2xl bg-black/45 ring-1 ring-inset ring-white/10 sm:h-44">
									<canvas ref={liveCanvasRef} class="h-full w-full" aria-hidden="true" />

									{!isRecording && !isPaused && (
										<div class="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-6 text-center">
											<span class="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06] text-zinc-200 ring-1 ring-white/15">
												<Icon name="mic" class="h-5 w-5" />
											</span>
											<p class="text-sm font-semibold text-zinc-300/85">
												{requesting ? ui.requesting : ui.idleTitle}
											</p>
										</div>
									)}

									{isPaused && (
										<div class="absolute inset-0 flex items-center justify-center bg-black/45">
											<span class="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-amber-100">
												<Icon name="pause" class="h-3.5 w-3.5" />
												{ui.pausedBadge}
											</span>
										</div>
									)}
								</div>

								<div class="mt-5 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
									<div>
										<p class="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-zinc-400/80">
											{ui.meterTitle}
										</p>
										<p class="mt-1 font-mono text-2xl font-bold leading-none tracking-tight text-white sm:text-3xl">
											{formatDb(liveDb)}{' '}
											<span class="text-xs font-semibold text-zinc-400">dBFS</span>
										</p>
									</div>
									<div class="flex flex-wrap items-center gap-3 sm:justify-end">
										<div class="text-right">
											<p class="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-zinc-400/80">
												{micUi.peak}
											</p>
											<p class="mt-1 font-mono text-sm font-bold text-zinc-100">
												{formatDb(isRecording ? peakHold : METER_FLOOR_DB)}{' '}
												<span class="text-[0.65rem] font-medium text-zinc-400/80">dBFS</span>
											</p>
										</div>
										<span
											class={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.65rem] font-bold ${
												clipping
													? 'bg-red-500/20 text-red-200 ring-1 ring-red-400/30'
													: 'bg-white/[0.06] text-zinc-200/85 ring-1 ring-white/10'
											}`}
										>
											<span
												class={`h-1.5 w-1.5 rounded-full ${clipping ? 'bg-red-400' : 'bg-emerald-400'}`}
												aria-hidden="true"
											/>
											{clipping ? micUi.clipping : micUi.clippingOk}
										</span>
									</div>
								</div>

								<div
									class="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-inset ring-white/10"
									role="meter"
									aria-label={ui.meterAria}
									aria-valuemin={-60}
									aria-valuemax={0}
									aria-valuenow={Math.round(liveDb)}
									aria-valuetext={`${formatDb(liveDb)} dBFS`}
								>
									<div
										class="h-full rounded-full bg-gradient-to-r from-zinc-500 via-zinc-100 via-60% to-red-400 transition-[width] duration-75 ease-out"
										style={{ width: `${livePercent.toFixed(1)}%` }}
									/>
								</div>
								<div class="mt-1.5 flex justify-between font-mono text-[0.6rem] text-zinc-500" aria-hidden="true">
									<span>−60</span>
									<span>−48</span>
									<span>−36</span>
									<span>−24</span>
									<span>−12</span>
									<span>0 dBFS</span>
								</div>
							</div>

							{!effectiveError && (
								<p class="mt-5 flex items-start gap-2 rounded-2xl border border-line bg-surface-2/40 p-4 text-xs leading-relaxed text-muted">
									<Icon name="lock" class="mt-0.5 h-4 w-4 shrink-0 text-brand" />
									<span>{ui.privacyNote}</span>
								</p>
							)}
						</>
					)}
				</>
			)}
		</div>
	);
}
