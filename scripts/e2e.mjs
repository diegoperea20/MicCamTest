import { mkdirSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE = process.env.E2E_BASE_URL || 'http://localhost:4321';
const OUT = path.join(os.tmpdir(), 'miccamtest-e2e');
mkdirSync(OUT, { recursive: true });

const CHROME =
	process.env.CHROME_PATH ||
	[
		'C:/Program Files/Google/Chrome/Application/chrome.exe',
		'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	].find((candidate) => {
		try {
			readFileSync(candidate, { flag: 'r' });
			return true;
		} catch {
			return false;
		}
	});

if (!CHROME) {
	console.error('Chrome or Edge was not found. Set CHROME_PATH.');
	process.exit(1);
}

let passed = 0;
const failures = [];

function check(name, condition, details = '') {
	if (condition) {
		passed += 1;
		console.log(`  ok  ${name}`);
	} else {
		failures.push(`${name}${details ? ` — ${details}` : ''}`);
		console.log(`  FAIL ${name}${details ? ` — ${details}` : ''}`);
	}
}

async function section(name, fn) {
	console.log(`\n== ${name} ==`);
	try {
		await fn();
	} catch (error) {
		failures.push(`${name}: ${error.message}`);
		console.log(`  FAIL threw: ${error.stack || error}`);
	}
}

const browser = await chromium.launch({
	executablePath: CHROME,
	headless: true,
	args: [
		'--use-fake-ui-for-media-stream',
		'--use-fake-device-for-media-stream',
		'--autoplay-policy=no-user-gesture-required',
	],
});
const context = await browser.newContext({
	permissions: ['camera', 'microphone'],
	acceptDownloads: true,
	viewport: { width: 1280, height: 900 },
});

async function newPage(pathname) {
	const page = await context.newPage();
	const pageErrors = [];
	const consoleErrors = [];
	page.on('pageerror', (error) => pageErrors.push(error.message));
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(msg.text());
	});
	await page.goto(`${BASE}${pathname}`, { waitUntil: 'networkidle' });
	return { page, pageErrors, consoleErrors };
}

async function meanVideoBrightness(page, selector = 'video') {
	return page.evaluate((sel) => {
		const video = document.querySelector(sel);
		if (!video) return { error: 'no video' };
		const canvas = document.createElement('canvas');
		canvas.width = 160;
		canvas.height = 90;
		const ctx = canvas.getContext('2d');
		ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
		const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
		let sum = 0;
		for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
		return {
			meanBrightness: sum / (data.length / 4),
			videoWidth: video.videoWidth,
			videoHeight: video.videoHeight,
			readyState: video.readyState,
			paused: video.paused,
		};
	}, selector);
}

async function pageText(page) {
	return page.evaluate(() => document.querySelector('main')?.innerText ?? document.body.innerText);
}

/** Largest max-min RGB channel spread across all rgb()/rgba() values in a CSS string. */
function maxChromaInCss(cssText) {
	let max = 0;
	for (const match of cssText.matchAll(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/g)) {
		const channels = [Number(match[1]), Number(match[2]), Number(match[3])];
		if (channels.some((value) => !Number.isFinite(value))) continue;
		max = Math.max(max, Math.max(...channels) - Math.min(...channels));
	}
	return max;
}

/** Reads computed deck styles and waveform canvas pixels to verify a neutral black/gray palette. */
async function deckColorAudit(page) {
	const audit = await page.evaluate(() => {
		const collect = (element) => {
			if (!element) return '';
			const style = getComputedStyle(element);
			return [
				style.color,
				style.backgroundColor,
				style.backgroundImage,
				style.borderColor,
				style.boxShadow,
			].join(' ');
		};
		const selectors = ['.media-deck', '.deck-round-btn', '.deck-save-btn', '.deck-icon-btn', '.deck-handle-pill'];
		const css = Object.fromEntries(selectors.map((selector) => [selector, collect(document.querySelector(selector))]));
		const canvas = document.querySelector('.media-deck canvas');
		let canvasMaxChroma = 0;
		let painted = 0;
		if (canvas && canvas.width > 0 && canvas.height > 0) {
			const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
			for (let i = 0; i < data.length; i += 4) {
				if (data[i + 3] <= 24) continue;
				painted += 1;
				const chroma = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]);
				if (chroma > canvasMaxChroma) canvasMaxChroma = chroma;
			}
		}
		return { css, canvasMaxChroma, painted };
	});
	const cssEntries = Object.entries(audit.css).map(([selector, css]) => ({
		selector,
		chroma: maxChromaInCss(css),
	}));
	const maxCssChroma = Math.max(0, ...cssEntries.map((entry) => entry.chroma));
	return {
		maxCssChroma,
		canvasMaxChroma: audit.canvasMaxChroma,
		painted: audit.painted,
		offenders: cssEntries.filter((entry) => entry.chroma > 16),
	};
}

/** Samples the ARIA meter for a short window and returns the loudest reading observed. */
async function peakMeterReading(page, { timeoutMs = 7000, threshold = -30 } = {}) {
	return page.evaluate(
		({ timeoutMs: limit, threshold: target }) =>
			new Promise((resolve) => {
				const started = performance.now();
				let peak = -60;
				let valueText = '';
				const tick = () => {
					const meter = document.querySelector('[role="meter"]');
					if (meter) {
						const now = Number(meter.getAttribute('aria-valuenow'));
						if (Number.isFinite(now) && now > peak) {
							peak = now;
							valueText = meter.getAttribute('aria-valuetext') || '';
						}
					}
					if (peak > target || performance.now() - started > limit) {
						resolve({ peak, valueText });
						return;
					}
					setTimeout(tick, 25);
				};
				tick();
			}),
		{ timeoutMs, threshold },
	);
}

