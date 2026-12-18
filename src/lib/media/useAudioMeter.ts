import { useEffect, useRef } from 'preact/hooks';
import { computePeak, computeRms, isClipping, linearToDbfs, METER_FLOOR_DB } from './meter';

export interface MeterReading {
	/** RMS level in dBFS (clamped between -60 and 0). */
	db: number;
	/** Peak sample level in dBFS (clamped between -60 and 0). */
	peakDb: number;
	/** Linear peak amplitude (0..1+). */
	peakLinear: number;
	clipping: boolean;
	/** Copy of the current time-domain samples for waveform drawing. */
	samples: Float32Array;
}

export const SILENT_READING: MeterReading = {
	db: METER_FLOOR_DB,
	peakDb: METER_FLOOR_DB,
	peakLinear: 0,
	clipping: false,
	samples: new Float32Array(0),
};

export function analyzeSamples(samples: Float32Array): MeterReading {
	const rms = computeRms(samples);
	const peakLinear = computePeak(samples);
	return {
		db: linearToDbfs(rms),
		peakDb: linearToDbfs(peakLinear),
		peakLinear,
		clipping: isClipping(peakLinear),
		samples,
	};
}

type AudioContextConstructor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | null {
	if (typeof window === 'undefined') return null;
	const legacy = (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
	if (typeof window.AudioContext === 'function') return window.AudioContext;
	return typeof legacy === 'function' ? legacy : null;
}

/**
 * Analyses a live MediaStream with an AnalyserNode. The analyser is never
 * connected to the destination, so the microphone is not played back and
 * cannot cause acoustic feedback.
 */
export function useAudioMeter(
	stream: MediaStream | null,
	onReading: (reading: MeterReading) => void,
	options: { active?: boolean; throttleMs?: number } = {},
): void {
	const callbackRef = useRef(onReading);
	const active = options.active ?? true;
	const throttleMs = options.throttleMs ?? 32;

	useEffect(() => {
		callbackRef.current = onReading;
	}, [onReading]);

	useEffect(() => {
		if (!stream || !active) return;
		const AudioCtor = getAudioContextConstructor();
		if (!AudioCtor) return;

		let context: AudioContext;
		try {
			context = new AudioCtor({ latencyHint: 'interactive' });
		} catch {
			context = new AudioCtor();
		}

		const source = context.createMediaStreamSource(stream);
		const analyser = context.createAnalyser();
		analyser.fftSize = 1024;
		analyser.smoothingTimeConstant = 0.2;
		source.connect(analyser);

		const buffer = new Float32Array(analyser.fftSize);
		let rafId = 0;
		let lastEmit = 0;
		let cancelled = false;

		const tick = (time: number) => {
			if (cancelled) return;
			if (time - lastEmit >= throttleMs) {
				lastEmit = time;
				analyser.getFloatTimeDomainData(buffer);
				const copy = new Float32Array(buffer);
				callbackRef.current(analyzeSamples(copy));
			}
			rafId = requestAnimationFrame(tick);
		};

		void context.resume().catch(() => undefined);
		rafId = requestAnimationFrame(tick);

		return () => {
			cancelled = true;
			cancelAnimationFrame(rafId);
			try {
				source.disconnect();
			} catch {
				// Already disconnected.
			}
			try {
				analyser.disconnect();
			} catch {
				// Already disconnected.
			}
			void context.close().catch(() => undefined);
		};
	}, [stream, active, throttleMs]);
}
