import { useEffect, useState } from 'preact/hooks';
import { detectCapabilities, type CapabilityReport } from './capabilities';

/** Returns null during SSR/first render, then the detected browser capabilities. */
export function useCapabilities(): CapabilityReport | null {
	const [caps, setCaps] = useState<CapabilityReport | null>(null);

	useEffect(() => {
		setCaps(detectCapabilities());
	}, []);

	return caps;
}
