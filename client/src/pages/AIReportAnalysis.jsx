import { useState } from "react";
import { Badge, Button, Table } from "react-bootstrap";
import {
	FaRobot,
	FaDownload,
	FaExclamationTriangle,
	FaCheckCircle,
	FaArrowUp,
	FaArrowDown,
	FaMinus,
	FaInfoCircle,
} from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import "./portalPages.css";

const SAMPLE_RESULTS = [
	{
		test: "Fasting Blood Sugar",
		value: 128,
		previous: 112,
		unit: "mg/dL",
		range: "70 – 100",
		status: "High",
	},
	{
		test: "HbA1c",
		value: 6.2,
		previous: 5.9,
		unit: "%",
		range: "4.0 – 5.6",
		status: "High",
	},
	{
		test: "Total Cholesterol",
		value: 186,
		previous: 194,
		unit: "mg/dL",
		range: "< 200",
		status: "Normal",
	},
	{
		test: "LDL Cholesterol",
		value: 134,
		previous: 128,
		unit: "mg/dL",
		range: "< 100",
		status: "High",
	},
	{
		test: "HDL Cholesterol",
		value: 52,
		previous: 49,
		unit: "mg/dL",
		range: "> 40",
		status: "Normal",
	},
	{
		test: "Haemoglobin",
		value: 11.4,
		previous: 11.8,
		unit: "g/dL",
		range: "12.0 – 16.0",
		status: "Low",
	},
	{
		test: "Vitamin D (25-OH)",
		value: 22,
		previous: 19,
		unit: "ng/mL",
		range: "30 – 100",
		status: "Low",
	},
	{
		test: "Serum Creatinine",
		value: 0.9,
		previous: 0.9,
		unit: "mg/dL",
		range: "0.7 – 1.3",
		status: "Normal",
	},
];

const statusVariant = (status) => {
	if (status === "High") return "danger";
	if (status === "Low") return "warning";
	return "success";
};

const renderTrend = (curr, prev) => {
	if (curr > prev) {
		return (
			<span className="text-danger small fw-semibold d-inline-flex align-items-center gap-1">
				<FaArrowUp /> +{(curr - prev).toFixed(1).replace(/\.0$/, "")}
			</span>
		);
	}
	if (curr < prev) {
		return (
			<span className="text-primary small fw-semibold d-inline-flex align-items-center gap-1">
				<FaArrowDown /> {(curr - prev).toFixed(1).replace(/\.0$/, "")}
			</span>
		);
	}
	return (
		<span className="text-muted small d-inline-flex align-items-center gap-1">
			<FaMinus /> No change
		</span>
	);
};