await section('Bilingual routes respond and render', async () => {
	const routes = [
		['/', 'Prueba tu micrófono, cámara y sonido en segundos', 'Prueba, graba y descarga'],
		['/en/', 'Test your microphone, camera and sound in seconds', 'MicCamTest'],
		['/probar-microfono/', 'Activar micrófono'],
		['/en/mic-test/', 'Start microphone'],
		['/probar-auriculares/', 'Tonos de prueba'],
		['/en/speaker-test/', 'Test tones'],
		['/probar-camara/', 'Activar cámara'],
		['/en/camera-test/', 'Start camera'],
		['/grabar-voz/', 'Lista para grabar'],
		['/en/voice-recorder/', 'Ready to record'],
		['/grabar-video/', 'Activar cámara y micrófono'],
		['/en/video-recorder/', 'Start camera and microphone'],
		['/privacidad/', 'Privacidad'],
		['/en/privacy/', 'Privacy'],
	];
	for (const [route, ...needles] of routes) {
		const response = await context.request.get(`${BASE}${route}`);
		const html = await response.text();
		const ok = response.ok() && needles.every((needle) => html.includes(needle));
		check(`${route} returns 200 with expected copy`, ok, `status=${response.status()}`);
		const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
		const alternates = Array.from(html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)).map(
			(match) => `${match[1]}=${match[2]}`,
		);
		check(`${route} has canonical + 3 hreflang links`, Boolean(canonical) && alternates.length === 3, alternates.join(','));
		const footer = /<footer[\s\S]*?<\/footer>/.exec(html)?.[0] ?? '';
		const githubLinks = Array.from(footer.matchAll(/<a\b[^>]*href="https:\/\/github\.com\/diegoperea20"[^>]*>/g)).map(
			(match) => match[0],
		);
		const hasIconButton = githubLinks.some(
			(tag) =>
				/aria-label="[^"]*GitHub[^"]*"/.test(tag) &&
				/target="_blank"/.test(tag) &&
				/rel="noopener noreferrer"/.test(tag),
		);
		check(
			`${route} footer credits the author with a GitHub icon button`,
			footer.includes('Created by') &&
				footer.includes('Diego Ivan Perea Montealegre') &&
				githubLinks.length >= 2 &&
				hasIconButton &&
				/<svg[^>]*>[\s\S]*?<\/svg>/.test(footer),
			JSON.stringify({ githubLinks: githubLinks.length, hasIconButton }),
		);
	}
});

