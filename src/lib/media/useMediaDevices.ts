import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { listDevices, subscribeToDeviceChanges, type DeviceKind } from './devices';

/**
 * Keeps the current list of media devices in sync with `devicechange` events.
 * `refreshKey` can be bumped to force a reload (for example after permission
 * is granted and labels become available).
 */
export function useMediaDevices(kind: DeviceKind, refreshKey: unknown = 0) {
	const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
	const [loaded, setLoaded] = useState(false);
	const mountedRef = useRef(true);
	const requestRef = useRef(0);

	const refresh = useCallback(async () => {
		const requestId = (requestRef.current += 1);
		try {
			const next = await listDevices(kind);
			if (mountedRef.current && requestId === requestRef.current) {
				setDevices(next);
				setLoaded(true);
			}
		} catch {
			if (mountedRef.current && requestId === requestRef.current) setLoaded(true);
		}
	}, [kind]);

	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
		};
	}, []);

	useEffect(() => {
		void refresh();
		return subscribeToDeviceChanges(() => {
			void refresh();
		});
	}, [refresh, refreshKey]);

	return { devices, loaded, refresh };
}
