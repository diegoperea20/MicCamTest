import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import type { Locale } from '../../data/site';
import type { MediaErrorCode } from '../../i18n/errors';
import { TOOLS_UI } from '../../i18n/tools';
import { canCapture } from '../../lib/media/capabilities';
import { classifyMediaError } from '../../lib/media/errors';
import { dbToPercent, METER_FLOOR_DB } from '../../lib/media/meter';
import { getUserMediaWithFallback, stopStream } from '../../lib/media/stream';
import { useAudioMeter, SILENT_READING, type MeterReading } from '../../lib/media/useAudioMeter';
import { useCapabilities } from '../../lib/media/useCapabilities';
import { useMediaDevices } from '../../lib/media/useMediaDevices';
import { drawLiveWaveform } from '../../lib/media/waveformCanvas';
import { Icon } from '../Icon';
import {
	capabilityErrorCode,
	DeviceSelect,
	ErrorAlert,
	formatDb,
	LoadingNotice,
	StatusPill,
} from './shared';

type MicStatus = 'idle' | 'requesting' | 'active' | 'error';

interface MicInfo {
	sampleRate: number;
	channels: number;
	label: string;
}

interface Props {
	locale: Locale;
}

const EMPTY_SAMPLES = new Float32Array(0);

export default function MicTester({ locale }: Props) {
	const ui = TOOLS_UI[locale].mic;
	const common = TOOLS_UI[locale].common;
	const caps = useCapabilities();
	const capError = caps ? capabilityErrorCode(caps, 'capture') : null;

	const [status, setStatus] = useState<MicStatus>('idle');
	const [errorCode, setErrorCode] = useState<MediaErrorCode | null>(null);
	const [selectedId, setSelectedId] = useState('');
	const [refreshKey, setRefreshKey] = useState(0);
	const [stream, setStream] = useState<MediaStream | null>(null);
	const [reading, setReading] = useState<MeterReading>(SILENT_READING);
	const [peakHold, setPeakHold] = useState(METER_FLOOR_DB);
	const [clipping, setClipping] = useState(false);
	const [info, setInfo] = useState<MicInfo>({ sampleRate: 0, channels: 0, label: '' });

	const { devices, loaded } = useMediaDevices('audioinput', refreshKey);

	const streamRef = useRef<MediaStream | null>(null);
	const requestRef = useRef(0);
	const clipTimerRef = useRef<number | null>(null);
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const samplesRef = useRef<Float32Array>(EMPTY_SAMPLES);

	const clearClipTimer = useCallback(() => {
		if (clipTimerRef.current !== null) {
			window.clearTimeout(clipTimerRef.current);
			clipTimerRef.current = null;
		}
	}, []);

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
			if (clipTimerRef.current !== null) window.clearTimeout(clipTimerRef.current);
		};
	}, []);

	const resetMeter = useCallback(() => {
		setReading(SILENT_READING);
		setPeakHold(METER_FLOOR_DB);
		setClipping(false);
		clearClipTimer();
	}, [clearClipTimer]);

	const stop = useCallback(() => {
		requestRef.current += 1;
		stopStream(streamRef.current);
		streamRef.current = null;
		setStream(null);
		setStatus('idle');
		setErrorCode(null);
		setInfo({ sampleRate: 0, channels: 0, label: '' });
		resetMeter();
	}, [resetMeter]);

	const start = useCallback(
		async (deviceIdOverride?: string) => {
			if (!caps || !canCapture(caps)) return;
			const targetId = deviceIdOverride ?? selectedId;
			const requestId = requestRef.current + 1;
			requestRef.current = requestId;

			stopStream(streamRef.current);
			streamRef.current = null;
			setStream(null);
			resetMeter();
			setErrorCode(null);
			setStatus('requesting');

			const baseAudio: MediaTrackConstraints = {
				echoCancellation: false,
				noiseSuppression: false,
				autoGainControl: false,
				channelCount: { ideal: 1 },
			};
			const primary: MediaStreamConstraints = {
				audio: targetId ? { ...baseAudio, deviceId: { exact: targetId } } : baseAudio,
				video: false,
			};
			const fallback: MediaStreamConstraints = {
				audio: targetId ? { ...baseAudio, deviceId: { ideal: targetId } } : true,
				video: false,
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

				const track = next.getAudioTracks()[0];
				if (track) {
					const settings = track.getSettings();
					setInfo({
						sampleRate: settings.sampleRate ?? 0,
						channels: settings.channelCount ?? next.getAudioTracks().length,
						label: track.label || '',
					});
					track.addEventListener('ended', () => {
						if (requestId !== requestRef.current) return;
						requestRef.current += 1;
						streamRef.current = null;
						setStream(null);
						setStatus('error');
						setErrorCode('no-device');
						resetMeter();
					});
				}
			} catch (error) {
				if (requestId !== requestRef.current) return;
				setErrorCode(classifyMediaError(error, 'microphone'));
				setStatus('error');
				setStream(null);
				streamRef.current = null;
			}
		},
		[caps, resetMeter, selectedId],
	);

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

	useAudioMeter(stream, handleReading, { active: status === 'active' });

	const isActive = status === 'active';

	// Paint the live time-domain waveform on the dark deck.
	useEffect(() => {
		const samples = status === 'active' ? reading.samples : EMPTY_SAMPLES;
		samplesRef.current = samples;
		const canvas = canvasRef.current;
		if (canvas) drawLiveWaveform(canvas, samples);
	}, [reading, status]);

	// The deck canvas mounts once capabilities are known; keep it sized to its box.
	const showDeckCanvas = caps !== null && !capError;
	useEffect(() => {
		if (!showDeckCanvas) return;
		const canvas = canvasRef.current;
		if (!canvas) return;
		drawLiveWaveform(canvas, samplesRef.current);
		if (typeof ResizeObserver === 'undefined') {
			const onResize = () => drawLiveWaveform(canvas, samplesRef.current);
			window.addEventListener('resize', onResize);
			return () => window.removeEventListener('resize', onResize);
		}
		const observer = new ResizeObserver(() => drawLiveWaveform(canvas, samplesRef.current));
		observer.observe(canvas);
		return () => observer.disconnect();
	}, [showDeckCanvas]);

	const handleDeviceChange = (value: string) => {
		setSelectedId(value);
		if (status === 'active') void start(value);
	};

	const effectiveError = errorCode ?? capError;
	const statusLabel =
		status === 'active'
			? ui.statusActive
			: status === 'requesting'
				? ui.requesting
				: status === 'error'
					? ui.statusError
					: ui.statusIdle;
	const statusTone = isActive ? 'good' : status === 'error' ? 'warn' : 'neutral';

	const selectedDeviceLabel = info.label || devices.find((device) => device.deviceId === selectedId)?.label || '—';
	const channelsLabel =
		info.channels === 1 ? common.mono : info.channels === 2 ? common.stereo : info.channels > 0 ? String(info.channels) : '—';
	const liveDb = isActive ? reading.db : METER_FLOOR_DB;
	const livePeakDb = isActive ? peakHold : METER_FLOOR_DB;
	const dbPercent = dbToPercent(liveDb);

	return (
		<div class="panel p-5 sm:p-7">
			<div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
				<div class="min-w-0">
					<div class="flex flex-wrap items-center gap-2.5">
						<StatusPill active={isActive} tone={statusTone}>
							{statusLabel}
						</StatusPill>
						{isActive && info.sampleRate > 0 && (
							<span class="chip font-mono">{Math.round(info.sampleRate / 100) / 10} kHz</span>
						)}
					</div>
					<h2 class="mt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">
						{isActive ? ui.panelTitle : ui.idleTitle}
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
							id="mic-device"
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
								<button type="button" class="btn btn-secondary w-full sm:w-auto" onClick={stop}>
									<Icon name="stop" class="h-4 w-4" />
									{ui.stop}
								</button>
							) : (
								<button
									type="button"
									class="btn btn-primary w-full sm:w-auto"
									disabled={status === 'requesting'}
									onClick={() => {
										void start();
									}}
								>
									{status === 'requesting' ? (
										<span class="h-4 w-4 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden="true" />
									) : (
										<Icon name="mic" class="h-4 w-4" />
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

					<div class="media-deck mt-6 p-4 sm:p-6">
						<div class="flex flex-wrap items-center justify-between gap-3">
							<span
								class={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] ${
									isActive
										? 'border-white/25 bg-white/10 text-zinc-100'
										: 'border-white/10 bg-white/[0.04] text-zinc-400'
								}`}
							>
								<span
									class={`h-1.5 w-1.5 rounded-full ${
										isActive ? 'bg-zinc-100 shadow-[0_0_10px_2px_rgb(255_255_255_/_0.5)]' : 'bg-zinc-500'
									}`}
									aria-hidden="true"
								/>
								{isActive ? ui.liveBadge : ui.standbyBadge}
							</span>
							<span class="font-mono text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-zinc-500">
								{ui.waveformTitle} · 30 fps
							</span>
						</div>

						<div class="relative mt-4 h-44 overflow-hidden rounded-2xl bg-black/45 ring-1 ring-inset ring-white/10 sm:h-56">
							<canvas ref={canvasRef} class="h-full w-full" aria-hidden="true" />
							{!isActive && (
								<div class="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
									<span class="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-zinc-200 ring-1 ring-white/15">
										<Icon name="mic" class="h-5 w-5" />
									</span>
									<p class="max-w-xs text-sm font-semibold text-zinc-300/85">{ui.waveformIdle}</p>
								</div>
							)}
						</div>

						<div class="mt-5 grid gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
							<div>
								<p class="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-zinc-400/80">{ui.level}</p>
								<p class="mt-1 font-mono text-3xl font-bold leading-none tracking-tight text-white sm:text-4xl">
									{formatDb(liveDb)}{' '}
									<span class="text-xs font-semibold text-zinc-400">dBFS</span>
								</p>
							</div>
							<div class="flex flex-wrap items-center gap-3 sm:justify-end">
								<div class="text-right">
									<p class="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-zinc-400/80">{ui.peak}</p>
									<p class="mt-1 font-mono text-base font-bold leading-none text-zinc-100">
										{formatDb(livePeakDb)}{' '}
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
									{clipping ? ui.clipping : ui.clippingOk}
								</span>
							</div>
						</div>

						<div
							class="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-inset ring-white/10"
							role="meter"
							aria-label={ui.meterAria}
							aria-valuemin={-60}
							aria-valuemax={0}
							aria-valuenow={Math.round(liveDb)}
							aria-valuetext={`${formatDb(liveDb)} dBFS`}
						>
							<div
								class="h-full rounded-full bg-gradient-to-r from-zinc-500 via-zinc-100 via-60% to-red-400 transition-[width] duration-75 ease-out"
								style={{ width: `${dbPercent.toFixed(1)}%` }}
							/>
						</div>
						<div class="mt-2 flex justify-between font-mono text-[0.62rem] text-zinc-500" aria-hidden="true">
							<span>−60</span>
							<span>−48</span>
							<span>−36</span>
							<span>−24</span>
							<span>−12</span>
							<span>0 dBFS</span>
						</div>
					</div>

					<div class="panel-soft mt-5 p-5 sm:p-6">
						<h3 class="field-label">{ui.infoTitle}</h3>
						<dl class="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
							<div class="border-b border-line/70 pb-3 sm:border-0 sm:pb-0">
								<dt class="text-[0.68rem] font-medium text-muted">{ui.infoState}</dt>
								<dd class="mt-1 text-sm font-bold text-ink">{isActive ? ui.infoLive : ui.infoIdle}</dd>
							</div>
							<div class="border-b border-line/70 pb-3 sm:border-0 sm:pb-0">
								<dt class="text-[0.68rem] font-medium text-muted">{ui.infoSampleRate}</dt>
								<dd class="mt-1 font-mono text-xs font-bold text-ink">
									{isActive && info.sampleRate > 0 ? `${info.sampleRate} ${ui.hz}` : '—'}
								</dd>
							</div>
							<div class="border-b border-line/70 pb-3 sm:border-0 sm:pb-0">
								<dt class="text-[0.68rem] font-medium text-muted">{ui.infoChannels}</dt>
								<dd class="mt-1 text-sm font-bold text-ink">{isActive ? channelsLabel : '—'}</dd>
							</div>
							<div class="min-w-0">
								<dt class="text-[0.68rem] font-medium text-muted">{ui.infoDevice}</dt>
								<dd class="mt-1 break-words text-xs font-bold leading-relaxed text-ink">
									{isActive ? selectedDeviceLabel : '—'}
								</dd>
							</div>
						</dl>
					</div>
				</>
			)}
		</div>
	);
}