const AIReportAnalysis = () => {
	const [downloadNotice, setDownloadNotice] = useState(false);
	const outOfRangeCount = SAMPLE_RESULTS.filter((r) => r.status !== "Normal").length;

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
									Review extracted laboratory values, reference ranges, and plain-language summaries.
								</p>
							</div>
							<Button
								className="portal-primary-btn"
								onClick={() => {
									setDownloadNotice(true);
									setTimeout(() => setDownloadNotice(false), 3500);
								}}
							>
								<FaDownload /> Download Summary
							</Button>
						</div>

						<div className="portal-notice-banner">
							<FaInfoCircle className="flex-shrink-0 mt-1" />
							<span>
								<strong>Interface Prototype &middot; Sample Data:</strong> The values and
								AI explanation below are clearly labelled mock content for UI presentation.
								This is <strong>not a medical diagnosis</strong> — always consult a qualified doctor.
							</span>
						</div>

						{downloadNotice && (
							<div className="alert alert-info py-2 mb-0">
								Summary download is a mock preview in this UI prototype phase.
							</div>
						)}

						<div className="portal-stats-grid">
							<div className="portal-stat-card">
								<span className="portal-stat-label">Total Parameters</span>
								<strong className="portal-stat-value">{SAMPLE_RESULTS.length}</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Within Reference Range</span>
								<strong className="portal-stat-value text-success">
									{SAMPLE_RESULTS.length - outOfRangeCount}
								</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Needs Attention</span>
								<strong className="portal-stat-value text-danger">
									{outOfRangeCount}
								</strong>
							</div>
							<div className="portal-stat-card">
								<span className="portal-stat-label">Report Source</span>
								<Badge bg="secondary" className="mt-1 align-self-start">
									Sample Lab PDF
								</Badge>
							</div>
						</div>

						<div className="portal-card">
							<h3 className="portal-card-title">Extracted Lab Test Results</h3>
							<div className="table-responsive">
								<Table hover className="align-middle mb-0 portal-table">
									<thead>
										<tr>
											<th>Test Name</th>
											<th>Value</th>
											<th>Unit</th>
											<th>Reference Range</th>
											<th>Previous</th>
											<th>Change</th>
											<th>Status</th>
										</tr>
									</thead>
									<tbody>
										{SAMPLE_RESULTS.map((row) => {
											const flagged = row.status !== "Normal";
											return (
												<tr key={row.test} className={flagged ? "portal-row-flagged" : ""}>
													<td>
														<strong>{row.test}</strong>
													</td>
													<td>
														<strong className={flagged ? "text-danger" : ""}>
															{row.value}
														</strong>
													</td>
													<td className="text-muted">{row.unit}</td>
													<td className="text-muted">{row.range}</td>
													<td>{row.previous}</td>
													<td>{renderTrend(row.value, row.previous)}</td>
													<td>
														<Badge
															bg={statusVariant(row.status)}
															text={row.status === "Low" ? "dark" : undefined}
															className="d-inline-flex align-items-center gap-1"
														>
															{flagged ? <FaExclamationTriangle /> : <FaCheckCircle />}
															{row.status}
														</Badge>
													</td>
												</tr>
											);
										})}
									</tbody>
								</Table>
							</div>
						</div>

						<div className="portal-two-col">
							<div className="portal-card">
								<h3 className="portal-card-title">
									<FaRobot className="text-primary" /> Plain-Language AI Summary{" "}
									<Badge bg="light" text="dark" className="border ms-auto">
										Mock Preview
									</Badge>
								</h3>
								<p className="portal-prose">
									Most kidney and HDL cholesterol markers in this sample report appear
									within normal laboratory limits. However,{" "}
									<strong>Fasting Blood Sugar (128 mg/dL)</strong>,{" "}
									<strong>HbA1c (6.2%)</strong>, and{" "}
									<strong>LDL Cholesterol (134 mg/dL)</strong> are above their stated
									reference ranges, while <strong>Haemoglobin (11.4 g/dL)</strong> and{" "}
									<strong>Vitamin D (22 ng/mL)</strong> are slightly low.
								</p>
								<p className="portal-prose mb-0 text-muted small">
									Suggested discussion points for your next doctor visit: diet and
									glucose follow-up, lipid management, and whether iron/Vitamin D
									supplementation is appropriate.
								</p>
							</div>

							<div className="portal-card">
								<h3 className="portal-card-title">Previous Report Comparison</h3>
								<div className="portal-compare-list">
									<div className="portal-compare-item">
										<span>Fasting Blood Sugar</span>
										<span>
											112 &rarr; <strong className="text-danger">128 mg/dL</strong>
										</span>
									</div>
									<div className="portal-compare-item">
										<span>Total Cholesterol</span>
										<span>
											194 &rarr; <strong className="text-success">186 mg/dL</strong>
										</span>
									</div>
									<div className="portal-compare-item">
										<span>Vitamin D (25-OH)</span>
										<span>
											19 &rarr; <strong className="text-primary">22 ng/mL</strong>
										</span>
									</div>
									<div className="portal-compare-item">
										<span>Haemoglobin</span>
										<span>
											11.8 &rarr; <strong className="text-warning">11.4 g/dL</strong>
										</span>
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

export default AIReportAnalysis;
