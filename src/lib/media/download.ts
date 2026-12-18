/** Clicks a temporary anchor to save a blob URL with the given file name. */
export function triggerDownload(url: string, filename: string): void {
	if (typeof document === 'undefined') return;
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.rel = 'noopener';
	anchor.style.display = 'none';
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
}

/** Creates a temporary object URL for a Blob, downloads it, then revokes the URL. */
export function downloadBlob(blob: Blob, filename: string, revokeDelayMs = 1500): void {
	const url = URL.createObjectURL(blob);
	triggerDownload(url, filename);
	window.setTimeout(() => URL.revokeObjectURL(url), revokeDelayMs);
}
