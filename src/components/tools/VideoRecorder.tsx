import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '../../data/site';
import type { MediaErrorCode } from '../../i18n/errors';
import { TOOLS_UI } from '../../i18n/tools';
import { canCapture } from '../../lib/media/capabilities';
import { downloadBlob } from '../../lib/media/download';
import { classifyMediaError } from '../../lib/media/errors';
import { formatBytes, formatDuration, replaceFileExtension } from '../../lib/media/format';
import { getUserMediaWithFallback, stopStream } from '../../lib/media/stream';
import { useCapabilities } from '../../lib/media/useCapabilities';
import { useMediaDevices } from '../../lib/media/useMediaDevices';
import { useRecorder } from '../../lib/media/useRecorder';
import { convertToMp4 } from '../../lib/media/videoExport';
import { Icon } from '../Icon';
import {
	capabilityErrorCode,
	DeviceSelect,
	ErrorAlert,
	LoadingNotice,
	Notice,
	StatusPill,
} from './shared';

interface Props {
	locale: Locale;
}

export default function VideoRecorder({ locale }: Props) {
	const toolsUi = TOOLS_UI[locale];
	const ui = toolsUi.video;
	const common = toolsUi.common;
	const caps = useCapabilities();
	const capError = caps ? capabilityErrorCode(caps, 'record') : null;

	const recorder = useRecorder(locale, 'video', 'miccamtest-video');
	const { phase, elapsedMs, result, errorCode } = recorder;

	const [requesting, setRequesting] = useState(false);
	const [captureError, setCaptureError] = useState<MediaErrorCode | null>(null);
	const [selectedCamera, setSelectedCamera] = useState('');
	const [selectedMic, setSelectedMic] = useState('');
	const [refreshKey, setRefreshKey] = useState(0);
	const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
	const [audioOnlyWarning, setAudioOnlyWarning] = useState(false);
	const [formatChoice, setFormatChoice] = useState<'original' | 'mp4'>('original');
	const [converting, setConverting] = useState(false);
	const [progress, setProgress] = useState(0);
	const [exportError, setExportError] = useState(false);
	const [savedFeedback, setSavedFeedback] = useState(false);

	const { devices: cameras, loaded: camerasLoaded } = useMediaDevices('videoinput', refreshKey);
	const { devices: mics, loaded: micsLoaded } = useMediaDevices('audioinput', refreshKey);

	const streamRef = useRef<MediaStream | null>(null);
	const requestRef = useRef(0);
	const previewVideoRef = useRef<HTMLVideoElement | null>(null);
	const exportTokenRef = useRef(0);
	const savedTimerRef = useRef<number | null>(null);

	// Drop references once the recorder has finalised (the hook already released the stream).
	useEffect(() => {
		if (phase === 'ready' || phase === 'error') {
			streamRef.current = null;
			setActiveStream((current) => (current ? null : current));
		}
	}, [phase]);

	// Reset export options whenever a recording is discarded or replaced.
	useEffect(() => {
		if (phase === 'ready') return;
		exportTokenRef.current += 1;
		setFormatChoice('original');
		setConverting(false);
		setProgress(0);
		setExportError(false);
		setSavedFeedback(false);
		if (savedTimerRef.current !== null) {
			window.clearTimeout(savedTimerRef.current);
			savedTimerRef.current = null;
		}
	}, [phase]);

	useEffect(() => {
		return () => {
			requestRef.current += 1;
			exportTokenRef.current += 1;
			stopStream(streamRef.current);
			streamRef.current = null;
			if (savedTimerRef.current !== null) {
				window.clearTimeout(savedTimerRef.current);
				savedTimerRef.current = null;
			}
		};
	}, []);

	useEffect(() => {
		const video = previewVideoRef.current;
		if (!video) return;
		video.muted = true;
		video.playsInline = true;
		video.srcObject = activeStream;
		if (activeStream) {
			const playPromise = video.play();
			if (playPromise) void playPromise.catch(() => undefined);
		}
		return () => {
			if (video.srcObject === activeStream) video.pause();
		};
	}, [activeStream]);

	useEffect(() => {
		if (camerasLoaded && selectedCamera && !cameras.some((device) => device.deviceId === selectedCamera)) {
			setSelectedCamera('');
		}
	}, [camerasLoaded, cameras, selectedCamera]);

	useEffect(() => {
		if (micsLoaded && selectedMic && !mics.some((device) => device.deviceId === selectedMic)) {
			setSelectedMic('');
		}
	}, [micsLoaded, mics, selectedMic]);

	const startPreview = useCallback(
		async (cameraOverride?: string, micOverride?: string) => {
			if (!caps || !canCapture(caps)) return;
			const cameraId = cameraOverride ?? selectedCamera;
			const micId = micOverride ?? selectedMic;
			const requestId = requestRef.current + 1;
			requestRef.current = requestId;

			stopStream(streamRef.current);
			streamRef.current = null;
			setActiveStream(null);
			setAudioOnlyWarning(false);
			setCaptureError(null);
			setRequesting(true);

			const baseVideo: MediaTrackConstraints = {
				width: { ideal: 1280 },
				height: { ideal: 720 },
				frameRate: { ideal: 30 },
			};
			const baseAudio: MediaTrackConstraints = {
				echoCancellation: true,
				noiseSuppression: true,
				autoGainControl: true,
				channelCount: { ideal: 1 },
			};
			const videoExact: MediaTrackConstraints = cameraId ? { ...baseVideo, deviceId: { exact: cameraId } } : baseVideo;
			const videoSoft: MediaTrackConstraints | boolean = cameraId ? { ...baseVideo, deviceId: { ideal: cameraId } } : true;
			const audioExact: MediaTrackConstraints = micId ? { ...baseAudio, deviceId: { exact: micId } } : baseAudio;
			const audioSoft: MediaTrackConstraints | boolean = micId ? { ...baseAudio, deviceId: { ideal: micId } } : true;

			let stream: MediaStream | null = null;
			let audioOnly = false;

			try {
				stream = await getUserMediaWithFallback(
					{ video: videoExact, audio: audioExact },
					{ video: videoSoft, audio: audioSoft },
				);
			} catch {
				if (requestId !== requestRef.current) return;
				// Combined request failed: retry with camera only and tell the user.
				try {
					stream = await getUserMediaWithFallback(
						{ video: videoExact, audio: false },
						{ video: videoSoft, audio: false },
					);
					audioOnly = true;
				} catch (videoError) {
					if (requestId !== requestRef.current) return;
					setCaptureError(classifyMediaError(videoError, 'camera'));
					setRequesting(false);
					return;
				}
			}

			if (requestId !== requestRef.current) {
				stopStream(stream);
				return;
			}

			streamRef.current = stream;
			setActiveStream(stream);
			setAudioOnlyWarning(audioOnly);
			setRequesting(false);
			setRefreshKey((value) => value + 1);
		},
		[caps, selectedCamera, selectedMic],
	);

	const handleCameraChange = (value: string) => {
		setSelectedCamera(value);
		if (activeStream && phase === 'idle') void startPreview(value, undefined);
	};

	const handleMicChange = (value: string) => {
		setSelectedMic(value);
		if (activeStream && phase === 'idle') void startPreview(undefined, value);
	};

	const handleClosePreview = () => {
		if (phase !== 'idle') return;
		requestRef.current += 1;
		stopStream(streamRef.current);
		streamRef.current = null;
		setActiveStream(null);
		setAudioOnlyWarning(false);
		setCaptureError(null);
	};

	const startRecording = () => {
		const stream = streamRef.current;
		if (!stream || phase !== 'idle' || requesting) return;
		setCaptureError(null);
		const started = recorder.start(stream);
		if (!started) {
			streamRef.current = null;
			setActiveStream(null);
		}
	};

	const showSavedFeedback = useCallback(() => {
		if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
		setSavedFeedback(true);
		savedTimerRef.current = window.setTimeout(() => {
			savedTimerRef.current = null;
			setSavedFeedback(false);
		}, 2800);
	}, []);

	const handleNewRecording = () => {
		if (converting) return;
		exportTokenRef.current += 1;
		setConverting(false);
		setProgress(0);
		setExportError(false);
		setSavedFeedback(false);
		requestRef.current += 1;
		stopStream(streamRef.current);
		streamRef.current = null;
		setActiveStream(null);
		setAudioOnlyWarning(false);
		setCaptureError(null);
		recorder.reset();
	};

	const handleDownloadOriginal = () => {
		if (!result || phase !== 'ready' || converting) return;
		setExportError(false);
		try {
			downloadBlob(result.blob, result.fileName);
			showSavedFeedback();
		} catch {
			setExportError(true);
		}
	};

	const handleDownloadMp4 = async () => {
		if (!result || phase !== 'ready' || converting) return;
		setExportError(false);
		setSavedFeedback(false);
		const token = exportTokenRef.current + 1;
		exportTokenRef.current = token;
		setConverting(true);
		setProgress(0);
		try {
			const mp4 = await convertToMp4(result.blob, {
				onProgress: (value) => {
					if (token !== exportTokenRef.current) return;
					setProgress(Math.max(0, Math.min(1, value)));
				},
			});
			if (token !== exportTokenRef.current) return;
			downloadBlob(mp4, replaceFileExtension(result.fileName, 'mp4'));
			showSavedFeedback();
		} catch {
			if (token === exportTokenRef.current) {
				setExportError(true);
				// Fall back to the untouched original so it stays one click away.
				setFormatChoice('original');
			}
		} finally {
			if (token === exportTokenRef.current) {
				setConverting(false);
				setProgress(0);
			}
		}
	};

	const effectiveError = captureError ?? errorCode ?? capError;
	const isRecording = phase === 'recording';
	const isPaused = phase === 'paused';
	const isStopping = phase === 'stopping';
	const isReady = phase === 'ready';
	const isPreview = Boolean(activeStream) && phase === 'idle';
	const canStart = phase === 'idle' || phase === 'error';
	const failed = Boolean(effectiveError) && phase !== 'recording' && phase !== 'paused' && phase !== 'ready';
	const selectorsLocked = !canStart || requesting;
	const isBusy = requesting || isStopping;

	const statusLabel = requesting
		? ui.requesting
		: phase === 'recording'
			? ui.statusRecording
			: phase === 'paused'
				? ui.statusPaused
				: phase === 'stopping'
					? ui.statusStopping
					: phase === 'ready'
						? ui.statusReady
						: isPreview
							? ui.statusPreview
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
		? ui.readyTitle
		: isRecording
			? ui.statusRecording
			: isPaused
				? ui.statusPaused
				: isStopping
					? ui.statusStopping
					: isPreview
						? ui.previewAria
						: ui.statusIdle;
	const description = isReady
		? ui.readyHint
		: isRecording || isPaused
			? ui.recordingHint
			: isStopping
				? ui.statusStopping
				: isPreview
					? ui.previewHint
					: ui.placeholderBody;
	const originalIsMp4 = result?.extension.toLowerCase() === 'mp4';
	const canConvertToMp4 = Boolean(result) && !originalIsMp4;
	const effectiveVideoFormat: 'original' | 'mp4' = originalIsMp4 ? 'mp4' : formatChoice;
	const videoOutputName = result
		? effectiveVideoFormat === 'mp4' && !originalIsMp4
			? replaceFileExtension(result.fileName, 'mp4')
			: result.fileName
		: '';
	const videoOutputFormat = result
		? effectiveVideoFormat === 'mp4' && !originalIsMp4
			? ui.mp4Format
			: result.formatLabel
		: '';
	const progressPercent = Math.round(progress * 100);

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
						<div class="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
							<div class="grid gap-4 sm:grid-cols-2">
								<DeviceSelect
									id="video-camera"
									label={ui.cameraLabel}
									value={selectedCamera}
									onChange={handleCameraChange}
									devices={cameras}
									loaded={camerasLoaded}
									locale={locale}
									defaultLabel={ui.defaultCamera}
									disabled={selectorsLocked}
									emptyMessage={selectorsLocked ? undefined : ui.noDevices}
								/>
								<DeviceSelect
									id="video-mic"
									label={ui.micLabel}
									value={selectedMic}
									onChange={handleMicChange}
									devices={mics}
									loaded={micsLoaded}
									locale={locale}
									defaultLabel={ui.defaultMic}
									disabled={selectorsLocked}
								/>
							</div>

							<div class="flex flex-wrap gap-2 lg:justify-end">
								{phase === 'idle' && isPreview && (
									<>
										<button type="button" class="btn btn-primary" onClick={startRecording}>
											<span class="h-2.5 w-2.5 rounded-full bg-white" aria-hidden="true" />
											{ui.record}
										</button>
										<button type="button" class="btn btn-secondary" onClick={handleClosePreview}>
											<Icon name="x" class="h-4 w-4" />
											{ui.stopPreview}
										</button>
									</>
								)}

								{canStart && !isPreview && (
									<button
										type="button"
										class="btn btn-primary w-full lg:w-auto"
										disabled={isBusy}
										onClick={() => {
											void startPreview();
										}}
									>
										{requesting ? (
											<span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" aria-hidden="true" />
										) : (
											<Icon name="video" class="h-4 w-4" />
										)}
										{requesting ? ui.requesting : ui.start}
									</button>
								)}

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
										<span class="h-4 w-8 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" aria-hidden="true" />
										{ui.statusStopping}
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

					{audioOnlyWarning && (isPreview || isRecording || isPaused || isReady) && (
						<div class="mt-5">
							<Notice variant="warn">
								<p>{ui.audioOnlyWarning}</p>
							</Notice>
						</div>
					)}

					<div class="mt-6">
						{isReady && result ? (
							<>
								<div class="overflow-hidden rounded-2xl border border-line bg-slate-950">
									<video
										key="recorded-playback"
										controls
										playsInline
										preload="metadata"
										src={result.url}
										class="aspect-video w-full object-contain"
										aria-label={ui.playbackAria}
									/>
								</div>

								<dl class="mt-5 grid gap-3 sm:grid-cols-3">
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

								<div class="mt-5 rounded-2xl border border-line bg-surface-2/50 p-4 sm:p-5">
									<div class="flex flex-wrap items-center justify-between gap-3">
										<div class="min-w-0">
											<p class="field-label mb-0">{ui.outputLabel}</p>
											<p class="mt-1 break-all font-mono text-xs font-semibold text-ink">{videoOutputName}</p>
										</div>
										<span class="chip border-brand-border bg-brand-soft text-brand">{videoOutputFormat}</span>
									</div>
									{canConvertToMp4 && (
										<div
											class="mt-4 border-t border-line/70 pt-4"
											role="radiogroup"
											aria-labelledby="video-format-label"
											aria-describedby="video-format-hint"
										>
											<p id="video-format-label" class="field-label mb-0">
												{ui.outputFormatLabel}
											</p>
											<div class="mt-2.5 flex flex-wrap gap-2">
												<label
													class={`inline-flex min-h-9 cursor-pointer select-none items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
														effectiveVideoFormat === 'original'
															? 'border-brand bg-brand-soft text-brand'
															: 'border-line bg-surface text-muted hover:border-brand-border hover:text-ink'
													} ${converting ? 'cursor-not-allowed opacity-55' : ''}`}
												>
													<input
														type="radio"
														name="video-output-format"
														value="original"
														checked={effectiveVideoFormat === 'original'}
														disabled={converting}
														onChange={() => {
															setFormatChoice('original');
															setExportError(false);
														}}
														class="h-3.5 w-3.5 accent-current"
													/>
													{ui.originalOption} ({result.formatLabel})
												</label>
												<label
													class={`inline-flex min-h-9 cursor-pointer select-none items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
														effectiveVideoFormat === 'mp4'
															? 'border-brand bg-brand-soft text-brand'
															: 'border-line bg-surface text-muted hover:border-brand-border hover:text-ink'
													} ${converting ? 'cursor-not-allowed opacity-55' : ''}`}
												>
													<input
														type="radio"
														name="video-output-format"
														value="mp4"
														checked={effectiveVideoFormat === 'mp4'}
														disabled={converting}
														onChange={() => {
															setFormatChoice('mp4');
															setExportError(false);
														}}
														class="h-3.5 w-3.5 accent-current"
													/>
													{ui.mp4Option}
												</label>
											</div>
											<p id="video-format-hint" class="mt-2.5 text-xs leading-relaxed text-muted">
												{ui.formatHint}
											</p>
										</div>
									)}
								</div>

								{savedFeedback && (
									<p
										class="mt-4 flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-good-soft px-4 py-3 text-sm font-semibold text-good"
										role="status"
										aria-live="polite"
									>
										<Icon name="check" class="h-4 w-4 shrink-0" />
										{ui.saved}
									</p>
								)}
								{exportError && (
									<p
										class="mt-4 flex items-start gap-2 rounded-2xl border border-red-500/25 bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"
										role="alert"
									>
										<Icon name="alert-circle" class="mt-0.5 h-4 w-4 shrink-0" />
										<span>{ui.exportError}</span>
									</p>
								)}

								<div class="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
									<button
										type="button"
										class="btn btn-primary"
										disabled={converting}
										onClick={() => {
											if (canConvertToMp4 && effectiveVideoFormat === 'mp4') {
												void handleDownloadMp4();
											} else {
												handleDownloadOriginal();
											}
										}}
									>
										{converting ? (
											<span
												class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70"
												aria-hidden="true"
											/>
										) : (
											<Icon name="download" class="h-4 w-4" />
										)}
										{converting
											? `${ui.converting} ${progressPercent}%`
											: canConvertToMp4 && effectiveVideoFormat === 'mp4'
												? ui.downloadMp4
												: ui.download}
									</button>
									<button
										type="button"
										class="btn btn-secondary"
										onClick={handleNewRecording}
										disabled={converting}
									>
										<Icon name="refresh" class="h-4 w-4" />
										{ui.newRecording}
									</button>
								</div>

								<p class="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
									<Icon name="shield-check" class="mt-0.5 h-4 w-4 shrink-0 text-good" />
									<span>{ui.privacyNote}</span>
								</p>
							</>
						) : (
							<>
								<div class="relative aspect-video overflow-hidden rounded-2xl border border-line bg-slate-950">
									<video
										key="live-preview"
										ref={previewVideoRef}
										class={activeStream ? 'h-full w-full object-cover' : 'hidden'}
										muted
										playsInline
										autoPlay
										aria-label={activeStream ? ui.previewAria : undefined}
									/>

									{!activeStream && (
										<div class="lab-dots absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950 p-6 text-center text-slate-300">
											<span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30">
												<Icon name="video" class="h-7 w-7" />
											</span>
											<p class="max-w-sm text-sm font-bold text-white">{ui.placeholderTitle}</p>
											<p class="max-w-md text-xs leading-relaxed text-slate-400">{ui.placeholderBody}</p>
										</div>
									)}

									{activeStream && (
										<>
											<div class="pointer-events-none absolute left-3 top-3">
												<span class="inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.14em] text-white backdrop-blur">
													<span
														class={`h-1.5 w-1.5 rounded-full ${isRecording ? 'rec-dot bg-red-500' : isPaused ? 'bg-amber-400' : 'bg-emerald-400'}`}
														aria-hidden="true"
													/>
													{isRecording ? ui.rec : ui.live}
												</span>
											</div>
											<div class="pointer-events-none absolute bottom-3 right-3 rounded-full bg-slate-950/70 px-3 py-1 font-mono text-[0.68rem] font-semibold tabular-nums text-white backdrop-blur">
												{formatDuration(elapsedMs)}
											</div>
										</>
									)}
								</div>

								{!audioOnlyWarning && !effectiveError && (
									<p class="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted">
										<Icon name="shield-check" class="mt-0.5 h-4 w-4 shrink-0 text-good" />
										<span>{ui.privacyNote}</span>
									</p>
								)}
							</>
						)}
					</div>
				</>
			)}
		</div>
	);
}
