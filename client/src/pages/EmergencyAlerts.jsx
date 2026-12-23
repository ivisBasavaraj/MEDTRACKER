import { useState } from "react";
import { Badge, Button } from "react-bootstrap";
import {
	FaBell,
	FaCheck,
	FaTimes,
	FaUserShield,
	FaPhoneAlt,
	FaInfoCircle,
	FaClock,
} from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import "./portalPages.css";

const INITIAL_ALERTS = [
	{
		id: "alert-1",
		title: "Elevated Blood Pressure Detected",
		vitalType: "Blood Pressure",
		reading: "148/94 mmHg",
		severity: "High",
		time: "10:42:15 AM",
		status: "Active",
		description:
			"Simulated reading exceeded the configured upper threshold of 140/90 mmHg. Caretaker review recommended.",
	},
	{
		id: "alert-2",
		title: "Possible Physical Fall Event",
		vitalType: "Physical Fall",
		reading: "Impact detected",
		severity: "High",
		time: "09:18:04 AM",
		status: "Active",
		description:
			"Simulated accelerometer impact event near bedroom doorway. Confirm patient safety.",
	},
	{
		id: "alert-3",
		title: "SpO₂ Dip Below Target",
		vitalType: "Blood Oxygen (SpO₂)",
		reading: "92%",
		severity: "Medium",
		time: "08:05:30 AM",
		status: "Acknowledged",
		description:
			"Simulated blood oxygen level dipped briefly below 94% during rest.",
	},
	{
		id: "alert-4",
		title: "Mild Temperature Increase",
		vitalType: "Temperature",
		reading: "37.9 °C",
		severity: "Low",
		time: "Yesterday, 09:50 PM",
		status: "Active",
		description:
			"Simulated body temperature slightly above normal range. Monitor hydration and recheck.",
	},
];

const severityBadge = (severity) => {
	if (severity === "High") return "danger";
	if (severity === "Medium") return "warning";
	return "info";
};

