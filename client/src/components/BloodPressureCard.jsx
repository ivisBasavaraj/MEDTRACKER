import { Badge, Button } from "react-bootstrap";
import axios from "axios";
import { useAuthContext } from "../hooks/useAuthContext";
import { FaHeartbeat, FaTrash, FaClock } from "react-icons/fa";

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

const formatTime = (value) => {
	if (!value) return "—";
	return new Date(value).toLocaleTimeString([], {
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit",
	});
};

const BloodPressureCard = ({ bpData, onRefresh }) => {
	const { user } = useAuthContext();

	const latest = bpData?.latest || null;
	const history = bpData?.history || [];

	const handleDelete = async (id) => {
		try {
			await axios.delete(`http://localhost:4000/api/vitals/bp/${id}`, {
				headers: { Authorization: `Bearer ${user.token}` },
			});
			onRefresh();
		} catch (err) {
			console.error(err.response?.data?.error || "Failed to delete reading");
		}
	};

	return (
		<div className="dash-component d-flex flex-column justify-content-center">
			{latest ? (
				<div className="text-center mb-2">
					<div className="d-flex justify-content-center align-items-baseline gap-1">
						<FaHeartbeat style={{ color: "#dc3545", fontSize: "1.6rem" }} />
						<span style={{ fontSize: "2.1rem", fontWeight: 700 }}>
							{latest.systolic}/{latest.diastolic}
						</span>
						<span className="text-muted">mmHg</span>
					</div>
					<div className="d-flex justify-content-center gap-2 mt-1 flex-wrap">
						<Badge bg={statusVariant(latest.status)}>{latest.status}</Badge>
						<Badge bg="secondary">{latest.source === "iot" ? "IoT" : "Manual"}</Badge>
						{latest.pulse != null && (
							<Badge bg="light" text="dark">
								Pulse: {latest.pulse} bpm
							</Badge>
						)}
					</div>
					<div className="d-flex justify-content-center align-items-center gap-1 text-dark small fw-semibold mt-2">
						<FaClock className="text-primary" />
						<span>{formatTime(latest.recordedAt)}</span>
					</div>
				</div>
			) : (
				<p className="text-muted text-center mb-0">No BP readings recorded yet.</p>
			)}

			{history.length > 1 && (
				<div style={{ maxHeight: "110px", overflowY: "auto" }} className="small mt-2">
					{history.slice(1, 5).map((item) => (
						<div
							key={item._id}
							className="d-flex justify-content-between align-items-center py-1 border-bottom"
						>
							<span>
								<strong>
									{item.systolic}/{item.diastolic}
								</strong>{" "}
								mmHg
								{item.pulse != null ? ` · ${item.pulse} bpm` : ""}
							</span>
							<span className="d-flex align-items-center gap-2 text-muted">
								<span>{formatTime(item.recordedAt)}</span>
								{!String(item._id).startsWith("demo-") && (
									<Button
										variant="link"
										size="sm"
										className="p-0 text-danger"
										title="Delete reading"
										onClick={() => handleDelete(item._id)}
									>
										<FaTrash />
									</Button>
								)}
							</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
};

export default BloodPressureCard;
