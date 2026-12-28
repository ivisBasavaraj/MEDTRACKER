import { useEffect, useState } from "react";
import { FaBroadcastTower, FaHeartbeat, FaWalking, FaExclamationTriangle, FaTint } from "react-icons/fa";
import "./pi-telemetry-card.css";

const displayValue = (value, suffix = "") =>
	value === null || value === undefined || value === "" ? "—" : `${value}${suffix}`;

const formatTime = (value) => {
	if (!value) return "Waiting for device data";
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? "Waiting for device data" : date.toLocaleTimeString();
};

const PiTelemetryCard = ({ telemetry, loading, error }) => {
	const [now, setNow] = useState(() => Date.now());

	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 5000);
		return () => window.clearInterval(timer);
	}, []);

	const current = telemetry?.latest || telemetry;
	const updatedAt = current?.recordedAt;
	const ageSeconds = updatedAt ? Math.max(0, (now - new Date(updatedAt).getTime()) / 1000) : null;
	const isLive = Number.isFinite(ageSeconds) && ageSeconds < 15;
	const isFall = current?.motion === "POSSIBLE FALL";

	return (
		<section className="pi-monitor" aria-live="polite">
			<div className="pi-monitor-head">
				<div className="pi-device-identity">
					<div className="pi-device-mark" aria-hidden="true"><FaBroadcastTower /><i /></div>
					<div>
						<p className="pi-monitor-eyebrow">Raspberry Pi device</p>
						<h3>Live Raspberry Pi Monitor</h3>
					</div>
				</div>
				<div className={`pi-live-pill ${isLive ? "is-live" : ""}`}>
					<span className="pi-signal" aria-hidden="true"><i /><i /><i /></span>
					<span>{isLive ? "Live feed" : "Feed paused"}</span>
				</div>
			</div>

			{loading ? <p className="pi-monitor-message">Connecting to device feed…</p> : error ? (
				<p className="pi-monitor-message pi-monitor-error">Device feed could not be loaded.</p>
			) : (
				<>
					<div className="pi-reading-row">
						<div className="pi-reading"><FaHeartbeat /><strong>{displayValue(current?.bpm)}</strong><span>bpm</span></div>
						<div className="pi-reading"><FaTint /><strong>{displayValue(current?.spo2)}</strong><span>% SpO₂</span></div>
					</div>
					<div className={`pi-state ${isFall ? "pi-state-alert" : ""}`}>
						{isFall ? <FaExclamationTriangle /> : <FaWalking />}
						<span>{current?.motion || "—"}</span>
						<small>{current?.status || "—"}</small>
					</div>
					<div className="pi-details">
						<span>Acceleration <b>{displayValue(current?.acceleration, " g")}</b></span>
						<span>RED <b>{displayValue(current?.red)}</b></span>
						<span>IR <b>{displayValue(current?.ir)}</b></span>
					</div>
					<p className="pi-updated">Last device update: {formatTime(updatedAt)}</p>
				</>
			)}
			<p className="pi-disclaimer">Demo only — not for medical or emergency use.</p>
		</section>
	);
};

export default PiTelemetryCard;