await section('Microphone tester (ES) live deck', async () => {
	const { page, pageErrors, consoleErrors } = await newPage('/probar-microfono/');
	const idleDeck = await page.evaluate(() => ({
		deck: Boolean(document.querySelector('.media-deck')),
		standby: document.querySelector('.media-deck')?.innerText.includes('EN ESPERA'),
		meter: Boolean(document.querySelector('[role="meter"]')),
		infoItems: document.querySelectorAll('.panel-soft dl > div').length,
	}));
	check('idle deck renders standby badge, meter and info items', idleDeck.deck && idleDeck.standby && idleDeck.meter && idleDeck.infoItems === 4, JSON.stringify(idleDeck));

	await page.getByRole('button', { name: 'Activar micrófono' }).click();
	await page.getByRole('button', { name: 'Detener micrófono' }).waitFor({ timeout: 10000 });
	// The fake microphone beeps periodically: sample the meter so a brief burst is not missed.
	const micPeak = await peakMeterReading(page);

	const live = await page.evaluate(() => {
		const meter = document.querySelector('[role="meter"]');
		const canvas = document.querySelector('.media-deck canvas');
		let canvasPixels = 0;
		if (canvas && canvas.width > 0 && canvas.height > 0) {
			const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
			for (let i = 3; i < data.length; i += 4) if (data[i] > 0) canvasPixels += 1;
		}
		return {
			badge: document.querySelector('.media-deck')?.innerText.includes('EN DIRECTO'),
			db: Number(meter?.getAttribute('aria-valuenow')),
			valueText: meter?.getAttribute('aria-valuetext'),
			canvasPixels,
			state: Array.from(document.querySelectorAll('.panel-soft dt')).map((dt) => ({
				label: dt.textContent,
				value: dt.nextElementSibling?.textContent,
			})),
			heading: document.querySelector('.panel h2')?.textContent,
		};
	});
	check('live badge and active heading appear', live.badge && live.heading === 'Nivel de entrada', JSON.stringify(live.badge));
	check(
		'meter reports a live dB value',
		micPeak.peak > -30 && /dBFS/.test(micPeak.valueText),
		JSON.stringify({ ...micPeak, dbAtRead: live.db, textAtRead: live.valueText }),
	);
	check('waveform canvas has painted pixels', live.canvasPixels > 100, `pixels=${live.canvasPixels}`);
	const micColors = await deckColorAudit(page);
	check(
		'mic deck uses a neutral black/gray palette',
		micColors.painted > 100 && micColors.maxCssChroma <= 16 && micColors.canvasMaxChroma <= 16,
		JSON.stringify(micColors),
	);
	check('detected signal info is populated', live.state.some((item) => item.label === 'Estado' && item.value === 'Activa') && live.state.some((item) => String(item.value).includes('Hz')), JSON.stringify(live.state));
	await page.screenshot({ path: path.join(OUT, 'mic-live.png') });

	await page.getByRole('button', { name: 'Detener micrófono' }).click();
	await page.getByRole('button', { name: 'Activar micrófono' }).waitFor({ timeout: 5000 });
	check('stopping mic returns to standby', (await pageText(page)).includes('Micrófono desactivado'));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await section('Voice recorder waveform editor (ES)', async () => {
	const { page, pageErrors, consoleErrors } = await newPage('/grabar-voz/');
	check('idle deck shows standby', (await page.locator('.media-deck').innerText()).includes('EN ESPERA'));

	await page.getByRole('button', { name: 'Grabar', exact: true }).click();
	await page.getByRole('button', { name: 'Pausar', exact: true }).waitFor({ timeout: 10000 });
	// The fake microphone beeps periodically: sample the meter so a brief burst is not missed.
	const voicePeak = await peakMeterReading(page);
	const recordingState = await page.evaluate(() => ({
		deckText: document.querySelector('.media-deck')?.innerText,
		canvasPixels: (() => {
			const canvas = document.querySelector('.media-deck canvas');
			if (!canvas || !canvas.width) return 0;
			const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
			let count = 0;
			for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count += 1;
			return count;
		})(),
	}));
	check('recording deck shows REC badge and live timer', /\bREC\b/.test(recordingState.deckText || '') && /0:0\d\.\d/.test(recordingState.deckText || ''), recordingState.deckText?.slice(0, 80));
	check(
		'live meter and waveform are active while recording',
		voicePeak.peak > -30 && /dBFS/.test(voicePeak.valueText) && recordingState.canvasPixels > 100,
		JSON.stringify({ peak: voicePeak, canvasPixels: recordingState.canvasPixels, deck: recordingState.deckText }),
	);
	await page.screenshot({ path: path.join(OUT, 'voice-recording.png') });

	await page.getByRole('button', { name: 'Pausar', exact: true }).click();
	await page.getByRole('button', { name: 'Reanudar', exact: true }).waitFor({ timeout: 5000 });
	check('paused state is shown', (await page.locator('.media-deck').innerText()).includes('EN PAUSA'));
	await page.waitForTimeout(400);
	await page.getByRole('button', { name: 'Reanudar', exact: true }).click();
	await page.getByRole('button', { name: 'Pausar', exact: true }).waitFor({ timeout: 5000 });
	await page.waitForTimeout(900);
	await page.getByRole('button', { name: 'Detener', exact: true }).click();

	const startHandle = page.getByRole('slider', { name: 'Inicio del tramo seleccionado' });
	const endHandle = page.getByRole('slider', { name: 'Fin del tramo seleccionado' });
	await startHandle.waitFor({ timeout: 15000 });
	await endHandle.waitFor({ timeout: 5000 });

	const initial = {
		start: Number(await startHandle.getAttribute('aria-valuenow')),
		end: Number(await endHandle.getAttribute('aria-valuenow')),
		max: Number(await endHandle.getAttribute('aria-valuemax')),
		startText: await startHandle.getAttribute('aria-valuetext'),
		text: await pageText(page),
	};
	check(
		'editor opens with full-range selection and full-clip output',
		initial.max > 1000 &&
			initial.start === 0 &&
			Math.abs(initial.end - initial.max) <= 2 &&
			initial.text.includes('Grabación completa') &&
			initial.text.includes('.webm') &&
			initial.text.includes('WebM'),
		JSON.stringify({ start: initial.start, end: initial.end, max: initial.max, startText: initial.startText }),
	);
	const readFormatOptions = (targetPage) =>
		targetPage.evaluate(() =>
			Array.from(document.querySelectorAll('input[name="voice-output-format"]')).map((input) => ({
				value: input.value,
				checked: input.checked,
				label: input.closest('label')?.innerText.trim() ?? '',
			})),
		);
	const fullFormats = await readFormatOptions(page);
	check(
		'full recording offers Original, WAV and MP3 with Original selected',
		fullFormats.length === 3 &&
			fullFormats.some((option) => option.value === 'original' && option.checked && /Original/.test(option.label)) &&
			fullFormats.some((option) => option.value === 'wav' && !option.checked && option.label === 'WAV') &&
			fullFormats.some((option) => option.value === 'mp3' && !option.checked && /MP3/.test(option.label)),
		JSON.stringify(fullFormats),
	);
	const voiceColors = await deckColorAudit(page);
	check(
		'voice editor deck uses a neutral black/gray palette',
		voiceColors.painted > 100 && voiceColors.maxCssChroma <= 16 && voiceColors.canvasMaxChroma <= 16,
		JSON.stringify(voiceColors),
	);
	await page.screenshot({ path: path.join(OUT, 'voice-editor-full.png') });

	// Keyboard: move the start handle 500 ms to the right.
	await startHandle.focus();
	for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
	await page.waitForTimeout(150);
	const afterKeys = {
		start: Number(await startHandle.getAttribute('aria-valuenow')),
		end: Number(await endHandle.getAttribute('aria-valuenow')),
		strip: await page.evaluate(() => {
			const label = Array.from(document.querySelectorAll('p')).find(
				(node) => node.textContent?.trim().toLowerCase() === 'se guardará como',
			);
			return label?.parentElement?.parentElement?.innerText ?? '';
		}),
	};
	check('ArrowRight nudges start handle by 100 ms each', Math.abs(afterKeys.start - 500) <= 2, `start=${afterKeys.start}`);
	check('end handle stays fixed when start moves', afterKeys.end === initial.end, `end=${afterKeys.end}`);
	check(
		'trimmed output switches to WAV with .wav name',
		afterKeys.strip.includes('WAV · PCM 16 bits') && /\.wav\b/.test(afterKeys.strip) && !/\.webm\b/.test(afterKeys.strip),
		JSON.stringify(afterKeys.strip),
	);
	const trimmedFormats = await readFormatOptions(page);
	check(
		'trimmed selection offers WAV and MP3 with WAV selected',
		trimmedFormats.length === 2 &&
			!trimmedFormats.some((option) => option.value === 'original') &&
			trimmedFormats.some((option) => option.value === 'wav' && option.checked) &&
			trimmedFormats.some((option) => option.value === 'mp3' && !option.checked),
		JSON.stringify(trimmedFormats),
	);
	const trimmedHint = await page.evaluate(() => document.getElementById('voice-format-hint')?.textContent?.trim() ?? '');
	check(
		'trimmed selection explains WAV and MP3 export without mentioning the original',
		trimmedHint.includes('WAV o MP3') && !/original/i.test(trimmedHint),
		trimmedHint,
	);

	// Pointer drag: move the end handle to ~72% of the waveform track.
	const trackBox = await page.locator('.media-deck [role="group"]').boundingBox();
	const endBox = await endHandle.boundingBox();
	await page.mouse.move(endBox.x + endBox.width / 2, endBox.y + endBox.height / 2);
	await page.mouse.down();
	await page.mouse.move(trackBox.x + trackBox.width * 0.72, endBox.y + endBox.height / 2, { steps: 10 });
	await page.mouse.up();
	await page.waitForTimeout(150);
	const afterDrag = {
		start: Number(await startHandle.getAttribute('aria-valuenow')),
		end: Number(await endHandle.getAttribute('aria-valuenow')),
		max: initial.max,
	};
	check(
		'pointer drag moves end handle to ~72% of the track',
		Math.abs(afterDrag.end - afterDrag.max * 0.72) <= afterDrag.max * 0.03,
		JSON.stringify(afterDrag),
	);
	check('start handle stays fixed while end moves', afterDrag.start === afterKeys.start, `start=${afterDrag.start}`);

	// Keyboard on end handle: one ArrowLeft removes 100 ms.
	await endHandle.focus();
	await page.keyboard.press('ArrowLeft');
	await page.waitForTimeout(100);
	const afterLeft = Number(await endHandle.getAttribute('aria-valuenow'));
	check('ArrowLeft nudges end handle back by 100 ms', Math.abs(afterDrag.end - afterLeft - 100) <= 3, `before=${afterDrag.end} after=${afterLeft}`);

	const selected = {
		start: Number(await startHandle.getAttribute('aria-valuenow')),
		end: Number(await endHandle.getAttribute('aria-valuenow')),
	};
	check('selection cannot cross the minimum length', selected.end - selected.start >= 100 && selected.start >= 0, JSON.stringify(selected));

	// Preview playback should start near the selection start and stop at its end.
	const playButton = page.getByRole('button', { name: 'Reproducir selección' });
	await playButton.click();
	const pauseButton = page.getByRole('button', { name: 'Pausar reproducción' });
	await pauseButton.waitFor({ timeout: 3000 });
	await page.waitForTimeout(250);
	const playingAudio = await page.evaluate(() => {
		const audio = document.querySelector('.media-deck audio');
		return audio
			? { paused: audio.paused, currentTime: audio.currentTime, src: audio.currentSrc.slice(0, 5) }
			: null;
	});
	check(
		'preview plays audio from the selected range',
		Boolean(playingAudio) &&
			playingAudio.paused === false &&
			playingAudio.currentTime >= selected.start / 1000 - 0.05 &&
			playingAudio.currentTime < selected.end / 1000 + 0.05,
		JSON.stringify({ playingAudio, selected }),
	);
	await playButton.waitFor({ timeout: 5000 });
	const stoppedAudio = await page.evaluate(() => {
		const audio = document.querySelector('.media-deck audio');
		return audio ? { paused: audio.paused, currentTime: audio.currentTime } : null;
	});
	check(
		'preview stops at the end of the selection and rewinds',
		Boolean(stoppedAudio) && stoppedAudio.paused === true && Math.abs(stoppedAudio.currentTime - selected.start / 1000) < 0.08,
		JSON.stringify(stoppedAudio),
	);

	// Save: download the selected clip as MP3 and verify filename, header and decoded duration.
	const expectedMs = selected.end - selected.start;
	await page.getByRole('radio', { name: /MP3/ }).check();
	const mp3Strip = await page.evaluate(() => {
		const label = Array.from(document.querySelectorAll('p')).find(
			(node) => node.textContent?.trim().toLowerCase() === 'se guardará como',
		);
		return label?.parentElement?.parentElement?.innerText ?? '';
	});
	check(
		'choosing MP3 updates the output to .mp3 with the MP3 format label',
		mp3Strip.includes('MP3 · 128 kbps') && /\.mp3\b/.test(mp3Strip) && !/\.wav\b/.test(mp3Strip) && !/\.webm\b/.test(mp3Strip),
		JSON.stringify(mp3Strip),
	);
	const mp3DownloadPromise = page.waitForEvent('download', { timeout: 15000 });
	await page.getByRole('button', { name: 'Guardar', exact: true }).click();
	const mp3Download = await mp3DownloadPromise;
	const mp3Path = path.join(OUT, 'trimmed.mp3');
	await mp3Download.saveAs(mp3Path);
	const mp3Bytes = readFileSync(mp3Path);
	const mp3HeaderValid =
		(mp3Bytes[0] === 0x49 && mp3Bytes[1] === 0x44 && mp3Bytes[2] === 0x33) ||
		(mp3Bytes[0] === 0xff && (mp3Bytes[1] & 0xe0) === 0xe0);
	check(
		'downloaded MP3 has a valid MPEG audio header',
		mp3HeaderValid && mp3Bytes.byteLength > 1000,
		JSON.stringify({ size: mp3Bytes.byteLength, head: mp3Bytes.subarray(0, 8).toString('hex') }),
	);
	check(
		'MP3 filename uses .mp3',
		/\.mp3$/.test(mp3Download.suggestedFilename()) && !/\.wav$/.test(mp3Download.suggestedFilename()),
		mp3Download.suggestedFilename(),
	);
	const mp3Decoded = await page.evaluate(async (base64) => {
		const binary = atob(base64);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
		const context = new AudioContext();
		try {
			const buffer = await context.decodeAudioData(bytes.buffer);
			return {
				durationMs: buffer.duration * 1000,
				channels: buffer.numberOfChannels,
				sampleRate: buffer.sampleRate,
			};
		} catch (error) {
			return { error: String(error) };
		} finally {
			await context.close().catch(() => undefined);
		}
	}, mp3Bytes.toString('base64'));
	check(
		'MP3 decodes in the browser and matches the selected duration',
		!mp3Decoded.error &&
			mp3Decoded.channels >= 1 &&
			mp3Decoded.sampleRate >= 16000 &&
			Math.abs(mp3Decoded.durationMs - expectedMs) < 180,
		JSON.stringify({ ...mp3Decoded, expectedMs }),
	);
	check('download feedback is announced', (await pageText(page)).includes('Descarga iniciada'));

	// Switch back to WAV and verify the trimmed WAV download.
	await page.getByRole('radio', { name: /WAV/ }).check();
	const wavDownloadPromise = page.waitForEvent('download', { timeout: 10000 });
	await page.getByRole('button', { name: 'Guardar', exact: true }).click();
	const download = await wavDownloadPromise;
	const wavPath = path.join(OUT, 'trimmed.wav');
	await download.saveAs(wavPath);
	const wav = readFileSync(wavPath);
	const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
	const header = {
		riff: wav.toString('ascii', 0, 4),
		wave: wav.toString('ascii', 8, 12),
		format: view.getUint16(20, true),
		channels: view.getUint16(22, true),
		sampleRate: view.getUint32(24, true),
		bits: view.getUint16(34, true),
		dataSize: view.getUint32(40, true),
		fileSize: wav.byteLength,
		suggestedName: download.suggestedFilename(),
	};
	const wavDurationMs = (header.dataSize / (header.sampleRate * header.channels * (header.bits / 8))) * 1000;
	check(
		'downloaded file is a valid 16-bit PCM WAV',
		header.riff === 'RIFF' && header.wave === 'WAVE' && header.format === 1 && header.bits === 16 && header.dataSize === header.fileSize - 44 && header.sampleRate > 0 && header.channels >= 1,
		JSON.stringify(header),
	);
	check('downloaded filename uses .wav', /\.wav$/.test(header.suggestedName) && !/\.webm$/.test(header.suggestedName), header.suggestedName);
	check(
		'WAV duration matches the selected range',
		Math.abs(wavDurationMs - expectedMs) < 80,
		`wav=${wavDurationMs.toFixed(1)}ms expected=${expectedMs}ms`,
	);
	check('download feedback is announced', (await pageText(page)).includes('Descarga iniciada'));
	await page.screenshot({ path: path.join(OUT, 'voice-editor-trimmed.png') });

	// Starting over releases the editor and audio element.
	await page.getByRole('button', { name: 'Grabar de nuevo' }).click();
	await page.getByRole('button', { name: 'Grabar', exact: true }).waitFor({ timeout: 5000 });
	const afterReset = await page.evaluate(() => ({
		sliders: document.querySelectorAll('[role="slider"]').length,
		audios: document.querySelectorAll('audio').length,
		strip: document.querySelector('main')?.innerText.includes('Grabar de nuevo'),
	}));
	check('record again resets to idle and removes the editor', afterReset.sliders === 0 && afterReset.audios === 0 && !afterReset.strip, JSON.stringify(afterReset));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await section('Voice recorder decode fallback (ES)', async () => {
	const page = await context.newPage();
	const pageErrors = [];
	const consoleErrors = [];
	page.on('pageerror', (error) => pageErrors.push(error.message));
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(msg.text());
	});
	// Force Web Audio decoding to fail before the page loads, as some browsers do with MediaRecorder output.
	await page.addInitScript(() => {
		const proto = window.AudioContext && window.AudioContext.prototype;
		if (!proto) return;
		proto.decodeAudioData = function (_data, _success, fail) {
			if (typeof fail === 'function') {
				setTimeout(() => fail(new DOMException('Simulated decode failure', 'EncodingError')), 0);
			}
		};
	});
	await page.goto(`${BASE}/grabar-voz/`, { waitUntil: 'networkidle' });

	await page.getByRole('button', { name: 'Grabar', exact: true }).click();
	await page.getByRole('button', { name: 'Pausar', exact: true }).waitFor({ timeout: 10000 });
	await page.waitForTimeout(1300);
	await page.getByRole('button', { name: 'Detener', exact: true }).click();

	const notice = page.getByText('No se pudo dibujar la forma de onda');
	await notice.waitFor({ timeout: 15000 });
	await page.waitForFunction(
		() => {
			const audio = document.querySelector('audio[controls]');
			return Boolean(audio) && audio.readyState >= 1 && !audio.error;
		},
		undefined,
		{ timeout: 8000 },
	);
	const fallback = await page.evaluate(() => {
		const audio = document.querySelector('audio[controls]');
		return {
			nativeAudios: document.querySelectorAll('audio[controls]').length,
			totalAudios: document.querySelectorAll('audio').length,
			sliders: document.querySelectorAll('[role="slider"]').length,
			audioReadyState: audio?.readyState ?? 0,
			audioError: audio?.error?.code ?? null,
			audioSrc: audio?.getAttribute('src')?.slice(0, 5) ?? '',
			text: document.querySelector('main')?.innerText ?? '',
		};
	});
	check(
		'decode failure shows the warning and a native audio player instead of the editor',
		fallback.nativeAudios === 1 &&
			fallback.totalAudios === 1 &&
			fallback.sliders === 0 &&
			fallback.audioSrc === 'blob:' &&
			fallback.audioReadyState >= 1 &&
			fallback.audioError === null,
		JSON.stringify({ ...fallback, text: undefined }),
	);
	// MediaRecorder blobs may report an unknown duration until fully parsed, so confirm playback advances instead.
	const fallbackPlayback = await page.evaluate(async () => {
		const audio = document.querySelector('audio[controls]');
		if (!audio) return { error: 'no audio' };
		try {
			await audio.play();
		} catch (error) {
			return { playError: String(error) };
		}
		await new Promise((resolve) => setTimeout(resolve, 350));
		const state = { paused: audio.paused, currentTime: audio.currentTime };
		audio.pause();
		return state;
	});
	check(
		'native player plays the recording in the fallback',
		!fallbackPlayback.error && !fallbackPlayback.playError && fallbackPlayback.paused === false && fallbackPlayback.currentTime > 0.05,
		JSON.stringify(fallbackPlayback),
	);
	check(
		'fallback explains the problem and offers Save and record again',
		fallback.text.includes('No se pudo dibujar la forma de onda en este navegador') &&
			fallback.text.includes('Guardar') &&
			fallback.text.includes('Grabar de nuevo') &&
			fallback.text.includes('Grabación completa'),
		fallback.text.slice(0, 260),
	);
	await page.screenshot({ path: path.join(OUT, 'voice-decode-fallback.png') });

	const downloadPromise = page.waitForEvent('download', { timeout: 10000 });
	await page.getByRole('button', { name: 'Guardar', exact: true }).click();
	const download = await downloadPromise;
	const fallbackPath = path.join(OUT, 'fallback-original.webm');
	await download.saveAs(fallbackPath);
	const bytes = readFileSync(fallbackPath);
	const head = bytes.subarray(0, 4).toString('hex');
	check(
		'fallback Save downloads the original recording unchanged',
		bytes.byteLength > 1000 && /\.webm$/.test(download.suggestedFilename()) && head === '1a45dfa3',
		JSON.stringify({ name: download.suggestedFilename(), size: bytes.byteLength, head }),
	);
	check('fallback Save announces the download', (await pageText(page)).includes('Descarga iniciada'));

	await page.getByRole('button', { name: 'Grabar de nuevo' }).click();
	await page.getByRole('button', { name: 'Grabar', exact: true }).waitFor({ timeout: 5000 });
	const afterReset = await page.evaluate(() => ({
		audios: document.querySelectorAll('audio').length,
		sliders: document.querySelectorAll('[role="slider"]').length,
	}));
	check('fallback record again returns to idle', afterReset.audios === 0 && afterReset.sliders === 0, JSON.stringify(afterReset));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await section('Video recorder produces playable non-black video', async () => {
	const { page, pageErrors, consoleErrors } = await newPage('/grabar-video/');
	await page.getByRole('button', { name: 'Activar cámara y micrófono' }).click();
	await page.getByRole('button', { name: 'Grabar', exact: true }).waitFor({ timeout: 15000 });
	await page.waitForTimeout(800);

	const preview = await meanVideoBrightness(page);
	check(
		'live preview shows bright camera frames',
		preview.videoWidth >= 640 && preview.videoHeight >= 480 && preview.readyState >= 2 && preview.meanBrightness > 15,
		JSON.stringify(preview),
	);
	const previewHasStream = await page.evaluate(() => {
		const video = document.querySelector('video');
		return Boolean(video?.srcObject) && video.srcObject.getTracks().every((track) => track.readyState === 'live');
	});
	check('preview uses the live media stream', previewHasStream);

	await page.getByRole('button', { name: 'Grabar', exact: true }).click();
	await page.getByRole('button', { name: 'Detener', exact: true }).waitFor({ timeout: 5000 });
	await page.waitForTimeout(2400);
	await page.screenshot({ path: path.join(OUT, 'video-recording.png') });
	await page.getByRole('button', { name: 'Detener', exact: true }).click();

	const recordedVideo = page.locator('video[controls]');
	await recordedVideo.waitFor({ timeout: 15000 });
	await page.waitForTimeout(600);

	const playback = await page.evaluate(async () => {
		const video = document.querySelector('video[controls]');
		if (!video) return { error: 'no playback video' };
		video.muted = true;
		const meta = {
			src: video.getAttribute('src')?.slice(0, 5),
			hasSrcObject: Boolean(video.srcObject),
			videoWidth: video.videoWidth,
			videoHeight: video.videoHeight,
			duration: video.duration,
			readyState: video.readyState,
		};
		if (video.readyState < 2) {
			await new Promise((resolve) => {
				video.addEventListener('loadeddata', resolve, { once: true });
				setTimeout(resolve, 3000);
			});
		}
		try {
			await video.play();
		} catch (error) {
			return { ...meta, playError: String(error) };
		}
		await new Promise((resolve) => setTimeout(resolve, 800));
		const canvas = document.createElement('canvas');
		canvas.width = 160;
		canvas.height = 90;
		const ctx = canvas.getContext('2d');
		ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
		const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
		let sum = 0;
		let brightPixels = 0;
		for (let i = 0; i < data.length; i += 4) {
			const value = (data[i] + data[i + 1] + data[i + 2]) / 3;
			sum += value;
			if (value > 25) brightPixels += 1;
		}
		const source = video.currentSrc || video.getAttribute('src') || '';
		let blob = null;
		if (source) {
			const response = await fetch(source);
			const bytes = new Uint8Array(await response.arrayBuffer());
			blob = {
				source: source.slice(0, 5),
				size: bytes.byteLength,
				head: Array.from(bytes.slice(0, 4))
					.map((b) => b.toString(16).padStart(2, '0'))
					.join(''),
			};
		}
		return {
			...meta,
			after: {
				videoWidth: video.videoWidth,
				videoHeight: video.videoHeight,
				readyState: video.readyState,
				paused: video.paused,
				currentTime: video.currentTime,
				duration: video.duration,
				meanBrightness: sum / (data.length / 4),
				brightRatio: brightPixels / (data.length / 4),
			},
			blob,
		};
	});
	check(
		'recorded playback loads real 1280x720 frames',
		!playback.error &&
			!playback.playError &&
			playback.videoWidth === 1280 &&
			playback.videoHeight === 720 &&
			(playback.after?.videoWidth ?? 0) === 1280,
		JSON.stringify(playback),
	);
	check(
		'recorded playback is not black',
		(playback.after?.meanBrightness ?? 0) > 15 && (playback.after?.brightRatio ?? 0) > 0.3,
		JSON.stringify(playback.after),
	);
	check(
		'recorded video plays with a finite duration',
		Boolean(playback.after) && playback.after.paused === false && playback.after.currentTime > 0.1 && Number.isFinite(playback.after.duration),
		JSON.stringify(playback.after),
	);
	const blob = playback.blob;
	const blobHeadValid =
		Boolean(blob) && (/^1a45dfa3$/.test(blob.head || '') || /^000000[0-9a-f]{2}$/.test(blob.head || ''));
	check(
		'recorded player loads a non-empty WebM/MP4 blob',
		Boolean(blob) && blob.size > 20000 && blob.source === 'blob:' && blobHeadValid,
		JSON.stringify(blob),
	);
	await page.screenshot({ path: path.join(OUT, 'video-recorded.png') });

	// Default option: original recording downloads untouched.
	const originalDownloadPromise = page.waitForEvent('download', { timeout: 10000 });
	await page.getByRole('button', { name: 'Descargar video', exact: true }).click();
	const originalDownload = await originalDownloadPromise;
	const originalPath = path.join(OUT, 'video-original.webm');
	await originalDownload.saveAs(originalPath);
	const originalBytes = readFileSync(originalPath);
	const originalHead = originalBytes.subarray(0, 4).toString('hex');
	check(
		'Original option downloads the untouched WebM recording',
		/\.webm$/.test(originalDownload.suggestedFilename()) &&
			originalBytes.byteLength > 20000 &&
			(/^1a45dfa3$/.test(originalHead) || /^000000[0-9a-f]{2}$/.test(originalHead)),
		JSON.stringify({ name: originalDownload.suggestedFilename(), size: originalBytes.byteLength, head: originalHead }),
	);
	check('original video download announces completion', (await pageText(page)).includes('Descarga iniciada'));

	const videoFormats = await page.evaluate(() =>
		Array.from(document.querySelectorAll('input[name="video-output-format"]')).map((input) => ({
			value: input.value,
			checked: input.checked,
			label: input.closest('label')?.innerText.trim() ?? '',
		})),
	);
	check(
		'video output offers Original and MP4 with Original selected',
		videoFormats.length === 2 &&
			videoFormats.some((option) => option.value === 'original' && option.checked && /Original/.test(option.label)) &&
			videoFormats.some((option) => option.value === 'mp4' && !option.checked && /MP4 · H\.264 \+ AAC/.test(option.label)),
		JSON.stringify(videoFormats),
	);
	const readVideoOutput = () =>
		page.evaluate(() => {
			const label = Array.from(document.querySelectorAll('p')).find(
				(node) => node.textContent?.trim().toLowerCase() === 'se guardará como',
			);
			return label?.parentElement?.parentElement?.innerText ?? '';
		});
	check(
		'original video output shows the recorded .webm name',
		/\.webm\b/.test(await readVideoOutput()) && !/\.mp4\b/.test(await readVideoOutput()),
		await readVideoOutput(),
	);

	await page.getByRole('radio', { name: /MP4/ }).check();
	const mp4Strip = await readVideoOutput();
	check(
		'choosing MP4 updates the output to .mp4 with H.264 + AAC',
		mp4Strip.includes('MP4 · H.264 + AAC') && /\.mp4\b/.test(mp4Strip) && !/\.webm\b/.test(mp4Strip),
		JSON.stringify(mp4Strip),
	);
	check(
		'MP4 download button replaces the direct link',
		(await page.getByRole('button', { name: 'Descargar MP4' }).count()) === 1 &&
			(await page.locator('a[download]').count()) === 0,
	);
	await page.screenshot({ path: path.join(OUT, 'video-recorder-mp4.png') });

	const mp4DownloadPromise = page.waitForEvent('download', { timeout: 60000 });
	await page.getByRole('button', { name: 'Descargar MP4' }).click();
	const mp4Download = await mp4DownloadPromise;
	const mp4Path = path.join(OUT, 'converted.mp4');
	await mp4Download.saveAs(mp4Path);
	const mp4Bytes = readFileSync(mp4Path);
	check(
		'converted MP4 download uses .mp4 and a valid ISO BMFF header',
		/\.mp4$/.test(mp4Download.suggestedFilename()) &&
			mp4Bytes.byteLength > 20000 &&
			mp4Bytes.toString('ascii', 4, 8) === 'ftyp' &&
			mp4Bytes.includes(Buffer.from('moov')),
		JSON.stringify({
			name: mp4Download.suggestedFilename(),
			size: mp4Bytes.byteLength,
			head: mp4Bytes.subarray(0, 12).toString('hex'),
			headAscii: mp4Bytes.subarray(4, 8).toString('ascii'),
		}),
	);
	check('MP4 download announces completion', (await pageText(page)).includes('Descarga iniciada'));

	const mp4Playback = await page.evaluate(async (base64) => {
		const binary = atob(base64);
		const bytes = new Uint8Array(binary.length);
		for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
		const url = URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' }));
		const video = document.createElement('video');
		video.muted = true;
		video.playsInline = true;
		video.preload = 'auto';
		video.src = url;
		document.body.appendChild(video);
		try {
			await new Promise((resolve, reject) => {
				const timer = setTimeout(() => reject(new Error('metadata timeout')), 8000);
				video.addEventListener(
					'loadeddata',
					() => {
						clearTimeout(timer);
						resolve();
					},
					{ once: true },
				);
				video.addEventListener(
					'error',
					() => {
						clearTimeout(timer);
						reject(new Error(`media error ${video.error?.code ?? 'unknown'}`));
					},
					{ once: true },
				);
				video.load();
			});
			await video.play();
			await new Promise((resolve) => setTimeout(resolve, 700));
			const canvas = document.createElement('canvas');
			canvas.width = 160;
			canvas.height = 90;
			const ctx = canvas.getContext('2d');
			ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
			const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
			let sum = 0;
			for (let i = 0; i < data.length; i += 4) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
			const state = {
				videoWidth: video.videoWidth,
				videoHeight: video.videoHeight,
				duration: video.duration,
				meanBrightness: sum / (data.length / 4),
				paused: video.paused,
				currentTime: video.currentTime,
			};
			video.pause();
			return state;
		} catch (error) {
			return { error: String(error) };
		} finally {
			video.remove();
			URL.revokeObjectURL(url);
		}
	}, mp4Bytes.toString('base64'));
	check(
		'converted MP4 plays 1280x720 non-black frames with a finite duration',
		!mp4Playback.error &&
			mp4Playback.videoWidth === 1280 &&
			mp4Playback.videoHeight === 720 &&
			mp4Playback.meanBrightness > 15 &&
			mp4Playback.paused === false &&
			mp4Playback.currentTime > 0.1 &&
			Number.isFinite(mp4Playback.duration),
		JSON.stringify(mp4Playback),
	);

	await page.getByRole('button', { name: 'Grabar de nuevo' }).click();
	await page.getByRole('button', { name: 'Activar cámara y micrófono' }).waitFor({ timeout: 5000 });
	check('record again returns to the preview placeholder', (await pageText(page)).includes('Tu cámara y tu micrófono, listos para grabar'));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await section('Video recorder MP4 fallback (ES)', async () => {
	const page = await context.newPage();
	const pageErrors = [];
	const consoleErrors = [];
	page.on('pageerror', (error) => pageErrors.push(error.message));
	page.on('console', (msg) => {
		if (msg.type() === 'error') consoleErrors.push(msg.text());
	});
	// Hide WebCodecs before the page loads to simulate a browser that cannot encode MP4.
	await page.addInitScript(() => {
		for (const key of ['VideoEncoder', 'AudioEncoder', 'VideoDecoder', 'AudioDecoder']) {
			try {
				Object.defineProperty(window, key, { value: undefined, configurable: true, writable: true });
			} catch {
				// Ignore non-configurable properties.
			}
		}
	});
	await page.goto(`${BASE}/grabar-video/`, { waitUntil: 'networkidle' });

	await page.getByRole('button', { name: 'Activar cámara y micrófono' }).click();
	await page.getByRole('button', { name: 'Grabar', exact: true }).waitFor({ timeout: 15000 });
	await page.waitForTimeout(800);
	await page.getByRole('button', { name: 'Grabar', exact: true }).click();
	await page.getByRole('button', { name: 'Detener', exact: true }).waitFor({ timeout: 5000 });
	await page.waitForTimeout(1500);
	await page.getByRole('button', { name: 'Detener', exact: true }).click();
	await page.locator('video[controls]').waitFor({ timeout: 15000 });

	check(
		'WebCodecs encoders are unavailable in the fallback scenario',
		await page.evaluate(() => typeof window.VideoEncoder === 'undefined' && typeof window.AudioEncoder === 'undefined'),
	);
	await page.getByRole('radio', { name: /MP4/ }).check();
	const convertButton = page.getByRole('button', { name: 'Descargar MP4' });
	check('MP4 option is offered before conversion', (await convertButton.count()) === 1);
	await convertButton.click();
	const alert = page.getByRole('alert');
	await alert.waitFor({ timeout: 15000 });
	const alertText = (await alert.innerText()).trim();
	check(
		'failed MP4 conversion shows an explanatory alert',
		alertText.includes('No se pudo convertir el video a MP4') && alertText.includes('descargar el archivo original'),
		alertText,
	);
	const afterFailure = await page.evaluate(() => ({
		originalChecked: document.querySelector('input[name="video-output-format"][value="original"]')?.checked ?? false,
		mp4Disabled: document.querySelector('input[name="video-output-format"][value="mp4"]')?.disabled ?? null,
		downloadButtonDisabled: document.querySelector('main button.btn-primary')?.disabled ?? null,
		text: document.getElementById('video-format-hint')?.parentElement?.parentElement?.innerText ?? '',
	}));
	check(
		'failed conversion falls back to the Original option without disabling MP4 retry',
		afterFailure.originalChecked === true &&
			afterFailure.mp4Disabled === false &&
			afterFailure.downloadButtonDisabled === false &&
			/\.webm\b/.test(afterFailure.text) &&
			!/\.mp4\b/.test(afterFailure.text),
		JSON.stringify(afterFailure),
	);
	await page.screenshot({ path: path.join(OUT, 'video-mp4-fallback.png') });

	const fallbackDownloadPromise = page.waitForEvent('download', { timeout: 10000 });
	await page.getByRole('button', { name: 'Descargar video', exact: true }).click();
	const fallbackDownload = await fallbackDownloadPromise;
	const fallbackPath = path.join(OUT, 'video-fallback-original.webm');
	await fallbackDownload.saveAs(fallbackPath);
	const fallbackBytes = readFileSync(fallbackPath);
	const fallbackHead = fallbackBytes.subarray(0, 4).toString('hex');
	check(
		'original video remains downloadable after a failed MP4 conversion',
		/\.webm$/.test(fallbackDownload.suggestedFilename()) &&
			fallbackBytes.byteLength > 20000 &&
			(/^1a45dfa3$/.test(fallbackHead) || /^000000[0-9a-f]{2}$/.test(fallbackHead)),
		JSON.stringify({ name: fallbackDownload.suggestedFilename(), size: fallbackBytes.byteLength, head: fallbackHead }),
	);
	check('fallback download announces completion and clears the alert', (await page.getByRole('alert').count()) === 0 && (await pageText(page)).includes('Descarga iniciada'));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await section('Camera tester live preview (ES)', async () => {
	const { page, pageErrors, consoleErrors } = await newPage('/probar-camara/');
	await page.getByRole('button', { name: 'Activar cámara' }).click();
	await page.getByRole('button', { name: 'Detener cámara' }).waitFor({ timeout: 10000 });
	await page.waitForTimeout(900);
	const preview = await meanVideoBrightness(page);
	const text = await pageText(page);
	check('camera preview is live and bright', preview.videoWidth >= 640 && preview.readyState >= 2 && preview.meanBrightness > 15, JSON.stringify(preview));
	check('camera info and live status are shown', text.includes('EN DIRECTO') && text.includes('Resolución') && text.includes('Cámara activa'));
	await page.screenshot({ path: path.join(OUT, 'camera-live.png') });
	await page.getByRole('button', { name: 'Detener cámara' }).click();
	await page.getByRole('button', { name: 'Activar cámara' }).waitFor({ timeout: 5000 });
	check('camera stops cleanly', (await pageText(page)).includes('Cámara desactivada'));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await section('Speaker tester plays generated tones (ES)', async () => {
	const { page, pageErrors, consoleErrors } = await newPage('/probar-auriculares/');
	await page.getByRole('button', { name: /Ambos/ }).click();
	await page.getByRole('button', { name: 'Detener tono' }).waitFor({ timeout: 8000 });
	await page.waitForTimeout(500);
	const audio = await page.evaluate(() => {
		const element = document.querySelector('audio');
		return element
			? { src: element.currentSrc.slice(0, 5), paused: element.paused, currentTime: element.currentTime, duration: element.duration }
			: null;
	});
	check(
		'tone plays from an in-memory blob',
		Boolean(audio) && audio.src === 'blob:' && audio.paused === false && audio.currentTime > 0.05,
		JSON.stringify(audio),
	);
	check('playing status updates', (await pageText(page)).includes('Sonando ahora'));
	await page.getByRole('button', { name: 'Detener tono' }).click();
	await page.getByRole('button', { name: 'Detener tono' }).waitFor({ state: 'detached', timeout: 5000 });
	check('tone stops and controls reset', (await pageText(page)).includes('Listo para reproducir'));
	check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
	check('no console errors', consoleErrors.length === 0, consoleErrors.join(' | '));
	await page.close();
});

await browser.close();

console.log(`\n${passed} checks passed, ${failures.length} failed. Screenshots: ${OUT}`);
if (failures.length > 0) {
	console.log('Failures:');
	for (const failure of failures) console.log(` - ${failure}`);
	process.exit(1);
}
