import { Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaBell, FaUserShield, FaArrowRight } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import "./portalPages.css";

const EmergencyAlerts = () => {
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
									Monitor real health alerts and manage caretaker contact details.
								</p>
							</div>
							<Badge bg="success">All Clear</Badge>
						</div>

						<div className="portal-stats-grid">
							<div className="portal-stat-card">
								<span className="portal-stat-label">Active Alerts</span>
								<strong className="portal-stat-value">0</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Acknowledged</span>
								<strong className="portal-stat-value">0</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">High Severity</span>
								<strong className="portal-stat-value">0</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Patient Status</span>
								<Badge bg="success" className="mt-1 align-self-start">
									No Alerts
								</Badge>
							</div>
						</div>

						<div className="portal-two-col">
							<div className="portal-card text-center py-5">
								<FaBell
									className="mb-3"
									style={{ fontSize: "2.25rem", color: "#93c5fd" }}
								/>
								<h3 className="fs-5 fw-bold mb-2">No emergency alerts</h3>
								<p className="text-muted small mb-0">
									Real alerts from connected monitoring devices will appear here automatically.
								</p>
							</div>

							<div className="portal-card">
								<h3 className="portal-card-title">
									<FaUserShield className="text-primary" /> Caretaker Contact
								</h3>
								<p className="text-muted small mb-3">
									No caretaker contact has been configured for this account yet.
								</p>
								<Link to="/profile" className="portal-primary-btn text-decoration-none">
									Configure in Profile <FaArrowRight />
								</Link>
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
