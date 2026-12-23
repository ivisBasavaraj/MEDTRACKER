import React from "react";
import { Badge, Button, Modal } from "react-bootstrap";
import { FaCheckCircle, FaHospital, FaCalendarAlt, FaInfoCircle } from "react-icons/fa";

const HospitalAppointmentModal = ({ show, hospital, onClose }) => {
	const currentDate = new Date().toLocaleDateString([], {
		weekday: "long",
		day: "2-digit",
		month: "long",
		year: "numeric",
	});

	return (
		<Modal
			show={show}
			onHide={onClose}
			centered
			contentClassName="hospital-demo-modal-content"
		>
			<Modal.Header closeButton className="hospital-demo-modal-header">
				<Modal.Title className="d-flex align-items-center gap-2 fs-5">
					<FaCheckCircle className="text-success" />
					Appointment Completed Successfully!
				</Modal.Title>
			</Modal.Header>

			<Modal.Body className="p-4">
				<div className="hospital-demo-summary">
					<div className="hospital-demo-row">
						<span className="hospital-demo-label">
							<FaHospital /> Hospital
						</span>
						<strong>{hospital?.name || "Selected Hospital"}</strong>
					</div>

					<div className="hospital-demo-row">
						<span className="hospital-demo-label">Confirmation Status</span>
						<Badge bg="primary" className="px-2 py-1">
							Demo Appointment
						</Badge>
					</div>

					<div className="hospital-demo-row">
						<span className="hospital-demo-label">
							<FaCalendarAlt /> Date
						</span>
						<span>{currentDate}</span>
					</div>
				</div>

				<div className="hospital-demo-notice mt-3">
					<FaInfoCircle className="flex-shrink-0 mt-1" />
					<span>
						This is a <strong>demo confirmation</strong> within Cresta Health for
						preview purposes only. No real hospital appointment has been booked and no
						external hospital system was contacted.
					</span>
				</div>
			</Modal.Body>

			<Modal.Footer className="hospital-demo-modal-footer">
				<Button className="search-submit-btn" onClick={onClose}>
					Close
				</Button>
			</Modal.Footer>
		</Modal>
	);
};

export default HospitalAppointmentModal;
