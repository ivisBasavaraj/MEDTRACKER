import { useEffect, useState } from "react";
import axios from "axios";
import { Badge, Button, Col, Form, Row } from "react-bootstrap";
import {
	FaUserCircle,
	FaSave,
	FaTimes,
	FaPhoneAlt,
	FaNotesMedical,
	FaInfoCircle,
} from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import { useAuthContext } from "../hooks/useAuthContext";
import "./portalPages.css";

const initialPersonal = {
	name: "",
	email: "",
	age: "",
	gender: "",
	height: "",
	weight: "",
};

const initialEmergency = {
	contactName: "Priya Sharma (Demo)",
	relationship: "Daughter",
	phone: "+91 98765 00000",
};

const initialHistory = {
	bloodGroup: "O+",
	allergies: "None reported",
	conditions: "Hypertension (placeholder)",
	notes: "Regular morning BP check recommended.",
};

const PatientProfile = () => {
	const { user } = useAuthContext();
	const [personal, setPersonal] = useState(initialPersonal);
	const [emergency, setEmergency] = useState(initialEmergency);
	const [history, setHistory] = useState(initialHistory);
	const [snapshot, setSnapshot] = useState({
		personal: initialPersonal,
		emergency: initialEmergency,
		history: initialHistory,
	});
	const [savedMsg, setSavedMsg] = useState("");
	const [errorMsg, setErrorMsg] = useState("");

	useEffect(() => {
		if (!user?.user_id || !user?.token) return;
		axios
			.get(`http://localhost:4000/api/user/${user.user_id}`, {
				headers: { Authorization: `Bearer ${user.token}` },
			})
			.then((res) => {
				const loaded = {
					name: res.data.name || "",
					email: res.data.email || "",
					age: res.data.age ?? "",
					gender: res.data.gender || "",
					height: res.data.height ?? "",
					weight: res.data.weight ?? "",
				};
				setPersonal(loaded);
				setSnapshot((prev) => ({ ...prev, personal: loaded }));
			})
			.catch((err) => {
				console.error("Failed to fetch profile:", err);
			});
	}, [user?.user_id, user?.token]);

	const handleSave = (e) => {
		e.preventDefault();
		setErrorMsg("");
		setSavedMsg("");

		if (!personal.name.trim()) {
			setErrorMsg("Full name is required.");
			return;
		}
		if (personal.age !== "" && (Number(personal.age) < 1 || Number(personal.age) > 130)) {
			setErrorMsg("Please enter a valid age between 1 and 130.");
			return;
		}

		setSnapshot({ personal, emergency, history });
		setSavedMsg("Profile changes saved in UI preview mode (local session only).");
	};

	const handleCancel = () => {
		setPersonal(snapshot.personal);
		setEmergency(snapshot.emergency);
		setHistory(snapshot.history);
		setErrorMsg("");
		setSavedMsg("");
	};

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
									<FaUserCircle className="text-primary" /> Patient Profile
								</h2>
								<p className="portal-page-subtitle">
									View and update personal details, emergency contacts, and medical history.
								</p>
							</div>
							<Badge bg="secondary">Demo Edit Mode</Badge>
						</div>

						<div className="portal-notice-banner">
							<FaInfoCircle className="flex-shrink-0 mt-1" />
							<span>
								Personal details load from your registered account. Emergency contact and
								medical history fields use placeholder data for UI demonstration.
							</span>
						</div>

						{errorMsg && <div className="alert alert-danger py-2 mb-0">{errorMsg}</div>}
						{savedMsg && <div className="alert alert-success py-2 mb-0">{savedMsg}</div>}

						<Form onSubmit={handleSave} className="d-flex flex-column gap-3">
							<div className="portal-card">
								<div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
									<span className="profile-placeholder-avatar">
										<FaUserCircle />
									</span>
									<div>
										<h3 className="mb-0 fs-5 fw-bold">{personal.name || "Patient"}</h3>
										<span className="text-muted small">{personal.email || "—"}</span>
									</div>
								</div>

								<h3 className="portal-card-title">Personal Details</h3>
								<Row className="g-3">
									<Col md={6}>
										<Form.Group controlId="profileName">
											<Form.Label className="portal-label">Full Name</Form.Label>
											<Form.Control
												type="text"
												className="portal-input"
												value={personal.name}
												onChange={(e) =>
													setPersonal({ ...personal, name: e.target.value })
												}
											/>
										</Form.Group>
									</Col>
									<Col md={6}>
										<Form.Group controlId="profileEmail">
											<Form.Label className="portal-label">Email Address</Form.Label>
											<Form.Control
												type="email"
												className="portal-input"
												value={personal.email}
												disabled
											/>
										</Form.Group>
									</Col>
									<Col md={3} xs={6}>
										<Form.Group controlId="profileAge">
											<Form.Label className="portal-label">Age</Form.Label>
											<Form.Control
												type="number"
												className="portal-input"
												value={personal.age}
												onChange={(e) =>
													setPersonal({ ...personal, age: e.target.value })
												}
											/>
										</Form.Group>
									</Col>
									<Col md={3} xs={6}>
										<Form.Group controlId="profileGender">
											<Form.Label className="portal-label">Gender</Form.Label>
											<Form.Select
												className="portal-input"
												value={personal.gender}
												onChange={(e) =>
													setPersonal({ ...personal, gender: e.target.value })
												}
											>
												<option value="">Select</option>
												<option value="male">Male</option>
												<option value="female">Female</option>
												<option value="other">Other</option>
											</Form.Select>
										</Form.Group>
									</Col>
									<Col md={3} xs={6}>
										<Form.Group controlId="profileHeight">
											<Form.Label className="portal-label">Height (cm)</Form.Label>
											<Form.Control
												type="number"
												className="portal-input"
												value={personal.height}
												onChange={(e) =>
													setPersonal({ ...personal, height: e.target.value })
												}
											/>
										</Form.Group>
									</Col>
									<Col md={3} xs={6}>
										<Form.Group controlId="profileWeight">
											<Form.Label className="portal-label">Weight (kg)</Form.Label>
											<Form.Control
												type="number"
												className="portal-input"
												value={personal.weight}
												onChange={(e) =>
													setPersonal({ ...personal, weight: e.target.value })
												}
											/>
										</Form.Group>
									</Col>
								</Row>
							</div>

							<div className="portal-two-col">
								<div className="portal-card">
									<h3 className="portal-card-title">
										<FaPhoneAlt className="text-primary" /> Emergency Contact
									</h3>
									<div className="d-flex flex-column gap-3">
										<Form.Group controlId="emergencyName">
											<Form.Label className="portal-label">Contact Name</Form.Label>
											<Form.Control
												type="text"
												className="portal-input"
												value={emergency.contactName}
												onChange={(e) =>
													setEmergency({ ...emergency, contactName: e.target.value })
												}
											/>
										</Form.Group>
										<Form.Group controlId="emergencyRel">
											<Form.Label className="portal-label">Relationship</Form.Label>
											<Form.Control
												type="text"
												className="portal-input"
												value={emergency.relationship}
												onChange={(e) =>
													setEmergency({ ...emergency, relationship: e.target.value })
												}
											/>
										</Form.Group>
										<Form.Group controlId="emergencyPhone">
											<Form.Label className="portal-label">Phone Number</Form.Label>
											<Form.Control
												type="tel"
												className="portal-input"
												value={emergency.phone}
												onChange={(e) =>
													setEmergency({ ...emergency, phone: e.target.value })
												}
											/>
										</Form.Group>
									</div>
								</div>

								<div className="portal-card">
									<h3 className="portal-card-title">
										<FaNotesMedical className="text-primary" /> Medical History (Optional)
									</h3>
									<div className="d-flex flex-column gap-3">
										<Form.Group controlId="historyBlood">
											<Form.Label className="portal-label">Blood Group</Form.Label>
											<Form.Control
												type="text"
												className="portal-input"
												value={history.bloodGroup}
												onChange={(e) =>
													setHistory({ ...history, bloodGroup: e.target.value })
												}
											/>
										</Form.Group>
										<Form.Group controlId="historyAllergies">
											<Form.Label className="portal-label">Allergies</Form.Label>
											<Form.Control
												type="text"
												className="portal-input"
												value={history.allergies}
												onChange={(e) =>
													setHistory({ ...history, allergies: e.target.value })
												}
											/>
										</Form.Group>
										<Form.Group controlId="historyConditions">
											<Form.Label className="portal-label">Existing Conditions</Form.Label>
											<Form.Control
												as="textarea"
												rows={2}
												className="portal-input"
												value={history.conditions}
												onChange={(e) =>
													setHistory({ ...history, conditions: e.target.value })
												}
											/>
										</Form.Group>
									</div>
								</div>
							</div>

							<div className="d-flex justify-content-end gap-2">
								<Button
									type="button"
									variant="outline-secondary"
									className="rounded-pill px-4"
									onClick={handleCancel}
								>
									<FaTimes /> Cancel
								</Button>
								<Button type="submit" className="portal-primary-btn px-4">
									<FaSave /> Save Profile
								</Button>
							</div>
						</Form>
					</main>
					<Footer />
				</div>
			</div>
		</>
	);
};

export default PatientProfile;
