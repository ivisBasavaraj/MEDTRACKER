import { useEffect, useMemo, useState } from "react";
import {
	CartesianGrid,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";
import { FaHeartbeat } from "react-icons/fa";
import "./pulse-rate-card.css";

const MAX_HISTORY_POINTS = 40;

export const addPulseReading = (history, reading) => {
	const bpm = Number(reading?.bpm);
	const recordedAt = reading.recordedAt || new Date().toISOString();
	if (history.some((point) => point.recordedAt === recordedAt)) return history;

	// Keep unavailable measurements as null points. Recharts then shows the
	// interruption in the signal instead of making a missing pulse look continuous.
	return [...history, {
		bpm: Number.isFinite(bpm) && bpm > 0 ? Math.round(bpm) : null,
		recordedAt,
	}].slice(-MAX_HISTORY_POINTS);
};

const timeLabel = (value) => {
	const date = new Date(value);
	return Number.isNaN(date.getTime())
		? "Just now"
		: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

// This is a visual pulse trace, not an ECG measurement. Each real BPM sample
// becomes one monitor-style beat; null telemetry deliberately remains a gap.
const makePulseTrace = (history) => history.flatMap((reading, readingIndex) => {
	if (!Number.isFinite(reading.bpm)) {
		return [{ x: readingIndex * 8, trace: null, bpm: null, recordedAt: reading.recordedAt }];
	}
	const beat = [0, 0.04, -0.1, 0.95, -0.32, 0.2, 0.03, 0];
	return beat.map((trace, beatIndex) => ({
		x: readingIndex * 8 + beatIndex,
		trace,
		bpm: reading.bpm,
		recordedAt: reading.recordedAt,
		isLabel: beatIndex === 0,
	}));
});

const PulseRateCard = ({ telemetry, history, loading, error }) => {
	const [now, setNow] = useState(() => Date.now());
	const current = telemetry?.latest || telemetry;
	const currentBpm = Number(current?.bpm);
	const hasCurrentBpm = Number.isFinite(currentBpm) && currentBpm > 0;
	const updatedAt = current?.recordedAt;
	const ageSeconds = updatedAt ? (now - new Date(updatedAt).getTime()) / 1000 : Infinity;
	const isLive = Number.isFinite(ageSeconds) && ageSeconds >= 0 && ageSeconds < 15;

	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 5000);
		return () => window.clearInterval(timer);
	}, []);

	const hasValidHistory = history.some((point) => Number.isFinite(point.bpm));
	const pulseTrace = useMemo(() => makePulseTrace(history), [history]);
	const traceTimeLabel = (value) => {
		const point = pulseTrace.find((entry) => entry.x === value && entry.isLabel);
		return point ? timeLabel(point.recordedAt) : "";
	};

	if (loading) {
		return <section className="pulse-rate-card pulse-rate-pending" aria-live="polite">Connecting to pulse signal…</section>;
	}

	if (error) {
		return <section className="pulse-rate-card pulse-rate-error" role="status">Pulse signal is unavailable. Reconnect the device to resume the graph.</section>;
	}

	return (
		<section className="pulse-rate-card" aria-label="Pulse rate trend" aria-live="polite">
			<div className="pulse-rate-title-row">
				<h3><FaHeartbeat aria-hidden="true" /> Pulse rate</h3>
				<span>Session trend</span>
			</div>
			<div className="pulse-rate-summary">
				<div>
					<p className="pulse-rate-eyebrow"><FaHeartbeat aria-hidden="true" /> Current device pulse</p>
					<div className="pulse-rate-value">
						<strong>{hasCurrentBpm ? Math.round(currentBpm) : "—"}</strong>
						<span>bpm</span>
					</div>
				</div>
				<div className={`pulse-rate-live ${isLive ? "is-live" : ""}`}>
					<span aria-hidden="true" />{isLive ? "Live" : "Awaiting pulse"}
				</div>
			</div>

			<div className="pulse-rate-chart" aria-label="Recent device pulse signal visualization">
				<span className="pulse-rate-chart-label">Pulse-signal visualization</span>
				{hasValidHistory ? (
					<ResponsiveContainer width="100%" height="100%">
						<LineChart data={pulseTrace} margin={{ top: 20, right: 8, left: -28, bottom: 0 }}>
							<CartesianGrid stroke="#dce4e1" strokeDasharray="1 4" />
							<XAxis dataKey="x" tickFormatter={traceTimeLabel} minTickGap={52} axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 10 }} />
							<YAxis domain={[-0.45, 1.05]} hide />
							<Tooltip labelFormatter={(_, payload) => timeLabel(payload?.[0]?.payload?.recordedAt)} formatter={(_, __, item) => [item?.payload?.bpm ? `${item.payload.bpm} bpm` : "No pulse", "Device reading"]} contentStyle={{ border: "1px solid #ead1d1", borderRadius: 4, boxShadow: "none" }} />
							<Line type="linear" dataKey="trace" connectNulls={false} stroke="#cf0808" strokeWidth={2} dot={false} activeDot={{ r: 3, fill: "#cf0808" }} isAnimationActive={false} />
						</LineChart>
					</ResponsiveContainer>
				) : (
					<div className="pulse-rate-empty">
						<strong>Awaiting a valid pulse</strong>
						<span>Keep the device steady; readings will appear here as they arrive.</span>
					</div>
				)}
			</div>

			<p className="pulse-rate-footer">{hasValidHistory ? `${history.filter((point) => Number.isFinite(point.bpm)).length} valid session reading${history.filter((point) => Number.isFinite(point.bpm)).length === 1 ? "" : "s"} · ${current?.status || "Device connected"}` : current?.status || "No device pulse reading yet"}</p>
			<p className="pulse-rate-disclaimer">Demo signal only — not for medical or emergency use.</p>
		</section>
	);
};

export default PulseRateCard;
