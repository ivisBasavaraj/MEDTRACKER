import { useState } from "react";
import { Badge, Button, OverlayTrigger, Popover, Table } from "react-bootstrap";
import { CgUnavailable } from "react-icons/cg";
import { AiFillDelete } from "react-icons/ai";
import { FaPills } from "react-icons/fa";
import axios from "axios";
import { useAuthContext } from "../../hooks/useAuthContext";
import LoadingCircle from "../SkeletonLoaders/LoadingCircle";

const AllMedicinesTable = (props) => {
	const fetchedData = props.fetchedData;
	const [showPopup, setShowPopup] = useState(false);
	const [deleteID, setDeleteID] = useState(null);
	const [clickedIndex, setClickedIndex] = useState(null);
	const { user } = useAuthContext();

	const handlePopup = (event, id, index) => {
		setDeleteID(id);
		setShowPopup(true);
		setClickedIndex(index);
	};

	const handleClosePopup = () => {
		setShowPopup(false);
		setClickedIndex(null);
	};

	const popover = (
		<Popover id="popover-basic">
			<Popover.Header as="h3" className="text-white bg-danger">
				Warning
			</Popover.Header>
			<Popover.Body>
				Are you sure you want to <strong>delete this medicine?</strong>
				<div className="d-flex gap-2 mt-2">
					<Button
						size="sm"
						variant="danger"
						onClick={() => {
							handleDelete(deleteID);
							handleClosePopup();
						}}
					>
						Yes
					</Button>
					<Button size="sm" variant="outline-secondary" onClick={handleClosePopup}>
						No
					</Button>
				</div>
			</Popover.Body>
		</Popover>
	);

	const handleDelete = async (id) => {
		try {
			await axios.delete(`http://localhost:4000/api/medicines/${id}`, {
				headers: {
					Authorization: `Bearer ${user.token}`,
				},
			});
			props.setDeleteCalled(!props.deleteCalled);
		} catch (error) {
			console.log(error);
		}
	};

	if (!fetchedData) {
		return (
			<div className="d-flex justify-content-center py-5">
				<LoadingCircle />
			</div>
		);
	}

	if (fetchedData.length === 0) {
		return (
			<div className="medicines-empty">
				<FaPills className="medicines-empty-icon" />
				<h5>No medicines added yet</h5>
				<p className="text-muted mb-0">
					Click <strong>+ Add Medicine</strong> to start tracking doses and stock.
				</p>
			</div>
		);
	}

	const getTimeSlots = (timeOfDay) => {
		if (!timeOfDay) return [];
		const labels = [
			["morning", "Morning"],
			["afternoon", "Afternoon"],
			["evening", "Evening"],
			["night", "Night"],
		];
		return labels.filter(([key]) => timeOfDay[key]?.yesOrNot).map(([, label]) => label);
	};

	return (
		<div className="table-responsive">
			<Table hover className="medicines-styled-table align-middle mb-0">
				<thead>
					<tr>
						<th>Medicine Name</th>
						<th>Quantity</th>
						<th>Expiry Date</th>
						<th>Frequency</th>
						<th>Time of Day</th>
						<th className="text-end">Action</th>
					</tr>
				</thead>
				<tbody>
					{fetchedData.map((element, idx) => {
						const slots = getTimeSlots(element?.timeOfDay);
						const isLowStock = Number(element.quantity) <= 5;
						return (
							<tr key={element._id}>
								<td>
									<div className="d-flex align-items-center gap-2">
										<span className="med-row-icon">
											<FaPills />
										</span>
										<strong>{element.name}</strong>
									</div>
								</td>
								<td>
									<Badge bg={isLowStock ? "warning" : "success"} text={isLowStock ? "dark" : undefined}>
										{element.quantity} left
									</Badge>
								</td>
								<td className="text-muted">
									{element.expiry
										? new Date(element.expiry).toLocaleDateString()
										: "—"}
								</td>
								<td>
									{element.frequency ? (
										<Badge bg="light" text="dark" className="border">
											{element.frequency}
										</Badge>
									) : (
										<CgUnavailable className="text-muted" />
									)}
								</td>
								<td>
									{slots.length === 0 ? (
										<CgUnavailable className="text-muted" />
									) : (
										<div className="d-flex flex-wrap gap-1">
											{slots.map((slot) => (
												<span key={slot} className="med-slot-pill">
													{slot}
												</span>
											))}
										</div>
									)}
								</td>
								<td className="text-end" id="popup-overlay">
									<OverlayTrigger
										trigger="click"
										placement="left"
										overlay={popover}
										rootClose
										flip
										fallbackPlacements={["top", "bottom", "right"]}
										show={showPopup && clickedIndex === idx}
										onHide={handleClosePopup}
									>
										<Button
											size="sm"
											variant="outline-danger"
											className="med-delete-btn"
											title="Delete medicine"
											onClick={(e) => handlePopup(e, element._id, idx)}
										>
											<AiFillDelete id="delete-button-overlay" />
										</Button>
									</OverlayTrigger>
								</td>
							</tr>
						);
					})}
				</tbody>
			</Table>
		</div>
	);
};

export default AllMedicinesTable;
