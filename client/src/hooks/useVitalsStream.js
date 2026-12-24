import { useEffect, useRef } from "react";

const STREAM_URL = "http://localhost:4000/api/iot/stream";

/**
 * Opens a real-time Server-Sent Events (SSE) connection for the signed-in patient
 * and invokes `onUpdate` whenever an IoT device sends BP, fall, or blood sugar data.
 */
export const useVitalsStream = (token, onUpdate) => {
	const callbackRef = useRef(onUpdate);
	callbackRef.current = onUpdate;

	useEffect(() => {
		if (!token) return;

		const source = new EventSource(
			`${STREAM_URL}?token=${encodeURIComponent(token)}`
		);

		source.addEventListener("vitals_update", (event) => {
			try {
				const payload = JSON.parse(event.data);
				callbackRef.current?.(payload);
			} catch (err) {
				callbackRef.current?.(null);
			}
		});

		source.onerror = () => {
			// Browser EventSource automatically retries connection with backoff
		};

		return () => {
			source.close();
		};
	}, [token]);
};
