import type { ClipSelection } from './waveform';

interface CanvasSurface {
	ctx: CanvasRenderingContext2D;
	width: number;
	height: number;
	dpr: number;
}

const DECK_LINE = '#f4f4f5';
const DECK_LINE_SOFT = 'rgba(244, 244, 245, 0.55)';

function prepareCanvas(canvas: HTMLCanvasElement): CanvasSurface | null {
	const rect = canvas.getBoundingClientRect();
	if (rect.width <= 0 || rect.height <= 0) return null;
	const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
	const width = Math.max(1, Math.round(rect.width * dpr));
	const height = Math.max(1, Math.round(rect.height * dpr));
	if (canvas.width !== width) canvas.width = width;
	if (canvas.height !== height) canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) return null;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.clearRect(0, 0, width, height);
	return { ctx, width, height, dpr };
}

function drawBaseline({ ctx, width, height, dpr }: CanvasSurface): void {
	ctx.save();
	ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
	ctx.lineWidth = Math.max(1, dpr);
	ctx.beginPath();
	ctx.moveTo(0, height / 2);
	ctx.lineTo(width, height / 2);
	ctx.stroke();
	ctx.restore();
}

/**
 * Draws a live time-domain waveform on the dark media deck. Used by the
 * microphone tester and the voice recorder while capturing.
 */
export function drawLiveWaveform(canvas: HTMLCanvasElement, samples: Float32Array): void {
	const surface = prepareCanvas(canvas);
	if (!surface) return;
	const { ctx, width, height, dpr } = surface;
	drawBaseline(surface);

	const count = samples.length;
	const pad = 6 * dpr;
	const amplitude = Math.max(1, height / 2 - pad);

	ctx.save();
	ctx.lineJoin = 'round';
	ctx.lineCap = 'round';
	ctx.lineWidth = Math.max(1.5 * dpr, 1.5);

	if (count === 0) {
		ctx.strokeStyle = DECK_LINE_SOFT;
		ctx.globalAlpha = 0.55;
		ctx.beginPath();
		ctx.moveTo(0, height / 2);
		ctx.lineTo(width, height / 2);
		ctx.stroke();
		ctx.restore();
		return;
	}

	const gradient = ctx.createLinearGradient(0, 0, width, 0);
	gradient.addColorStop(0, '#a1a1aa');
	gradient.addColorStop(0.55, DECK_LINE);
	gradient.addColorStop(1, '#e4e4e7');
	ctx.strokeStyle = gradient;
	ctx.shadowColor = 'rgba(255, 255, 255, 0.35)';
	ctx.shadowBlur = 9 * dpr;

	ctx.beginPath();
	for (let i = 0; i < count; i += 1) {
		const x = count === 1 ? width / 2 : (i / (count - 1)) * width;
		const value = Math.max(-1, Math.min(1, samples[i] ?? 0));
		const y = height / 2 - value * amplitude;
		if (i === 0) ctx.moveTo(x, y);
		else ctx.lineTo(x, y);
	}
	ctx.stroke();
	ctx.restore();
}

/**
 * Draws the static peak envelope of a decoded clip with the selected range
 * highlighted, plus a playhead marker. Used by the voice recorder editor.
 */
export function drawClipWaveform(
	canvas: HTMLCanvasElement,
	peaks: Float32Array,
	durationMs: number,
	selection: ClipSelection,
	playheadMs: number,
): void {
	const surface = prepareCanvas(canvas);
	if (!surface) return;
	const { ctx, width, height, dpr } = surface;
	const safeDuration = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 0;
	const safeStart = Math.max(0, Math.min(safeDuration, selection.startMs));
	const safeEnd = Math.max(safeStart, Math.min(safeDuration, selection.endMs));
	const startFraction = safeDuration > 0 ? safeStart / safeDuration : 0;
	const endFraction = safeDuration > 0 ? safeEnd / safeDuration : 1;

	// Selected range tint.
	if (safeDuration > 0 && safeEnd > safeStart) {
		ctx.save();
		ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
		ctx.fillRect(startFraction * width, 0, Math.max(1, (endFraction - startFraction) * width), height);
		ctx.restore();
	}

	drawBaseline(surface);

	const count = peaks.length;
	const center = height / 2;
	const amplitude = Math.max(1, height / 2 - 8 * dpr);

	ctx.save();
	ctx.lineCap = 'round';
	ctx.lineWidth = Math.max(1.4 * dpr, Math.min(3 * dpr, (width / Math.max(1, count)) * 0.55));

	if (count === 0) {
		ctx.restore();
		return;
	}

	const selectedGradient = ctx.createLinearGradient(0, 0, 0, height);
	selectedGradient.addColorStop(0, '#fafafa');
	selectedGradient.addColorStop(0.45, DECK_LINE);
	selectedGradient.addColorStop(1, '#a1a1aa');
	const dimColor = 'rgba(161, 161, 170, 0.34)';

	let currentSelected: boolean | null = null;
	ctx.beginPath();
	for (let i = 0; i < count; i += 1) {
		const centerTime = ((i + 0.5) / count) * safeDuration;
		const inSelection =
			safeDuration > 0 ? centerTime >= safeStart && centerTime <= safeEnd : false;
		if (currentSelected !== null && currentSelected !== inSelection) {
			// Stroke the batch drawn so far with its colour.
			ctx.strokeStyle = currentSelected ? selectedGradient : dimColor;
			if (currentSelected) {
				ctx.shadowColor = 'rgba(255, 255, 255, 0.28)';
				ctx.shadowBlur = 7 * dpr;
			} else {
				ctx.shadowBlur = 0;
			}
			ctx.stroke();
			ctx.beginPath();
		}
		currentSelected = inSelection;

		const x = ((i + 0.5) / count) * width;
		const value = Math.max(0, Math.min(1, peaks[i] ?? 0));
		const half = Math.max(0.9 * dpr, value * amplitude);
		ctx.moveTo(x, center - half);
		ctx.lineTo(x, center + half);
	}
	if (currentSelected !== null) {
		ctx.strokeStyle = currentSelected ? selectedGradient : dimColor;
		if (currentSelected) {
			ctx.shadowColor = 'rgba(255, 255, 255, 0.28)';
			ctx.shadowBlur = 7 * dpr;
		} else {
			ctx.shadowBlur = 0;
		}
		ctx.stroke();
	}
	ctx.restore();

	// Playhead line and knob.
	if (safeDuration > 0) {
		const fraction = Math.max(0, Math.min(1, playheadMs / safeDuration));
		const x = fraction * width;
		ctx.save();
		ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
		ctx.lineWidth = Math.max(1, dpr);
		ctx.beginPath();
		ctx.moveTo(x, 4 * dpr);
		ctx.lineTo(x, height - 4 * dpr);
		ctx.stroke();
		ctx.fillStyle = '#f8fafc';
		ctx.beginPath();
		ctx.arc(x, 6 * dpr, 2.6 * dpr, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	}
}
