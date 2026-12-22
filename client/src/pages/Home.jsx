import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import HomeContent from "../components/HomeContent";
import Footer from "../components/Footer";
import { useAuthContext } from "../hooks/useAuthContext";
import {
	FaArrowRight,
	FaHeartbeat,
	FaShieldAlt,
	FaClock,
	FaExclamationTriangle,
	FaFire,
	FaMicrochip,
} from "react-icons/fa";
import "./home.css";
import "../index.css";

const Home = () => {
	const { user } = useAuthContext();

	return (
		<div id="home-content" className="landing-shell">
			<Navbar buttons={true} />

			<section className="hero-section">
				<div className="hero-inner">
					<div className="hero-copy">
						<span className="hero-eyebrow">
							<FaMicrochip /> Smart Patient Health Platform
						</span>
						<h1 className="hero-title">
							Track vitals, medications, and falls{" "}
							<span className="hero-gradient-text">in one calm place.</span>
						</h1>
						<p className="hero-subtitle">
							Cresta Health brings blood pressure monitoring, physical fall tracking,
							prescriptions, lab charts, and doctor appointments together in a single
							IoT-ready patient dashboard.
						</p>

						<div className="hero-cta-row">
							{user ? (
								<Link to="/dashboard" className="hero-btn hero-btn-primary">
									Go to Dashboard <FaArrowRight />
								</Link>
							) : (
								<>
									<Link to="/register" className="hero-btn hero-btn-primary">
										Get Started Free <FaArrowRight />
									</Link>
									<Link to="/login" className="hero-btn hero-btn-secondary">
										Sign In
									</Link>
								</>
							)}
						</div>

						<div className="hero-trust-row">
							<span>
								<FaShieldAlt /> Secure JWT Auth
							</span>
							<span>
								<FaHeartbeat /> BP &amp; Fall Monitoring
							</span>
							<span>
								<FaMicrochip /> IoT-Ready Schema
							</span>
						</div>
					</div>

					<div className="hero-visual" aria-label="Dashboard preview">
						<div className="preview-window">
							<div className="preview-topbar">
								<span className="preview-dot dot-red" />
								<span className="preview-dot dot-yellow" />
								<span className="preview-dot dot-green" />
								<span className="preview-title">Patient Overview</span>
							</div>

							<div className="preview-grid">
								<div className="preview-tile">
									<div className="preview-tile-head">
										<FaHeartbeat className="text-danger" /> Blood Pressure
									</div>
									<div className="preview-metric">
										118/76 <span>mmHg</span>
									</div>
									<div className="preview-meta">
										<span className="preview-badge badge-ok">Normal</span>
										<span className="preview-time">
											<FaClock /> 09:42:18 AM
										</span>
									</div>
								</div>

								<div className="preview-tile">
									<div className="preview-tile-head">
										<FaExclamationTriangle className="text-warning" /> Physical Falls
									</div>
									<div className="preview-metric">
										0 <span>today</span>
									</div>
									<div className="preview-meta">
										<span className="preview-badge badge-info">IoT Ready</span>
										<span className="preview-time">Last 7d: 0</span>
									</div>
								</div>

								<div className="preview-tile preview-tile-wide">
									<div className="preview-tile-head">
										Blood Sugar Trend <span>mg/dL</span>
									</div>
									<div className="preview-bars">
										<div className="preview-bar" style={{ height: "48%" }} />
										<div className="preview-bar" style={{ height: "66%" }} />
										<div className="preview-bar" style={{ height: "54%" }} />
										<div className="preview-bar preview-bar-peak" style={{ height: "86%" }} />
										<div className="preview-bar" style={{ height: "60%" }} />
										<div className="preview-bar" style={{ height: "44%" }} />
										<div className="preview-bar" style={{ height: "52%" }} />
									</div>
								</div>

								<div className="preview-tile preview-tile-wide preview-streak">
									<div className="d-flex align-items-center gap-2">
										<span className="preview-streak-icon">
											<FaFire />
										</span>
										<div>
											<div className="preview-streak-title">Medication Streak</div>
											<div className="preview-streak-sub">All daily doses logged</div>
										</div>
									</div>
									<div className="preview-streak-count">12 days</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			<HomeContent />
			<Footer />
		</div>
	);
};

export default Home;
