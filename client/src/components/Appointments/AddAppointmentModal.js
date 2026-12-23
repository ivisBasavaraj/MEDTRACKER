import React, { useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import {
	FaCalendarAlt,
	FaUserMd,
	FaPhoneAlt,
	FaMapMarkerAlt,
	FaStickyNote,
	FaPlus,
} from "react-icons/fa";
import "./AddAppointmentModal.css";

const AddAppointmentModal = (props) => {
	const [show, setShow] = useState(false);
	const handleClose = () => setShow(false);
	const handleShow = () => setShow(true);

	const getMinDateTime = () => {
		const now = new Date();
		const offset = now.getTimezoneOffset();
		const local = new Date(now.getTime() - offset * 60000);
		return local.toISOString().slice(0, 16);
	};

	const handleSubmit = (e) => {
		props.handleSubmit(e);
		handleClose();
	};

	return (
		<div id="modal-container" className="appointment-modal-trigger">
			<Button className="appointment-open-btn" onClick={handleShow}>
				<FaPlus /> Add Appointment
			</Button>

			<Modal
				show={show}
				onHide={handleClose}
				centered
				dialogClassName="appointment-modal-dialog"
				contentClassName="appointment-modal-content"
			>
				<Modal.Header closeButton closeVariant="white" className="appointment-modal-header">
					<div className="appointment-modal-title-wrap">
						<span className="appointment-modal-icon">
							<FaCalendarAlt />
						</span>
						<div>
							<Modal.Title className="appointment-modal-title">
								Schedule Appointment
							</Modal.Title>
							<div className="appointment-modal-subtitle">
								Enter doctor and visit details below
							</div>
						</div>
					</div>
				</Modal.Header>

				<Modal.Body className="appointment-modal-body">
					<Form onSubmit={handleSubmit}>
						<Row className="g-3 mb-3">
							<Col md={6}>
								<Form.Group controlId="doctorName">
									<Form.Label className="appointment-label">
										<FaUserMd /> Doctor Name
									</Form.Label>
									<Form.Control
										type="text"
										className="appointment-input"
										placeholder="Dr. Full Name"
										onChange={(e) => props.setDoctorName(e.target.value)}
										required
									/>
								</Form.Group>
							</Col>
							<Col md={6}>
								<Form.Group controlId="doctorNumber">
									<Form.Label className="appointment-label">
										<FaPhoneAlt /> Phone Number
									</Form.Label>
									<Form.Control
										type="tel"
										className="appointment-input"
										placeholder="+91 98765 43210"
										onChange={(e) => props.setDoctorNumber(e.target.value)}
									/>
								</Form.Group>
							</Col>
						</Row>

						<Form.Group className="mb-3" controlId="appointmentTime">
							<Form.Label className="appointment-label">
								<FaCalendarAlt /> Date &amp; Time
							</Form.Label>
							<Form.Control
								type="datetime-local"
								className="appointment-input"
								min={getMinDateTime()}
								onChange={(e) =>
									props.setAppointmentDateAndTime(new Date(e.target.value))
								}
								required
							/>
						</Form.Group>

						<Form.Group className="mb-3" controlId="doctorAddress">
							<Form.Label className="appointment-label">
								<FaMapMarkerAlt /> Clinic / Hospital Address
							</Form.Label>
							<Form.Control
								as="textarea"
								rows={2}
								className="appointment-input"
								placeholder="Enter clinic or hospital address"
								onChange={(e) => props.setDoctorAddress(e.target.value)}
							/>
						</Form.Group>

						<Form.Group className="mb-1" controlId="notes">
							<Form.Label className="appointment-label">
								<FaStickyNote /> Notes
							</Form.Label>
							<Form.Control
								as="textarea"
								rows={2}
								className="appointment-input"
								placeholder="Symptoms, reports to bring, or reminders (optional)"
								onChange={(e) => props.setNotes(e.target.value)}
							/>
						</Form.Group>
					</Form>
				</Modal.Body>

				<Modal.Footer className="appointment-modal-footer">
					<Button
						variant="outline-secondary"
						className="appointment-cancel-btn"
						onClick={handleClose}
					>
						Cancel
					</Button>
					<Button className="appointment-submit-btn" onClick={handleSubmit}>
						<FaPlus /> Save Appointment
					</Button>
				</Modal.Footer>
			</Modal>
		</div>
	);
};

export default AddAppointmentModal;
