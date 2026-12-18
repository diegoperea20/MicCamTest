export interface CapabilityReport {
	secureContext: boolean;
	mediaDevices: boolean;
	getUserMedia: boolean;
	enumerateDevices: boolean;
	mediaRecorder: boolean;
	audioContext: boolean;
	setSinkId: boolean;
	selectAudioOutput: boolean;
}

export interface MediaDevicesWithOutput extends MediaDevices {
	selectAudioOutput?: (options?: { deviceId?: string }) => Promise<MediaDeviceInfo>;
}

export function detectCapabilities(): CapabilityReport {
	if (typeof window === 'undefined' || typeof navigator === 'undefined') {
		return {
			secureContext: false,
			mediaDevices: false,
			getUserMedia: false,
			enumerateDevices: false,
			mediaRecorder: false,
			audioContext: false,
			setSinkId: false,
			selectAudioOutput: false,
		};
	}

	const mediaDevices = navigator.mediaDevices as MediaDevicesWithOutput | undefined;
	const hasAudioContext =
		typeof window.AudioContext === 'function' ||
		typeof (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext === 'function';
	const hasSetSinkId =
		typeof HTMLMediaElement !== 'undefined' &&
		typeof (HTMLMediaElement.prototype as HTMLMediaElement & { setSinkId?: unknown }).setSinkId ===
			'function';

	return {
		secureContext: window.isSecureContext === true,
		mediaDevices: Boolean(mediaDevices),
		getUserMedia: typeof mediaDevices?.getUserMedia === 'function',
		enumerateDevices: typeof mediaDevices?.enumerateDevices === 'function',
		mediaRecorder: typeof window.MediaRecorder !== 'undefined',
		audioContext: hasAudioContext,
		setSinkId: hasSetSinkId,
		selectAudioOutput: typeof mediaDevices?.selectAudioOutput === 'function',
	};
}

export function canCapture(caps: CapabilityReport): boolean {
	return caps.secureContext && caps.mediaDevices && caps.getUserMedia;
}

export function canRecord(caps: CapabilityReport): boolean {
	return canCapture(caps) && caps.mediaRecorder;
}
