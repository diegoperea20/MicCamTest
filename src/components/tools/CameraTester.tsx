import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '../../data/site';
import type { MediaErrorCode } from '../../i18n/errors';
import { TOOLS_UI } from '../../i18n/tools';
import { canCapture } from '../../lib/media/capabilities';
import { downloadBlob } from '../../lib/media/download';
import { classifyMediaError } from '../../lib/media/errors';
import { buildSnapshotFileName } from '../../lib/media/format';
import { getUserMediaWithFallback, stopStream } from '../../lib/media/stream';
import { useCapabilities } from '../../lib/media/useCapabilities';
import { useMediaDevices } from '../../lib/media/useMediaDevices';
import { Icon } from '../Icon';
import {
	capabilityErrorCode,
	DeviceSelect,
	ErrorAlert,
	LoadingNotice,
	StatusPill,
} from './shared';

type CameraStatus = 'idle' | 'requesting' | 'active' | 'error';

interface CameraInfo {
	width: number;
	height: number;
	fps: number;
	label: string;
	facingMode: string;
}

const EMPTY_INFO: CameraInfo = { width: 0, height: 0, fps: 0, label: '', facingMode: '' };

interface Props {
	locale: Locale;
}

export default function CameraTester({ locale }: Props) {
	const ui = TOOLS_UI[locale].camera;
	const caps = useCapabilities();
	const capError = caps ? capabilityErrorCode(caps, 'capture') : null;

	const [status, setStatus] = useState<CameraStatus>('idle');
	const [errorCode, setErrorCode] = useState<MediaErrorCode | null>(null);
	const [selectedId, setSelectedId] = useState('');
	const [refreshKey, setRefreshKey] = useState(0);
	const [stream, setStream] = useState<MediaStream | null>(null);
	const [mirror, setMirror] = useState(true);
	const [info, setInfo] = useState<CameraInfo>(EMPTY_INFO);
	const [snapshotMessage, setSnapshotMessage] = useState('');

	const { devices, loaded } = useMediaDevices('videoinput', refreshKey);

	const streamRef = useRef<MediaStream | null>(null);
	const requestRef = useRef(0);
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const snapshotTimerRef = useRef<number | null>(null);

	useEffect(() => {
		if (loaded && selectedId && !devices.some((device) => device.deviceId === selectedId)) {
			setSelectedId('');
		}
	}, [loaded, devices, selectedId]);

	useEffect(() => {
		return () => {
			requestRef.current += 1;
			stopStream(streamRef.current);
			streamRef.current = null;
			if (snapshotTimerRef.current !== null) window.clearTimeout(snapshotTimerRef.current);
		};
	}, []);

	useEffect(() => {
		const video = videoRef.current;
		if (!video) return;
		video.muted = true;
		video.playsInline = true;
		video.srcObject = stream;
		if (stream) {
			const playPromise = video.play();
			if (playPromise) void playPromise.catch(() => undefined);
		}
		return () => {
			if (video.srcObject === stream) video.pause();
		};
	}, [stream]);

	const syncInfo = useCallback(() => {
		const video = videoRef.current;
		const track = streamRef.current?.getVideoTracks()[0];
		if (!track) return;
		const settings = track.getSettings();
		setInfo({
			width: video?.videoWidth || settings.width || 0,
			height: video?.videoHeight || settings.height || 0,
			fps: settings.frameRate || 0,
			label: track.label || '',
			facingMode: settings.facingMode || '',
		});
	}, []);

	const stop = useCallback(() => {
		requestRef.current += 1;
		stopStream(streamRef.current);
		streamRef.current = null;
		setStream(null);
		setStatus('idle');
		setErrorCode(null);
		setInfo(EMPTY_INFO);
		setSnapshotMessage('');
	}, []);

	const start = useCallback(
		async (deviceIdOverride?: string) => {
			if (!caps || !canCapture(caps)) return;
			const targetId = deviceIdOverride ?? selectedId;
			const requestId = requestRef.current + 1;
			requestRef.current = requestId;

			stopStream(streamRef.current);
			streamRef.current = null;
			setStream(null);
			setInfo(EMPTY_INFO);
			setErrorCode(null);
			setSnapshotMessage('');
			setStatus('requesting');

			const baseVideo: MediaTrackConstraints = {
				width: { ideal: 1280 },
				height: { ideal: 720 },
				frameRate: { ideal: 30 },
			};
			const primary: MediaStreamConstraints = {
				video: targetId ? { ...baseVideo, deviceId: { exact: targetId } } : baseVideo,
				audio: false,
			};
			const fallback: MediaStreamConstraints = {
				video: targetId ? { ...baseVideo, deviceId: { ideal: targetId } } : true,
				audio: false,
			};

			try {
				const next = await getUserMediaWithFallback(primary, fallback);
				if (requestId !== requestRef.current) {
					stopStream(next);
					return;
				}
				streamRef.current = next;
				setStream(next);
				setStatus('active');
				setRefreshKey((value) => value + 1);

				const track = next.getVideoTracks()[0];
				if (track) {
					const settings = track.getSettings();
					setInfo({
						width: settings.width ?? 0,
						height: settings.height ?? 0,
						fps: settings.frameRate ?? 0,
						label: track.label || '',
						facingMode: settings.facingMode || '',
					});
					track.addEventListener('ended', () => {
						if (requestId !== requestRef.current) return;
						requestRef.current += 1;
						streamRef.current = null;
						setStream(null);
						setStatus('error');
						setErrorCode('no-device');
						setInfo(EMPTY_INFO);
					});
				}
			} catch (error) {
				if (requestId !== requestRef.current) return;
				setErrorCode(classifyMediaError(error, 'camera'));
				setStatus('error');
				streamRef.current = null;
				setStream(null);
			}
		},
		[caps, selectedId],
	);

	const handleDeviceChange = (value: string) => {
		setSelectedId(value);
		if (status === 'active') void start(value);
	};

	const switchCamera = () => {
		if (devices.length < 2) return;
		const currentDeviceId = streamRef.current?.getVideoTracks()[0]?.getSettings().deviceId ?? selectedId;
		const currentIndex = devices.findIndex((device) => device.deviceId === currentDeviceId);
		const nextDevice = devices[(currentIndex + 1 + devices.length) % devices.length];
		if (!nextDevice) return;
		setSelectedId(nextDevice.deviceId);
		void start(nextDevice.deviceId);
	};

	const takeSnapshot = () => {
		const video = videoRef.current;
		if (!video || !video.videoWidth || !video.videoHeight) {
			setSnapshotMessage(ui.snapshotError);
			return;
		}
		const canvas = document.createElement('canvas');
		canvas.width = video.videoWidth;
		canvas.height = video.videoHeight;
		const ctx = canvas.getContext('2d');
		if (!ctx) {
			setSnapshotMessage(ui.snapshotError);
			return;
		}
		// CSS mirroring does not affect drawImage, so the saved photo is never flipped.
		ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
		canvas.toBlob((blob) => {
			if (!blob) {
				setSnapshotMessage(ui.snapshotError);
				return;
			}
			const prefix = locale === 'es' ? 'miccamtest-foto' : 'miccamtest-photo';
			downloadBlob(blob, buildSnapshotFileName(prefix));
			setSnapshotMessage(ui.snapshotDone);
			if (snapshotTimerRef.current !== null) window.clearTimeout(snapshotTimerRef.current);
			snapshotTimerRef.current = window.setTimeout(() => {
				setSnapshotMessage('');
				snapshotTimerRef.current = null;
			}, 4000);
		}, 'image/png');
	};

	const effectiveError = errorCode ?? capError;
	const isActive = status === 'active';
	const statusLabel =
		status === 'active'
			? ui.statusActive
			: status === 'requesting'
				? ui.requesting
				: status === 'error'
					? ui.statusError
					: ui.statusIdle;
	const statusTone = isActive ? 'good' : status === 'error' ? 'warn' : 'neutral';

	const resolutionLabel = info.width > 0 && info.height > 0 ? `${info.width} × ${info.height}` : ui.unknownValue;
	const fpsLabel = info.fps > 0 ? `${Math.round(info.fps)} ${ui.fps}` : ui.unknownValue;
	const facingLabel =
		info.facingMode === 'user'
			? ui.facingFront
			: info.facingMode === 'environment'
				? ui.facingBack
				: ui.facingUnknown;
	const deviceLabel = info.label || devices.find((device) => device.deviceId === selectedId)?.label || ui.unknownValue;

	return (
		<div class="panel p-5 sm:p-7">
			<div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
				<div class="min-w-0">
					<StatusPill active={isActive} tone={statusTone}>
						{statusLabel}
					</StatusPill>
					<h2 class="mt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">
						{isActive ? ui.activeTitle : ui.idleTitle}
					</h2>
					<p class="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
						{isActive ? ui.activeHint : ui.idleBody}
					</p>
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
					<div class="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
						<DeviceSelect
							id="camera-device"
							label={ui.deviceLabel}
							value={selectedId}
							onChange={handleDeviceChange}
							devices={devices}
							loaded={loaded}
							locale={locale}
							defaultLabel={ui.defaultDevice}
							hint={ui.deviceHint}
							disabled={status === 'requesting'}
							emptyMessage={isActive ? undefined : ui.noDevices}
						/>
						<div class="flex flex-wrap gap-2 sm:justify-end">
							{isActive ? (
								<>
									<button
										type="button"
										class="btn btn-secondary"
										aria-pressed={mirror}
										onClick={() => setMirror((value) => !value)}
									>
										<Icon name="flip" class="h-4 w-4" />
										{ui.mirror}
									</button>
									<button type="button" class="btn btn-primary" onClick={takeSnapshot}>
										<Icon name="camera" class="h-4 w-4" />
										{ui.snapshot}
									</button>
									<button type="button" class="btn btn-secondary" onClick={stop}>
										<Icon name="stop" class="h-4 w-4" />
										{ui.stop}
									</button>
								</>
							) : (
								<button
									type="button"
									class="btn btn-primary w-full sm:w-auto"
									disabled={status === 'requesting' || Boolean(capError)}
									onClick={() => {
										void start();
									}}
								>
									{status === 'requesting' ? (
										<span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-70" aria-hidden="true" />
									) : (
										<Icon name="camera" class="h-4 w-4" />
									)}
									{status === 'requesting' ? ui.requesting : ui.start}
								</button>
							)}
						</div>
					</div>

					{effectiveError && (
						<div class="mt-5">
							<ErrorAlert code={effectiveError} locale={locale} />
						</div>
					)}

					<div class="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)]">
						<div class="relative aspect-video overflow-hidden rounded-2xl border border-line bg-slate-950">
							<video
								ref={videoRef}
								class={isActive ? 'h-full w-full object-cover' : 'hidden'}
								style={{ transform: mirror ? 'scaleX(-1)' : undefined }}
								muted
								playsInline
								autoPlay
								aria-label={isActive ? ui.videoAria : undefined}
								onLoadedMetadata={syncInfo}
								onPlaying={syncInfo}
							/>

							{!isActive && (
								<div class="lab-dots absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950 p-6 text-center text-slate-300">
									<span class="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/30">
										<Icon name="camera" class="h-7 w-7" />
									</span>
									<p class="max-w-xs text-sm font-bold text-white">{ui.placeholderTitle}</p>
									<p class="max-w-sm text-xs leading-relaxed text-slate-400">{ui.placeholderBody}</p>
								</div>
							)}

							{isActive && (
								<>
									<div class="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
										<span class="inline-flex items-center gap-1.5 rounded-full bg-slate-950/70 px-2.5 py-1 text-[0.65rem] font-bold tracking-[0.14em] text-white backdrop-blur">
											<span class="h-1.5 w-1.5 rounded-full bg-red-500" aria-hidden="true" />
											{ui.live}
										</span>
									</div>
									<div class="pointer-events-none absolute bottom-3 right-3 rounded-full bg-slate-950/70 px-3 py-1 font-mono text-[0.68rem] font-semibold text-white backdrop-blur">
										{resolutionLabel}
										{info.fps > 0 ? ` · ${Math.round(info.fps)} ${ui.fps}` : ''}
									</div>
								</>
							)}
						</div>

						<div class="panel-soft flex flex-col p-5">
							<h3 class="field-label">{ui.infoTitle}</h3>
							<dl class="mt-3 space-y-3.5 text-sm">
								<div class="flex items-baseline justify-between gap-3 border-b border-line/70 pb-3">
									<dt class="text-muted">{ui.infoResolution}</dt>
									<dd class="font-mono text-xs font-semibold text-ink">{isActive ? resolutionLabel : ui.unknownValue}</dd>
								</div>
								<div class="flex items-baseline justify-between gap-3 border-b border-line/70 pb-3">
									<dt class="text-muted">{ui.infoFps}</dt>
									<dd class="font-mono text-xs font-semibold text-ink">{isActive ? fpsLabel : ui.unknownValue}</dd>
								</div>
								<div class="flex items-baseline justify-between gap-3 border-b border-line/70 pb-3">
									<dt class="text-muted">{ui.infoFacing}</dt>
									<dd class="font-semibold text-ink">{isActive ? facingLabel : ui.unknownValue}</dd>
								</div>
								<div>
									<dt class="text-muted">{ui.infoDevice}</dt>
									<dd class="mt-1 break-words text-xs font-semibold leading-relaxed text-ink">
										{isActive ? deviceLabel : ui.unknownValue}
									</dd>
								</div>
							</dl>

							<div class="mt-auto space-y-3 pt-5">
								{isActive && devices.length > 1 && (
									<button type="button" class="btn btn-secondary btn-sm w-full" onClick={switchCamera}>
										<Icon name="refresh" class="h-4 w-4" />
										{ui.switchCamera}
									</button>
								)}
								<p role="status" aria-live="polite" class="min-h-4 text-xs font-semibold text-good">
									{snapshotMessage}
								</p>
							</div>
						</div>
					</div>
				</>
			)}
		</div>
	);
}
