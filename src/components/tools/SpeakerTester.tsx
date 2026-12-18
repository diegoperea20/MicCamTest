import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Locale } from '../../data/site';
import type { MediaErrorCode } from '../../i18n/errors';
import { TOOLS_UI } from '../../i18n/tools';
import type { MediaDevicesWithOutput } from '../../lib/media/capabilities';
import { deviceOptionLabel } from '../../lib/media/devices';
import { classifyMediaError } from '../../lib/media/errors';
import { createToneBlob, type ToneId } from '../../lib/media/tones';
import { useCapabilities } from '../../lib/media/useCapabilities';
import { useMediaDevices } from '../../lib/media/useMediaDevices';
import { Icon } from '../Icon';
import { ErrorAlert, LoadingNotice, Notice, StatusPill } from './shared';

type SinkAudioElement = HTMLAudioElement & { setSinkId?: (deviceId: string) => Promise<void> };

interface OutputOption {
	deviceId: string;
	label: string;
}

interface Props {
	locale: Locale;
}

export default function SpeakerTester({ locale }: Props) {
	const ui = TOOLS_UI[locale].speakers;
	const caps = useCapabilities();

	const [selectedOutputId, setSelectedOutputId] = useState('');
	const [pickedDevice, setPickedDevice] = useState<OutputOption | null>(null);
	const [refreshKey, setRefreshKey] = useState(0);
	const [playing, setPlaying] = useState<ToneId | null>(null);
	const [volume, setVolume] = useState(0.35);
	const [errorCode, setErrorCode] = useState<MediaErrorCode | null>(null);
	const [choosingOutput, setChoosingOutput] = useState(false);

	const { devices: outputDevices, loaded: outputsLoaded } = useMediaDevices('audiooutput', refreshKey);
	const audioRef = useRef<HTMLAudioElement | null>(null);
	const urlsRef = useRef<Map<ToneId, string>>(new Map());
	const playTokenRef = useRef(0);
	const playingRef = useRef<ToneId | null>(null);

	useEffect(() => {
		playingRef.current = playing;
	}, [playing]);

	const toneOptions: Array<{ id: ToneId; label: string; hint: string }> = [
		{ id: 'left', label: ui.left, hint: ui.leftHint },
		{ id: 'right', label: ui.right, hint: ui.rightHint },
		{ id: 'both', label: ui.both, hint: ui.bothHint },
		{ id: 'sweep', label: ui.sweep, hint: ui.sweepHint },
	];

	const outputOptions = useMemo<OutputOption[]>(() => {
		const options: OutputOption[] = [];
		const seen = new Set<string>();
		outputDevices.forEach((device, index) => {
			if (!device.deviceId || seen.has(device.deviceId)) return;
			seen.add(device.deviceId);
			options.push({ deviceId: device.deviceId, label: deviceOptionLabel(device, index, locale) });
		});
		if (pickedDevice && !seen.has(pickedDevice.deviceId)) {
			options.push(pickedDevice);
		}
		return options;
	}, [outputDevices, pickedDevice, locale]);

	// Unmount cleanup: stop playback, cancel pending play requests and free WAV blobs.
	useEffect(() => {
		return () => {
			playTokenRef.current += 1;
			const audio = audioRef.current;
			if (audio) {
				audio.pause();
				audio.removeAttribute('src');
			}
			for (const url of urlsRef.current.values()) URL.revokeObjectURL(url);
			urlsRef.current.clear();
		};
	}, []);

	useEffect(() => {
		if (audioRef.current) audioRef.current.volume = volume;
	}, [volume]);

	// If the selected output disappears (unplugged), fall back to the default.
	useEffect(() => {
		if (!outputsLoaded || !selectedOutputId) return;
		if (outputOptions.some((option) => option.deviceId === selectedOutputId)) return;
		setSelectedOutputId('');
		setPickedDevice(null);
		if (playingRef.current) {
			setErrorCode('sink-not-found');
			setPlaying(null);
		}
		const audio = audioRef.current as SinkAudioElement | null;
		if (audio && typeof audio.setSinkId === 'function') {
			void audio.setSinkId('').catch(() => undefined);
		}
	}, [outputsLoaded, outputOptions, selectedOutputId]);

	const getToneUrl = useCallback((toneId: ToneId): string => {
		const cached = urlsRef.current.get(toneId);
		if (cached) return cached;
		const url = URL.createObjectURL(createToneBlob(toneId));
		urlsRef.current.set(toneId, url);
		return url;
	}, []);

	const stopTone = useCallback(() => {
		playTokenRef.current += 1;
		const audio = audioRef.current;
		if (audio) {
			audio.pause();
			try {
				audio.currentTime = 0;
			} catch {
				// Some browsers reject seeking before metadata is loaded.
			}
		}
		setPlaying(null);
	}, []);

	const applySink = useCallback(
		async (audio: SinkAudioElement, deviceId: string) => {
			if (typeof audio.setSinkId !== 'function') return;
			await audio.setSinkId(deviceId);
		},
		[],
	);

	const playTone = useCallback(
		async (toneId: ToneId) => {
			if (playingRef.current === toneId) {
				stopTone();
				return;
			}
			const audio = audioRef.current as SinkAudioElement | null;
			if (!audio) return;

			const token = playTokenRef.current + 1;
			playTokenRef.current = token;
			setErrorCode(null);
			audio.pause();
			audio.src = getToneUrl(toneId);
			audio.volume = volume;

			if (caps?.setSinkId && selectedOutputId) {
				try {
					await applySink(audio, selectedOutputId);
				} catch (error) {
					if (token !== playTokenRef.current) return;
					const code = classifyMediaError(error, 'speaker');
					setErrorCode(code);
					setPlaying(null);
					if (code === 'sink-not-found' || code === 'no-audio-output') {
						setSelectedOutputId('');
						setPickedDevice(null);
					}
					return;
				}
			}

			if (token !== playTokenRef.current) return;

			try {
				await audio.play();
			} catch {
				if (token !== playTokenRef.current) return;
				setPlaying(null);
				setErrorCode('playback-failed');
				return;
			}

			if (token !== playTokenRef.current) {
				audio.pause();
				return;
			}
			setPlaying(toneId);
		},
		[applySink, caps, getToneUrl, selectedOutputId, stopTone, volume],
	);

	/**
	 * selectAudioOutput() must run directly in the click handler, before any
	 * other await, so Chromium still considers the user activation valid.
	 */
	const chooseOutput = () => {
		const mediaDevices =
			typeof navigator !== 'undefined' ? (navigator.mediaDevices as MediaDevicesWithOutput | undefined) : undefined;
		if (typeof mediaDevices?.selectAudioOutput !== 'function') return;

		let selection: Promise<MediaDeviceInfo>;
		try {
			selection = mediaDevices.selectAudioOutput();
		} catch (error) {
			setErrorCode(classifyMediaError(error, 'speaker'));
			return;
		}

		setChoosingOutput(true);
		setErrorCode(null);

		void selection
			.then(async (device) => {
				const option: OutputOption = {
					deviceId: device.deviceId,
					label: device.label?.trim() || ui.selectedOutput,
				};
				setPickedDevice(option);
				setSelectedOutputId(device.deviceId);
				setRefreshKey((value) => value + 1);

				const audio = audioRef.current as SinkAudioElement | null;
				if (audio && typeof audio.setSinkId === 'function' && playingRef.current) {
					try {
						await audio.setSinkId(device.deviceId);
					} catch (error) {
						setErrorCode(classifyMediaError(error, 'speaker'));
						setPlaying(null);
					}
				}
			})
			.catch((error) => {
				setErrorCode(classifyMediaError(error, 'speaker'));
			})
			.finally(() => {
				setChoosingOutput(false);
			});
	};

	const handleOutputChange = async (value: string) => {
		const previous = selectedOutputId;
		setSelectedOutputId(value);
		setErrorCode(null);

		const audio = audioRef.current as SinkAudioElement | null;
		if (!audio || typeof audio.setSinkId !== 'function') return;
		try {
			await audio.setSinkId(value);
		} catch (error) {
			const code = classifyMediaError(error, 'speaker');
			setErrorCode(code);
			setSelectedOutputId(previous);
			setPlaying(null);
			audio.pause();
		}
	};

	const handleVolumeChange = (value: number) => {
		const safe = Math.max(0.05, Math.min(1, value));
		setVolume(safe);
	};

	const playingLabel = toneOptions.find((tone) => tone.id === playing)?.label ?? '';

	const toneBadge = (toneId: ToneId) => {
		if (toneId === 'sweep') return <Icon name="wave" class="h-5 w-5" />;
		if (toneId === 'both') {
			return (
				<span class="flex items-center gap-0.5 font-mono text-xs font-bold">
					<span>L</span>
					<span className="opacity-50">+</span>
					<span>R</span>
				</span>
			);
		}
		return <span class="font-mono text-sm font-bold">{toneId === 'left' ? 'L' : 'R'}</span>;
	};

	return (
		<div class="panel p-5 sm:p-7">
			<div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
				<div class="min-w-0">
					<StatusPill active={Boolean(playing)} tone={playing ? 'good' : 'neutral'}>
						{playing ? `${ui.playing}: ${playingLabel}` : ui.statusIdle}
					</StatusPill>
					<h2 class="mt-4 text-xl font-bold tracking-tight text-ink sm:text-2xl">
						{playing ? ui.activeNow : ui.idleTitle}
					</h2>
					<p class="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
						{playing ? `${playingLabel} · ${toneOptions.find((tone) => tone.id === playing)?.hint ?? ''}` : ui.idleBody}
					</p>
				</div>

				<div class="w-full shrink-0 rounded-2xl border border-line bg-surface-2/50 p-4 sm:w-64">
					<div class="flex items-center justify-between gap-3">
						<label for="tone-volume" class="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
							<Icon name="volume" class="h-4 w-4 text-muted" />
							{ui.volume}
						</label>
						<span class="font-mono text-xs font-bold text-muted">{Math.round(volume * 100)}%</span>
					</div>
					<input
						id="tone-volume"
						type="range"
						min="5"
						max="100"
						step="5"
						value={Math.round(volume * 100)}
						class="mt-3 h-2 w-full cursor-pointer accent-teal-600 dark:accent-teal-400"
						onInput={(event) => handleVolumeChange(Number((event.currentTarget as HTMLInputElement).value) / 100)}
					/>
				</div>
			</div>

			{errorCode && (
				<div class="mt-5">
					<ErrorAlert code={errorCode} locale={locale} />
				</div>
			)}

			<div class="mt-6">
				<div class="flex flex-wrap items-end justify-between gap-2">
					<div>
						<h3 class="text-sm font-bold text-ink">{ui.testsTitle}</h3>
						<p class="mt-1 text-xs leading-relaxed text-muted">{ui.testHint}</p>
					</div>
				</div>

				<div class="mt-4 grid gap-3 sm:grid-cols-2">
					{toneOptions.map((tone) => {
						const isPlaying = playing === tone.id;
						return (
							<button
								key={tone.id}
								type="button"
								aria-pressed={isPlaying}
								onClick={() => {
									void playTone(tone.id);
								}}
								class={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition duration-200 active:scale-[0.99] ${
									isPlaying
										? 'border-amber-500 bg-amber-500/10 shadow-[0_0_0_1px_rgba(245,158,11,0.35)]'
										: 'border-line bg-surface-2/40 hover:border-amber-500/50 hover:bg-amber-500/[0.06]'
								}`}
							>
								<span
									class={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
										isPlaying
											? 'bg-amber-500 text-white'
											: 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/25 dark:text-amber-300'
									}`}
								>
									{toneBadge(tone.id)}
								</span>
								<span class="min-w-0 flex-1">
									<span class="block text-[0.95rem] font-bold text-ink">{tone.label}</span>
									<span class="mt-0.5 block text-xs text-muted">{tone.hint}</span>
								</span>
								<span
									class={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
										isPlaying
											? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
											: 'bg-surface text-muted ring-1 ring-line group-hover:text-amber-700 dark:group-hover:text-amber-300'
									}`}
									aria-hidden="true"
								>
									{isPlaying ? (
										<span class="flex h-3.5 items-end gap-[3px]">
											<span class="eq-bar h-full w-[3px] rounded-full bg-current" />
											<span class="eq-bar h-full w-[3px] rounded-full bg-current [animation-delay:0.2s]" />
											<span class="eq-bar h-full w-[3px] rounded-full bg-current [animation-delay:0.4s]" />
										</span>
									) : (
										<Icon name="play" class="ml-0.5 h-3.5 w-3.5" />
									)}
								</span>
							</button>
						);
					})}
				</div>

				{playing && (
					<div class="mt-4">
						<button type="button" class="btn btn-secondary" onClick={stopTone}>
							<Icon name="stop" class="h-4 w-4" />
							{ui.stop}
						</button>
					</div>
				)}
			</div>

			<div class="panel-soft mt-6 p-5">
				<div class="flex items-start gap-3">
					<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/25 dark:text-amber-300">
						<Icon name="speakers" class="h-5 w-5" />
					</span>
					<div class="min-w-0">
						<h3 class="text-sm font-bold text-ink">{ui.outputLabel}</h3>
						<p class="mt-1 text-xs leading-relaxed text-muted">{ui.outputChangeHint}</p>
					</div>
				</div>

				{caps === null ? (
					<div class="mt-4">
						<LoadingNotice locale={locale} />
					</div>
				) : (
					<div class="mt-4 space-y-4">
						{caps.setSinkId && (
							<div class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
								<div>
									<label class="field-label" for="audio-output-select">
										{ui.outputDevicesLabel}
									</label>
									<select
										id="audio-output-select"
										class="select-field"
										value={selectedOutputId}
										onChange={(event) => {
											void handleOutputChange((event.currentTarget as HTMLSelectElement).value);
										}}
									>
										<option value="">{ui.defaultOutput}</option>
										{outputOptions.map((option) => (
											<option key={option.deviceId} value={option.deviceId}>
												{option.label}
											</option>
										))}
									</select>
									{outputsLoaded && outputOptions.length === 0 && (
										<p class="mt-1.5 text-xs leading-relaxed text-muted">{ui.outputNoDevices}</p>
									)}
								</div>
								{caps.selectAudioOutput && (
									<button
										type="button"
										class="btn btn-secondary w-full sm:w-auto"
										disabled={choosingOutput}
										onClick={chooseOutput}
									>
										<Icon name="volume" class="h-4 w-4" />
										{ui.chooseOutput}
									</button>
								)}
							</div>
						)}

						{caps.selectAudioOutput && (
							<p class="text-xs leading-relaxed text-muted">{ui.chooseOutputHint}</p>
						)}

						{!caps.setSinkId && (
							<Notice variant="warn" title={ui.unsupportedTitle}>
								<p>{ui.unsupportedBody}</p>
							</Notice>
						)}

						{caps.setSinkId && !caps.selectAudioOutput && (
							<Notice title={ui.limitedTitle}>
								<p>{ui.limitedBody}</p>
							</Notice>
						)}
					</div>
				)}
			</div>

			<audio
				ref={audioRef}
				class="hidden"
				preload="auto"
				onEnded={() => setPlaying(null)}
				onError={() => {
					if (playingRef.current) {
						setPlaying(null);
						setErrorCode('playback-failed');
					}
				}}
			/>
		</div>
	);
}
