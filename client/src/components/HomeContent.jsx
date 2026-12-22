import { Link } from "react-router-dom";
import { Fade } from "react-awesome-reveal";
import {
	FaHeartbeat,
	FaExclamationTriangle,
	FaPills,
	FaCalendarCheck,
	FaFileMedical,
	FaChartLine,
	FaArrowRight,
	FaUserPlus,
	FaClipboardList,
} from "react-icons/fa";
import { useAuthContext } from "../hooks/useAuthContext";
import "./home-content.css";

const features = [
	{
		icon: <FaHeartbeat />,
		title: "Blood Pressure Monitoring",
		description:
			"View systolic/diastolic readings with instant status classification, pulse, and exact timestamps.",
		tone: "tone-rose",
	},
	{
		icon: <FaExclamationTriangle />,
		title: "Physical Fall Tracking",
		description:
			"Monitor total, 7-day, and 30-day fall counts with severity tags and incident history built for IoT sensors.",
		tone: "tone-amber",
	},
	{
		icon: <FaPills />,
		title: "Medications & Streaks",
		description:
			"Manage daily tablets, stock levels, dose logs, and daily adherence streaks from a single view.",
		tone: "tone-blue",
	},
	{
		icon: <FaCalendarCheck />,
		title: "Appointments & Calendar",
		description:
			"Keep upcoming doctor visits organized on a clean interactive calendar right on your dashboard.",
		tone: "tone-teal",
	},
	{
		icon: <FaFileMedical />,
		title: "Medical Reports Vault",
		description:
			"Upload, preview, and download prescriptions and lab PDFs or images securely whenever needed.",
		tone: "tone-indigo",
	},
	{
		icon: <FaChartLine />,
		title: "Lab Charts & Nearby Care",
		description:
			"Track blood sugar and lab trends over time and locate nearby clinics or hospitals on the map.",
		tone: "tone-sky",
	},
];

const steps = [
	{
		icon: <FaUserPlus />,
		step: "01",
		title: "Create your patient profile",
		description: "Sign up with basic health details to unlock your personal monitoring workspace.",
	},
	{
		icon: <FaClipboardList />,
		step: "02",
		title: "Manage care in one place",
		description: "Add medications, appointments, lab readings, and medical reports in seconds.",
	},
];

const HomeContent = () => {
	const { user } = useAuthContext();

	return (
		<div className="landing-body">
			<section className="features-section">
				<div className="section-inner">
					<div className="section-heading">
						<span className="section-eyebrow">Everything You Need</span>
						<h2>Designed for clarity and everyday care</h2>
						<p>
							A unified health workspace for patients, families, and caregivers — clean
							today and ready to scale with connected health hardware.
						</p>
					</div>

					<div className="features-grid">
						{features.map((item, idx) => (
							<Fade key={item.title} delay={idx * 50} direction="up" triggerOnce>
								<div className="feature-card">
									<div className={`feature-icon ${item.tone}`}>{item.icon}</div>
									<h3>{item.title}</h3>
									<p>{item.description}</p>
								</div>
							</Fade>
						))}
					</div>
				</div>
			</section>

			<section className="steps-section">
				<div className="section-inner">
					<div className="section-heading">
						<span className="section-eyebrow">How It Works</span>
						<h2>From setup to connected monitoring</h2>
					</div>

					<div className="steps-grid">
						{steps.map((s) => (
							<div key={s.step} className="step-card">
								<div className="step-top">
									<span className="step-icon">{s.icon}</span>
									<span className="step-number">{s.step}</span>
								</div>
								<h3>{s.title}</h3>
								<p>{s.description}</p>
							</div>
						))}
					</div>
				</div>
			</section>

			<section className="cta-section">
				<div className="cta-card">
					<div>
						<h2>Ready to simplify patient health tracking?</h2>
						<p>
							Open your personal dashboard to manage medications, reports, blood pressure,
							and fall alerts.
						</p>
					</div>
					<Link to={user ? "/dashboard" : "/register"} className="cta-btn">
						{user ? "Open Dashboard" : "Create Free Account"} <FaArrowRight />
					</Link>
				</div>
			</section>
		</div>
	);
};

export default HomeContent;
