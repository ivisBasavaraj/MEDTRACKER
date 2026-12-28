import Sidenav from "../components/Sidenav";
import "./dashboard.css";
import TabList from "../components/TabList";
import TabStock from "../components/TabStock";
import Prescription from "../components/Prescription";
import Charts from "../components/Charts";
import Calendar from "../components/Calendar";
import Streaks from "../components/Streaks";
import BloodPressureCard from "../components/BloodPressureCard";
import FallEventsCard from "../components/FallEventsCard";
import Tips from "../components/Tips";
import { useState, useEffect } from "react";
import AllCharts from '../components/Charts';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { useAuthContext } from "../hooks/useAuthContext";
import { useVitalsStream } from "../hooks/useVitalsStream";
import { Toast } from "react-bootstrap";
import { AiFillPlusCircle } from "react-icons/ai";
import LoadingCircle from "../components/SkeletonLoaders/LoadingCircle";
import { FaUserCircle, FaPills, FaChartLine, FaCalendarAlt, FaAward, FaHeartbeat, FaExclamationTriangle, FaFileMedical, FaFire } from "react-icons/fa";
import PiTelemetryCard from "../components/PiTelemetryCard";
import PulseRateCard, { addPulseReading } from "../components/PulseRateCard";
import { API_URL } from "../utils/api";

