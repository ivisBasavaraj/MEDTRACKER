import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { Badge, Button, Table } from "react-bootstrap";
import { FaHeartbeat, FaExclamationTriangle, FaTrash } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import BloodPressureCard from "../components/BloodPressureCard";
import FallEventsCard from "../components/FallEventsCard";
import LoadingCircle from "../components/SkeletonLoaders/LoadingCircle";
import { getDemoBpData, getDemoFallsData, MAX_DEMO_STEPS } from "../data/demoVitals";
import { useAuthContext } from "../hooks/useAuthContext";
import "./vitals.css";

const statusVariant = (status) => {
	switch (status) {
		case "Normal":
			return "success";
		case "Elevated":
			return "warning";
		case "Low":
			return "info";
		case "High (Stage 1)":
		case "High (Stage 2)":
			return "danger";
		default:
			return "secondary";
	}
};

const severityVariant = (severity) => {
	switch (severity) {
		case "high":
			return "danger";
		case "low":
			return "info";
		default:
			return "warning";
	}
};

const formatTime = (value) => {
	if (!value) return "—";
	return new Date(value).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	});
};

const Vitals = () => {
	const { user } = useAuthContext();
	const [bpData, setBpData] = useState(null);
	const [fallsData, setFallsData] = useState(null);
	const [demoStep, setDemoStep] = useState(0);
	const [error, setError] = useState("");

	const displayedBpData = demoStep > 0 ? getDemoBpData(demoStep) : bpData;
	const displayedFallsData = demoStep > 0 ? getDemoFallsData(demoStep) : fallsData;

	const handleAboutDemoClick = () => {
		setDemoStep((prev) => (prev >= MAX_DEMO_STEPS ? 0 : prev + 1));
	};

	const fetchVitals = useCallback(async () => {
		if (!user?.token) return;
		setError("");
		const headers = {
			"Content-Type": "application/json",
			Authorization: `Bearer ${user.token}`,
		};
		const [bpRes, fallsRes] = await Promise.allSettled([
			axios.get("http://localhost:4000/api/vitals/bp", { headers }),
			axios.get("http://localhost:4000/api/vitals/falls", { headers }),
		]);

		if (bpRes.status === "fulfilled") {
			setBpData(bpRes.value.data);
		} else {
			setError("Could not load blood pressure readings.");
		}

		if (fallsRes.status === "fulfilled") {
			setFallsData(fallsRes.value.data);
		} else {
			setError((prev) =>
				prev ? `${prev} Could not load fall events.` : "Could not load fall events."
			);
		}
	}, [user?.token]);

	useEffect(() => {
		fetchVitals();
	}, [fetchVitals]);

	const handleDeleteBP = async (id) => {
		try {
			await axios.delete(`http://localhost:4000/api/vitals/bp/${id}`, {
				headers: { Authorization: `Bearer ${user.token}` },
			});
			fetchVitals();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to delete BP reading.");
		}
	};

	const handleDeleteFall = async (id) => {
		try {
			await axios.delete(`http://localhost:4000/api/vitals/falls/${id}`, {
				headers: { Authorization: `Bearer ${user.token}` },
			});
			fetchVitals();
		} catch (err) {
			setError(err.response?.data?.error || "Failed to delete fall event.");
		}
	};

	const bpHistory = displayedBpData?.history || [];
	const fallEvents = displayedFallsData?.events || [];

	return (
		<>
			<Navbar buttons="true" LogButton="false" hideBrand />
			<div className="vitals-page">
				<Sidenav />
				<main className="vitals-content">
					<div className="vitals-header">
						<h2>
							<FaHeartbeat className="text-danger" /> Blood Pressure &amp; Fall Monitor
						</h2>
						<p className="text-muted mb-0">
							Track blood pressure readings and physical fall incidents. Records are tagged
							as <strong>Manual</strong> or <strong>IoT</strong> for future device integration.
						</p>
					</div>

					{error && <div className="alert alert-danger py-2">{error}</div>}

					<div className="vitals-cards-grid">
						<div className="vitals-card">
							<h3>
								<FaHeartbeat className="text-danger" /> Blood Pressure
							</h3>
							<div className="vitals-card-body">
								{!displayedBpData ? (
									<LoadingCircle />
								) : (
									<BloodPressureCard bpData={displayedBpData} onRefresh={fetchVitals} />
								)}
							</div>
						</div>

						<div className="vitals-card">
							<h3>
								<FaExclamationTriangle className="text-danger" /> Physical Falls
							</h3>
							<div className="vitals-card-body">
								{!displayedFallsData ? (
									<LoadingCircle />
								) : (
									<FallEventsCard fallsData={displayedFallsData} onRefresh={fetchVitals} />
								)}
							</div>
						</div>
					</div>

					<div className="vitals-tables-grid">
						<div className="vitals-card">
							<h3>Recent Blood Pressure History</h3>
							{bpHistory.length === 0 ? (
								<p className="text-muted mb-0">No BP readings recorded yet.</p>
							) : (
								<div className="table-responsive">
									<Table striped hover size="sm" className="align-middle mb-0">
										<thead>
											<tr>
												<th>Reading</th>
												<th>Pulse</th>
												<th>Status</th>
												<th>Source</th>
												<th>Recorded At</th>
												<th></th>
											</tr>
										</thead>
										<tbody>
											{bpHistory.map((item) => (
												<tr key={item._id}>
													<td>
														<strong>
															{item.systolic}/{item.diastolic}
														</strong>{" "}
														mmHg
													</td>
													<td>{item.pulse != null ? `${item.pulse} bpm` : "—"}</td>
													<td>
														<Badge bg={statusVariant(item.status)}>
															{item.status}
														</Badge>
													</td>
													<td>
														<Badge bg="secondary">
															{item.source === "iot"
																? item.deviceId || "IoT"
																: "Manual"}
														</Badge>
													</td>
													<td className="small text-muted">
														{formatTime(item.recordedAt)}
													</td>
													<td className="text-end">
														{!String(item._id).startsWith("demo-") && (
															<Button
																variant="link"
																size="sm"
																className="p-0 text-danger"
																title="Delete reading"
																onClick={() => handleDeleteBP(item._id)}
															>
																<FaTrash />
															</Button>
														)}
													</td>
												</tr>
											))}
										</tbody>
									</Table>
								</div>
							)}
						</div>

						<div className="vitals-card">
							<h3>Recent Physical Fall Events</h3>
							{fallEvents.length === 0 ? (
								<p className="text-muted mb-0">No physical falls recorded.</p>
							) : (
								<div className="table-responsive">
									<Table striped hover size="sm" className="align-middle mb-0">
										<thead>
											<tr>
												<th>Severity</th>
												<th>Note</th>
												<th>Source</th>
												<th>Detected At</th>
												<th></th>
											</tr>
										</thead>
										<tbody>
											{fallEvents.map((ev) => (
												<tr key={ev._id}>
													<td>
														<Badge bg={severityVariant(ev.severity)}>
															{ev.severity}
														</Badge>
													</td>
													<td>{ev.note || "Fall logged"}</td>
													<td>
														<Badge bg="secondary">
															{ev.source === "iot"
																? ev.deviceId || "IoT"
																: "Manual"}
														</Badge>
													</td>
													<td className="small text-muted">
														{formatTime(ev.detectedAt)}
													</td>
													<td className="text-end">
														{!String(ev._id).startsWith("demo-") && (
															<Button
																variant="link"
																size="sm"
																className="p-0 text-danger"
																title="Delete fall event"
																onClick={() => handleDeleteFall(ev._id)}
															>
																<FaTrash />
															</Button>
														)}
													</td>
												</tr>
											))}
										</tbody>
									</Table>
								</div>
							)}
						</div>
					</div>
				</main>
			</div>
			<Footer onAboutClick={handleAboutDemoClick} />
		</>
	);
};

export default Vitals;
