import React, { useState } from "react";
import { Button, Col, Form, Modal, Row } from "react-bootstrap";
import { FaPills, FaPlus } from "react-icons/fa";
import "../../pages/tabletManager.css";

const AddMedicineModal = (props) => {
	const [show, setShow] = useState(false);
	const [isDaily, setIsDaily] = useState(false);

	const handleClose = () => {
		setShow(false);
		setIsDaily(false);
	};
	const handleShow = () => setShow(true);

	const handleSubmit = (e) => {
		if (props.error) {
			handleClose();
		} else {
			props.handleSubmit(e);
			handleClose();
		}
	};

	const timeOptions = [
		{ id: "med-time-morning", label: "Morning", index: 0 },
		{ id: "med-time-afternoon", label: "Afternoon", index: 1 },
		{ id: "med-time-evening", label: "Evening", index: 2 },
		{ id: "med-time-night", label: "Night", index: 3 },
	];

	return (
		<div id="modal-container">
			<Button id="add-medicine-button" onClick={handleShow}>
				<FaPlus /> Add Medicine
			</Button>

			<Modal
				show={show}
				onHide={handleClose}
				centered
				contentClassName="med-modal-content"
			>
				<Modal.Header closeButton closeVariant="white" className="med-modal-header">
					<div className="d-flex align-items-center gap-3">
						<span className="med-modal-icon">
							<FaPills />
						</span>
						<div>
							<Modal.Title className="med-modal-title">Add Medicine</Modal.Title>
							<div className="med-modal-subtitle">
								Track stock, expiry date, and dose timing
							</div>
						</div>
					</div>
				</Modal.Header>

				<Modal.Body className="med-modal-body">
					<Form onSubmit={handleSubmit}>
						<Form.Group className="mb-3" controlId="medicineName">
							<Form.Label className="med-label">Medicine Name</Form.Label>
							<Form.Control
								autoFocus
								type="text"
								className="med-input"
								placeholder="e.g. Paracetamol 500mg"
								onChange={(e) => props.setName(e.target.value)}
							/>
						</Form.Group>

						<Row className="g-3 mb-3">
							<Col xs={6}>
								<Form.Group controlId="medicineQty">
									<Form.Label className="med-label">Quantity</Form.Label>
									<Form.Control
										type="number"
										min="1"
										className="med-input"
										placeholder="e.g. 20"
										onChange={(e) => props.setQuantity(e.target.value)}
									/>
								</Form.Group>
							</Col>
							<Col xs={6}>
								<Form.Group controlId="medicineExpiry">
									<Form.Label className="med-label">Expiry Date</Form.Label>
									<Form.Control
										type="date"
										className="med-input"
										onChange={(e) => props.setExpiry(e.target.value)}
									/>
								</Form.Group>
							</Col>
						</Row>

						<Form.Group className="med-freq-box">
							<div className="d-flex align-items-center justify-content-between">
								<div>
									<div className="med-label mb-0">Daily Schedule</div>
									<div className="text-muted small">
										Toggle on to select dose times
									</div>
								</div>
								<Form.Check
									type="switch"
									id="med-daily-switch"
									checked={isDaily}
									value="Daily"
									onChange={(e) => {
										const next = !isDaily;
										setIsDaily(next);
										props.setFrequency(next ? e.target.value : "");
									}}
								/>
							</div>

							{isDaily && (
								<div className="mt-3 pt-3 border-top">
									<Form.Label className="med-label mb-2">Time of Day</Form.Label>
									<div className="d-flex flex-wrap gap-3">
										{timeOptions.map((opt) => (
											<Form.Check
												key={opt.id}
												id={opt.id}
												type="checkbox"
												label={opt.label}
												name="group1"
												className="modal-checkbox"
												ref={(elem) =>
													(props.checkboxesRef.current[opt.index] = elem)
												}
											/>
										))}
									</div>
								</div>
							)}
						</Form.Group>
					</Form>
				</Modal.Body>

				<Modal.Footer className="med-modal-footer">
					<Button
						variant="outline-secondary"
						className="med-cancel-btn"
						onClick={handleClose}
					>
						Cancel
					</Button>
					<Button className="med-save-btn" onClick={handleSubmit}>
						<FaPlus /> Save Medicine
					</Button>
				</Modal.Footer>
			</Modal>
		</div>
	);
};

export default AddMedicineModal;
