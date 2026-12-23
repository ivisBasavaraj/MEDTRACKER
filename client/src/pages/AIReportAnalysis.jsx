import { Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import { FaRobot, FaFileMedical, FaArrowRight } from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import "./portalPages.css";

const AIReportAnalysis = () => {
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
									<FaRobot className="text-primary" /> AI Report Analysis
								</h2>
								<p className="portal-page-subtitle">
									Review extracted laboratory values, reference ranges, and summaries once analysis is available.
								</p>
							</div>
							<Badge bg="secondary">No Analysis Yet</Badge>
						</div>

						<div className="portal-stats-grid">
							<div className="portal-stat-card">
								<span className="portal-stat-label">Total Parameters</span>
								<strong className="portal-stat-value">0</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Within Reference Range</span>
								<strong className="portal-stat-value text-success">0</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Needs Attention</span>
								<strong className="portal-stat-value text-danger">0</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Report Source</span>
								<span className="text-muted small mt-1">None selected</span>
							</div>
						</div>

						<div className="portal-card text-center py-5">
							<FaFileMedical
								className="mb-3"
								style={{ fontSize: "2.5rem", color: "#93c5fd" }}
							/>
							<h3 className="fs-5 fw-bold mb-2">No analyzed reports available</h3>
							<p className="text-muted mb-4 mx-auto" style={{ maxWidth: "460px" }}>
								There are no AI report analysis results for your account yet. Upload
								your medical reports first — results will appear here once AI analysis
								is connected.
							</p>
							<Link to="/reports" className="portal-primary-btn text-decoration-none">
								Go to Medical Reports <FaArrowRight />
							</Link>
						</div>
					</main>
					<Footer />
				</div>
			</div>
		</>
	);
};

export default AIReportAnalysis;
