import { useEffect } from 'preact/hooks';

/** Warns before leaving the page while a recording is in progress. */
export function useBeforeUnload(active: boolean): void {
	useEffect(() => {
		if (!active || typeof window === 'undefined') return;
		const handler = (event: BeforeUnloadEvent) => {
			event.preventDefault();
			event.returnValue = '';
		};
		window.addEventListener('beforeunload', handler);
		return () => window.removeEventListener('beforeunload', handler);
	}, [active]);
}