const Dashboard = () => {
	const { user } = useAuthContext();
	const [userDetails, setUserDetails] = useState(null);
	const [appointments, setAppointments] = useState(null);
	const [readingType, setReadingType] = useState("Blood Sugar");
	const [fetchedChartData, setFetchedChartData] = useState(null);
	const [fetchedMedicinesData, setFetchedMedicinesData] = useState(null);
	const [fetchedReportsData, setFetchedReportsData] = useState(null);
	const [bpData, setBpData] = useState(null);
	const [fallsData, setFallsData] = useState(null);
	const [piTelemetry, setPiTelemetry] = useState(null);
	const [pulseHistory, setPulseHistory] = useState([]);
	const [piTelemetryError, setPiTelemetryError] = useState(false);
	const [showTaken, setShowTaken] = useState(false);
	const [tabletName, setTabletName] = useState(null);
	const [showAlreadyAddedToast, setShowAlreadyAddedToast] = useState(false);
	const [showStreakAddedToast, setShowStreakAddedToast] = useState(false);

	useEffect(() => {
		handleFetch();
	}, []);

	useVitalsStream(user?.token, (update) => {
		if (update?.type === "pi_telemetry") {
			setPiTelemetry({ latest: update.data });
			setPulseHistory((history) => addPulseReading(history, update.data));
			setPiTelemetryError(false);
			return;
		}
		handleFetch();
	});

	const handleFetch = async () => {
		const axios = require("axios");
		const configCharts = {
			method: "post",
			url: "http://localhost:4000/api/labcounts/type",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
			data: { testName: readingType },
		};

		const configMedicines = {
			method: "get",
			url: "http://localhost:4000/api/medicines",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		};

		const configReports = {
			method: "get",
			url: "http://localhost:4000/api/reportsStore",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		};

		const configUser = {
			method: "get",
			url: `http://localhost:4000/api/user/${user.user_id}`,
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		};

		const configAppointments = {
			method: "get",
			url: `http://localhost:4000/api/appointments/`,
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		};

		const configBP = {
			method: "get",
			url: "http://localhost:4000/api/vitals/bp",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		};

		const configFalls = {
			method: "get",
			url: "http://localhost:4000/api/vitals/falls",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${user.token}`,
			},
		};
		const configPiTelemetry = {
			method: "get", url: `${API_URL}/api/vitals/device`,
			headers: { Authorization: `Bearer ${user.token}` },
		};

		const [chartsRes, userRes, medicinesRes, reportsRes, appointmentsRes, bpRes, fallsRes, piRes] =
			await Promise.allSettled([
				axios.request(configCharts),
				axios.request(configUser),
				axios.request(configMedicines),
				axios.request(configReports),
				axios.request(configAppointments),
				axios.request(configBP),
				axios.request(configFalls),
				axios.request(configPiTelemetry),
			]);

		if (chartsRes.status === "fulfilled") {
			setFetchedChartData(chartsRes.value.data);
		} else {
			setFetchedChartData({ data: [] });
		}
		if (userRes.status === "fulfilled") setUserDetails(userRes.value.data);
		if (medicinesRes.status === "fulfilled") setFetchedMedicinesData(medicinesRes.value.data);
		if (reportsRes.status === "fulfilled") setFetchedReportsData(reportsRes.value.data);
		if (appointmentsRes.status === "fulfilled") setAppointments(appointmentsRes.value.data);
		if (bpRes.status === "fulfilled") setBpData(bpRes.value.data);
		if (fallsRes.status === "fulfilled") setFallsData(fallsRes.value.data);
		if (piRes.status === "fulfilled") {
			setPiTelemetry(piRes.value.data);
			setPulseHistory((history) => addPulseReading(history, piRes.value.data?.latest || piRes.value.data));
			setPiTelemetryError(false);
		} else setPiTelemetryError(true);
	};

	const handleAddLogs = async (medName) => {
		const axios = require("axios");
		const content = `Medicine ${medName} taken at ${new Date()}`;
		await axios.post(
			"http://localhost:4000/api/logs",
			{ content },
			{ headers: { "Content-Type": "application/json", Authorization: `Bearer ${user.token}` } }
		);
	};

	return (
		<div id="content">
			<Sidenav />
			<div className="dashboard-content-col">
				<Navbar buttons='true' LogButton='false' hideBrand />
				<Toast
					onClose={() => setShowTaken(false)}
					bg="success"
					show={showTaken}
					position='middle-center'
					delay={2000}
					autohide
					style={{ position: "fixed", zIndex: "10", right: "2rem", top: "10%" }}
				>
					<Toast.Header>
						<strong className="me-auto text-success">Tablet Taken!</strong>
					</Toast.Header>
					<Toast.Body className="text-white">{tabletName}</Toast.Body>
				</Toast>

				<Toast
					onClose={() => setShowStreakAddedToast(false)}
					bg="success"
					show={showStreakAddedToast}
					position='middle-center'
					delay={2000}
					autohide
					style={{ position: "fixed", zIndex: "10", right: "2rem", top: "10%" }}
				>
					<Toast.Header>
						<strong className="me-auto text-success">Streak Updated!</strong>
					</Toast.Header>
					<Toast.Body className="text-white">Streak has been incremented</Toast.Body>
				</Toast>

				<Toast
					onClose={() => setShowAlreadyAddedToast(false)}
					bg="danger"
					show={showAlreadyAddedToast}
					delay={2000}
					autohide
					style={{ position: "fixed", zIndex: "10", right: "2rem", top: "10%" }}
				>
					<Toast.Header>
						<strong className="me-auto text-danger">Streak already incremented!</strong>
					</Toast.Header>
					<Toast.Body className="text-white">Streak has already been incremented for today</Toast.Body>
				</Toast>

				<div className="dashboard-main">
					<div className="dashboard-topbar">
						<h1 className="dashboard-welcome">
							Welcome{userDetails?.name ? `, ${userDetails.name}!` : "!"}
						</h1>
						{userDetails && (
							<div className="dashboard-user-pill">
								<FaUserCircle className="dashboard-user-avatar" />
								<div className="dashboard-user-meta">
									<span className="dashboard-user-name">{userDetails.name}</span>
									<span className="dashboard-user-email">{userDetails.email}</span>
								</div>
							</div>
						)}
					</div>

					<div id="user-details" className="dashboard-hero-banner">
						<svg
							className="hero-pulse-bg"
							viewBox="0 0 420 120"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
							aria-hidden="true"
						>
							<path
								d="M0 64H95L118 28L142 98L170 16L196 86L218 64H420"
								stroke="#7dd3fc"
								strokeWidth="5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
						<div className="dashboard-hero-inner">
							{!userDetails ? (
								<div className="d-flex justify-content-center align-items-center w-100 py-2">
									<LoadingCircle />
								</div>
							) : (
								<div className="profile-card">
									<div className="profile-header">
										<FaUserCircle className="profile-icon" />
										<div className="profile-info">
											<h2>{userDetails?.name}</h2>
											<p>{userDetails?.email}</p>
										</div>
									</div>
									<div className="profile-details">
										<p><strong>Age:</strong> {userDetails?.age}</p>
										<p><strong>Gender:</strong> {userDetails?.gender ? userDetails.gender[0].toUpperCase() + userDetails.gender.slice(1) : "—"}</p>
										<p><strong>Height:</strong> {userDetails?.height ? `${userDetails.height} cm` : "—"}</p>
										<p><strong>Weight:</strong> {userDetails?.weight ? `${userDetails.weight} kg` : "—"}</p>
									</div>
									<div className="badge-container">
										<FaAward className="badge-icon" />
										<p>Gold Member</p>
									</div>
								</div>
							)}
						</div>
					</div>

					<div id="dash-components" className="dashboard-grid-container">
						<div className="dashboard-card dashboard-card-pi">
							<PiTelemetryCard telemetry={piTelemetry} loading={!piTelemetry && !piTelemetryError} error={piTelemetryError} />
						</div>
						<div className="dashboard-card dashboard-card-pulse">
							<PulseRateCard telemetry={piTelemetry} history={pulseHistory} loading={!piTelemetry && !piTelemetryError} error={piTelemetryError} />
						</div>
						<div className="dashboard-card">
							<h3>
								<span className="card-icon-badge badge-green"><FaPills /></span>
								Medication List
							</h3>
							<div className="dashboard-card-body">
								<TabList fetchedMedicineData={fetchedMedicinesData} handleFetch={handleFetch} showTaken={showTaken} setShowTaken={setShowTaken} setTabletName={setTabletName} handleAddLogs={handleAddLogs} />
							</div>
						</div>

						<div className="dashboard-card">
							<h3>
								<span className="card-icon-badge badge-cyan"><FaPills /></span>
								Medication Stock
							</h3>
							<div className="dashboard-card-body">
								<TabStock fetchedMedicineData={fetchedMedicinesData} handleFetch={handleFetch} showTaken={showTaken} setShowTaken={setShowTaken} setTabletName={setTabletName} handleAddLogs={handleAddLogs} />
							</div>
						</div>

						<div className="dashboard-card">
							<h3>
								<span className="card-icon-badge badge-purple"><FaFileMedical /></span>
								Prescriptions
							</h3>
							<div className="dashboard-card-body">
								<Prescription fetchedReportsData={fetchedReportsData} />
							</div>
						</div>

						<div className="dashboard-card">
							<h3>
								<span className="card-icon-badge badge-blue"><FaChartLine /></span>
								Charts
							</h3>
							<div className="dashboard-card-body align-items-center justify-content-center">
								{!fetchedChartData ? <LoadingCircle /> : <AllCharts chartData={fetchedChartData} chartType={readingType} width={300} height={190} />}
							</div>
						</div>

						<div className="dashboard-card">
							<h3>
								<span className="card-icon-badge badge-blue"><FaCalendarAlt /></span>
								Appointments
							</h3>
							<div className="dashboard-card-body">
								{!appointments ? <LoadingCircle /> : <Calendar appointments={appointments} />}
							</div>
						</div>

						<div className="dashboard-card">
							<h3>
								<span className="card-icon-badge badge-amber"><FaFire /></span>
								Streaks
							</h3>
							<div className="dashboard-card-body">
								<Streaks setShowAlreadyAddedToast={setShowAlreadyAddedToast} setShowStreakAddedToast={setShowStreakAddedToast} />
							</div>
						</div>

						<div className="dashboard-card dashboard-card-wide">
							<h3>
								<span className="card-icon-badge badge-rose"><FaHeartbeat /></span>
								Blood Pressure
							</h3>
							<div className="dashboard-card-body">
								{!bpData ? <LoadingCircle /> : <BloodPressureCard bpData={bpData} onRefresh={handleFetch} />}
							</div>
						</div>

						<div className="dashboard-card dashboard-card-wide">
							<h3>
								<span className="card-icon-badge badge-amber"><FaExclamationTriangle /></span>
								Physical Falls
							</h3>
							<div className="dashboard-card-body">
								{!fallsData ? <LoadingCircle /> : <FallEventsCard fallsData={fallsData} onRefresh={handleFetch} />}
							</div>
						</div>
					</div>
				</div>
				<Footer />
			</div>
		</div>
	);
};

export default Dashboard;
