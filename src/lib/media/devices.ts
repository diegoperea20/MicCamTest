import type { Locale } from '../../data/site';

export type DeviceKind = 'audioinput' | 'audiooutput' | 'videoinput';

const FALLBACK_NOUNS: Record<Locale, Record<DeviceKind, string>> = {
	es: {
		audioinput: 'Micrófono',
		audiooutput: 'Altavoz',
		videoinput: 'Cámara',
	},
	en: {
		audioinput: 'Microphone',
		audiooutput: 'Speaker',
		videoinput: 'Camera',
	},
};

export async function listDevices(kind: DeviceKind): Promise<MediaDeviceInfo[]> {
	if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return [];
	const all = await navigator.mediaDevices.enumerateDevices();
	return all.filter((device) => device.kind === kind);
}

export function fallbackDeviceLabel(kind: DeviceKind, index: number, locale: Locale): string {
	return `${FALLBACK_NOUNS[locale][kind]} ${index + 1}`;
}

export function deviceOptionLabel(device: MediaDeviceInfo, index: number, locale: Locale): string {
	const label = device.label?.trim();
	if (label) return label;
	return fallbackDeviceLabel(device.kind as DeviceKind, index, locale);
}

export function subscribeToDeviceChanges(callback: () => void): () => void {
	if (typeof navigator === 'undefined' || !navigator.mediaDevices?.addEventListener) {
		return () => undefined;
	}
	const mediaDevices = navigator.mediaDevices;
	mediaDevices.addEventListener('devicechange', callback);
	return () => mediaDevices.removeEventListener('devicechange', callback);
}
