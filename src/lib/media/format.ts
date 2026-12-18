function pad(value: number): string {
	return String(value).padStart(2, '0');
}

/** Formats milliseconds as mm:ss, or h:mm:ss for recordings of an hour or more. */
export function formatDuration(milliseconds: number): string {
	const totalSeconds = Math.max(0, Math.floor((Number.isFinite(milliseconds) ? milliseconds : 0) / 1000));
	const seconds = totalSeconds % 60;
	const minutes = Math.floor(totalSeconds / 60) % 60;
	const hours = Math.floor(totalSeconds / 3600);
	if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`;
	return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Formats milliseconds like an audio editor: mm:ss.d (or h:mm:ss.d for long
 * recordings), using a decimal point for stable alignment in timecodes.
 */
export function formatTimecode(milliseconds: number): string {
	const safe = Number.isFinite(milliseconds) ? Math.max(0, milliseconds) : 0;
	const totalTenths = Math.floor(safe / 100);
	const tenths = totalTenths % 10;
	const totalSeconds = Math.floor(totalTenths / 10);
	const seconds = totalSeconds % 60;
	const minutes = Math.floor(totalSeconds / 60) % 60;
	const hours = Math.floor(totalSeconds / 3600);
	if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}.${tenths}`;
	return `${pad(minutes)}:${pad(seconds)}.${tenths}`;
}

/** Replaces the extension of a download name while keeping its base. */
export function replaceFileExtension(fileName: string, extension: string): string {
	const cleanExtension = extension.replace(/^\.+/, '');
	const base = fileName.replace(/\.[^./\\]+$/, '');
	return cleanExtension ? `${base}.${cleanExtension}` : base;
}

/** Formats a byte count with one decimal at most, using the page locale. */
export function formatBytes(bytes: number, locale: 'es' | 'en' = 'es'): string {
	if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
	const units = ['B', 'KB', 'MB', 'GB'];
	const exponent = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
	const value = bytes / 1024 ** exponent;
	const formatted = new Intl.NumberFormat(locale, {
		maximumFractionDigits: exponent === 0 ? 0 : 1,
		minimumFractionDigits: 0,
	}).format(value);
	return `${formatted} ${units[exponent]}`;
}

function fileTimestamp(date: Date): string {
	return [
		date.getFullYear(),
		pad(date.getMonth() + 1),
		pad(date.getDate()),
		'-',
		pad(date.getHours()),
		pad(date.getMinutes()),
		pad(date.getSeconds()),
	].join('');
}

/** Builds a collision-resistant, human-readable download name. */
export function buildRecordingFileName(prefix: string, extension: string, date: Date = new Date()): string {
	return `${prefix}-${fileTimestamp(date)}.${extension}`;
}

export function buildSnapshotFileName(prefix = 'miccamtest-foto', date: Date = new Date()): string {
	return buildRecordingFileName(prefix, 'png', date);
}
