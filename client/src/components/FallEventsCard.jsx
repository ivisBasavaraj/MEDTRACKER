import { Badge, Button } from "react-bootstrap";
import axios from "axios";
import { useAuthContext } from "../hooks/useAuthContext";
import { FaExclamationTriangle, FaTrash, FaClock } from "react-icons/fa";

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

const FallEventsCard = ({ fallsData, onRefresh }) => {
	const { user } = useAuthContext();

	const totalCount = fallsData?.totalCount ?? 0;
	const last7DaysCount = fallsData?.last7DaysCount ?? 0;
	const last30DaysCount = fallsData?.last30DaysCount ?? 0;
	const lastFall = fallsData?.lastFall || null;
	const events = fallsData?.events || [];

	const handleDelete = async (id) => {
		try {
			await axios.delete(`http://localhost:4000/api/vitals/falls/${id}`, {
				headers: { Authorization: `Bearer ${user.token}` },
			});
			onRefresh();
		} catch (err) {
			console.error(err.response?.data?.error || "Failed to delete fall event");
		}
	};

	return (
		<div className="dash-component d-flex flex-column justify-content-center">
			<div className="text-center mb-2">
				<div className="d-flex justify-content-center align-items-center gap-2">
					<FaExclamationTriangle
						style={{
							color: totalCount > 0 ? "#dc3545" : "#6c757d",
							fontSize: "1.8rem",
						}}
					/>
					<span
						style={{
							fontSize: "2.3rem",
							fontWeight: 700,
							color: totalCount > 0 ? "#dc3545" : "#212529",
						}}
					>
						{totalCount}
					</span>
				</div>
				<div className="text-muted small">
					Total physical falls · {last7DaysCount} last 7d · {last30DaysCount} last 30d
				</div>
				{lastFall ? (
					<>
						<div className="d-flex justify-content-center gap-2 mt-1 flex-wrap">
							<Badge bg={severityVariant(lastFall.severity)}>
								{lastFall.severity}
							</Badge>
							<Badge bg="secondary">
								{lastFall.source === "iot" ? "IoT" : "Manual"}
							</Badge>
						</div>
						<div className="d-flex justify-content-center align-items-center gap-1 text-dark small fw-semibold mt-2">
							<FaClock className="text-danger" />
							<span>Last fall: {formatTime(lastFall.detectedAt)}</span>
						</div>
					</>
				) : (
					<div className="text-success small mt-1">No falls recorded.</div>
				)}
			</div>

			{events.length > 0 && (
				<div style={{ maxHeight: "110px", overflowY: "auto" }} className="small mt-2">
					{events.slice(0, 5).map((ev) => (
						<div
							key={ev._id}
							className="d-flex justify-content-between align-items-center py-1 border-bottom"
						>
							<span className="text-truncate me-2">
								<Badge bg={severityVariant(ev.severity)} className="me-1">
									{ev.severity}
								</Badge>
								{ev.note || "Fall logged"}
							</span>
							<span className="d-flex align-items-center gap-2 text-muted flex-shrink-0">
								<span>{formatTime(ev.detectedAt)}</span>
								{!String(ev._id).startsWith("demo-") && (
									<Button
										variant="link"
										size="sm"
										className="p-0 text-danger"
										title="Remove fall event"
										onClick={() => handleDelete(ev._id)}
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

export default FallEventsCard;