const EmergencyAlerts = () => {
	const [alerts, setAlerts] = useState(INITIAL_ALERTS);
	const [selectedId, setSelectedId] = useState(INITIAL_ALERTS[0].id);

	const selectedAlert = alerts.find((a) => a.id === selectedId) || alerts[0] || null;
	const activeCount = alerts.filter((a) => a.status === "Active").length;
	const acknowledgedCount = alerts.filter((a) => a.status === "Acknowledged").length;
	const highCount = alerts.filter((a) => a.severity === "High" && a.status !== "Dismissed").length;

	const updateAlertStatus = (id, nextStatus) => {
		setAlerts((prev) =>
			prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a))
		);
	};

	return (
		<>
			<Navbar buttons="true" LogButton="true" hideBrand />
			<div className="page-container">
				<Sidenav />
				<div className="portal-main-col">
					<main className="portal-content">
						<div className="portal-header-row">
							<div>
								<h2 className="portal-page-title">
									<FaBell className="text-danger" /> Emergency Alerts &amp; Caretaker
								</h2>
								<p className="portal-page-subtitle">
									Review simulated health alerts, acknowledge incidents, and manage caretaker details.
								</p>
							</div>
							<Badge bg="warning" text="dark">
								Simulated Alerts Only
							</Badge>
						</div>

						<div className="portal-notice-banner">
							<FaInfoCircle className="flex-shrink-0 mt-1" />
							<span>
								<strong>Demo UI Only:</strong> Alerts shown here are simulated for
								presentation purposes. No real SMS, phone calls, or emergency dispatches are sent.
							</span>
						</div>

						<div className="portal-stats-grid">
							<div className="portal-stat-card">
								<span className="portal-stat-label">Active Alerts</span>
								<strong className="portal-stat-value text-danger">{activeCount}</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Acknowledged</span>
								<strong className="portal-stat-value text-primary">{acknowledgedCount}</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">High Severity</span>
								<strong className="portal-stat-value text-danger">{highCount}</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Patient Status</span>
								<Badge bg={highCount > 0 ? "danger" : "success"} className="mt-1 align-self-start">
									{highCount > 0 ? "Needs Attention" : "Stable"}
								</Badge>
							</div>
						</div>

						<div className="portal-two-col">
							<div className="portal-card">
								<h3 className="portal-card-title">Alert Feed</h3>
								<div className="d-flex flex-column gap-2">
									{alerts.map((alert) => (
										<button
											key={alert.id}
											type="button"
											className={`alert-list-item ${
												selectedAlert?.id === alert.id ? "selected" : ""
											} ${alert.status === "Dismissed" ? "dismissed" : ""}`}
											onClick={() => setSelectedId(alert.id)}
										>
											<div className="d-flex justify-content-between align-items-center w-100 gap-2">
												<strong className="text-start">{alert.title}</strong>
												<Badge
													bg={severityBadge(alert.severity)}
													text={alert.severity === "Medium" ? "dark" : undefined}
												>
													{alert.severity}
												</Badge>
											</div>
											<div className="d-flex justify-content-between align-items-center w-100 small text-muted mt-1">
												<span>{alert.vitalType}</span>
												<span className="d-inline-flex align-items-center gap-1">
													<FaClock /> {alert.time}
												</span>
											</div>
											<div className="mt-1">
												<Badge bg={alert.status === "Active" ? "danger" : "secondary"}>
													{alert.status}
												</Badge>
											</div>
										</button>
									))}
								</div>
							</div>

							<div className="d-flex flex-column gap-3">
								<div className="portal-card">
									<h3 className="portal-card-title">Alert Details</h3>
									{selectedAlert ? (
										<>
											<div className="d-flex justify-content-between align-items-start gap-2 mb-2">
												<h4 className="fs-6 fw-bold mb-0">{selectedAlert.title}</h4>
												<Badge bg={severityBadge(selectedAlert.severity)}>
													{selectedAlert.severity}
												</Badge>
											</div>
											<div className="small text-muted mb-3">
												{selectedAlert.vitalType} &middot; <strong>{selectedAlert.reading}</strong>{" "}
												&middot; {selectedAlert.time}
											</div>
											<p className="portal-prose">{selectedAlert.description}</p>
											<div className="d-flex gap-2 flex-wrap">
												<Button
													size="sm"
													className="portal-primary-btn"
													disabled={selectedAlert.status === "Acknowledged"}
													onClick={() => updateAlertStatus(selectedAlert.id, "Acknowledged")}
												>
													<FaCheck /> Acknowledge
												</Button>
												<Button
													size="sm"
													variant="outline-secondary"
													className="rounded-pill px-3"
													disabled={selectedAlert.status === "Dismissed"}
													onClick={() => updateAlertStatus(selectedAlert.id, "Dismissed")}
												>
													<FaTimes /> Dismiss
												</Button>
											</div>
										</>
									) : (
										<p className="text-muted mb-0">Select an alert to view details.</p>
									)}
								</div>

								<div className="portal-card">
									<h3 className="portal-card-title">
										<FaUserShield className="text-primary" /> Caretaker Contact
									</h3>
									<div className="portal-compare-list">
										<div className="portal-compare-item">
											<span>Name</span>
											<strong>Priya Sharma (Demo)</strong>
										</div>
										<div className="portal-compare-item">
											<span>Relationship</span>
											<strong>Daughter</strong>
										</div>
										<div className="portal-compare-item">
											<span>Phone</span>
											<strong className="d-inline-flex align-items-center gap-1">
												<FaPhoneAlt className="text-primary small" /> +91 98765 00000
											</strong>
										</div>
										<div className="portal-compare-item">
											<span>SMS Status</span>
											<Badge bg="secondary">Disabled (Demo)</Badge>
										</div>
									</div>
								</div>
							</div>
						</div>
					</main>
					<Footer />
				</div>
			</div>
		</>
	);
};

export default EmergencyAlerts;
