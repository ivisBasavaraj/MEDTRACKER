import React, { useState } from "react";
import { Badge, Button, Form, Spinner } from "react-bootstrap";
import { IoIosNavigate } from "react-icons/io";
import {
	FaSearch,
	FaHospital,
	FaPhoneAlt,
	FaMapMarkerAlt,
	FaStar,
	FaCalendarCheck,
	FaLocationArrow,
	FaRedo,
} from "react-icons/fa";
import Navbar from "../components/Navbar";
import Sidenav from "../components/Sidenav";
import Footer from "../components/Footer";
import HospitalAppointmentModal from "../components/HospitalAppointmentModal";
import { useAuthContext } from "../hooks/useAuthContext";
import {
	HOSPITAL_CATEGORIES,
	RADIUS_OPTIONS,
	requestUserLocation,
	fetchNearbyHospitals,
	filterHospitalsByRadius,
} from "../utils/hospitalDiscovery";
import "./search.css";

const HospitalSkeletonGrid = () => (
	<div className="search-results-grid" aria-label="Loading hospitals">
		{[1, 2, 3, 4, 5, 6].map((item) => (
			<div key={item} className="hospital-skeleton-card">
				<div className="d-flex gap-3 align-items-center mb-3">
					<div className="skeleton-box skeleton-avatar" />
					<div className="flex-grow-1">
						<div className="skeleton-box skeleton-title mb-2" />
						<div className="skeleton-box skeleton-badge" />
					</div>
				</div>
				<div className="skeleton-box skeleton-line mb-2" />
				<div className="skeleton-box skeleton-line short mb-3" />
				<div className="d-flex gap-2">
					<div className="skeleton-box skeleton-btn flex-grow-1" />
					<div className="skeleton-box skeleton-btn flex-grow-1" />
				</div>
			</div>
		))}
	</div>
);

const Search = () => {
	const { user } = useAuthContext();
	const [category, setCategory] = useState("General Hospital");
	const [radiusKm, setRadiusKm] = useState(10);
	const [userLocation, setUserLocation] = useState(null);
	const [hospitals, setHospitals] = useState(null);
	const [status, setStatus] = useState("idle"); // idle | locating | fetching | done
	const [error, setError] = useState(null); // { type: 'location' | 'api', message }
	const [selectedHospital, setSelectedHospital] = useState(null);
	const [showDemoModal, setShowDemoModal] = useState(false);

	const isBusy = status === "locating" || status === "fetching";

	const runHospitalSearch = async () => {
		setError(null);
		setStatus("locating");

		let coords;
		try {
			coords = await requestUserLocation();
			setUserLocation(coords);
		} catch (locErr) {
			setStatus("idle");
			setError({
				type: "location",
				message: locErr.message || "Location permission is required to search nearby hospitals.",
			});
			return;
		}

		setStatus("fetching");
		try {
			const data = await fetchNearbyHospitals({
				latitude: coords.latitude,
				longitude: coords.longitude,
				category,
				radiusKm,
				token: user?.token,
			});

			const filtered = filterHospitalsByRadius(
				data?.hospitals || [],
				coords,
				radiusKm
			);
			setHospitals(filtered);
			setStatus("done");
		} catch (apiErr) {
			let title = "Unable to Fetch Hospitals";
			let message =
				"An unexpected backend server error occurred while searching for hospitals.";

			if (!apiErr.response) {
				title = "Backend Server Unreachable";
				message =
					"Could not connect to the backend server (http://localhost:4000). Verify the backend server is running and try again.";
			} else if (apiErr.response.status === 404 && !apiErr.response.data?.code) {
				title = "Backend Update Not Loaded";
				message =
					"The hospital search route (/api/hospitals/nearby) was not found on the running backend. Restart the backend server so it loads the latest code.";
			} else if (apiErr.response.status === 401) {
				title = "Session Expired";
				message = "Your login session is invalid or expired. Please log out and sign in again.";
			} else if (apiErr.response.data?.code === "PLACES_API_KEY_MISSING") {
				title = "Google API Key Missing";
				message = apiErr.response.data.error;
			} else if (apiErr.response.data?.code === "PLACES_AUTH_ERROR") {
				title = "Google API Authorization Failed";
				message = apiErr.response.data.error;
			} else if (
				apiErr.response.data?.code === "PLACES_BILLING_ERROR" ||
				apiErr.response.data?.code === "PLACES_API_DISABLED"
			) {
				title = "Google Cloud Configuration Issue";
				message = apiErr.response.data.error;
			} else if (apiErr.response.data?.code === "PLACES_NETWORK_ERROR") {
				title = "Network Failure";
				message = apiErr.response.data.error;
			} else if (apiErr.response.data?.error) {
				message = apiErr.response.data.error;
			}

			setStatus("idle");
			setError({ type: "api", title, message });
		}
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		if (isBusy) return;
		runHospitalSearch();
	};

	const handleOpenDemoAppointment = (hospital) => {
		setSelectedHospital(hospital);
		setShowDemoModal(true);
	};

	const handleCloseDemoModal = () => {
		setShowDemoModal(false);
		setSelectedHospital(null);
	};

	return (
		<>
			<Navbar buttons="true" LogButton="true" hideBrand />
			<div className="page-container">
				<Sidenav />
				<div className="search-main-col">
					<div className="search-content">
						<div className="search-header">
							<h2>Search Hospitals</h2>
							<p>
								Discover real hospitals near your current location using your selected
								specialty and search radius.
							</p>
						</div>

						<Form onSubmit={handleSubmit} className="search-filter-card">
							<Form.Group className="search-field" controlId="hospitalCategory">
								<Form.Label className="search-label">Hospital Category</Form.Label>
								<Form.Select
									className="search-input"
									value={category}
									disabled={isBusy}
									onChange={(e) => setCategory(e.target.value)}
								>
									{HOSPITAL_CATEGORIES.map((cat) => (
										<option key={cat} value={cat}>
											{cat}
										</option>
									))}
								</Form.Select>
							</Form.Group>

							<Form.Group className="search-field" controlId="hospitalRadius">
								<Form.Label className="search-label">Search Radius</Form.Label>
								<Form.Select
									className="search-input"
									value={radiusKm}
									disabled={isBusy}
									onChange={(e) => setRadiusKm(Number(e.target.value))}
								>
									{RADIUS_OPTIONS.map((km) => (
										<option key={km} value={km}>
											Within {km} km
										</option>
									))}
								</Form.Select>
							</Form.Group>

							<Button type="submit" className="search-submit-btn" disabled={isBusy}>
								{status === "locating" ? (
									<>
										<Spinner animation="border" size="sm" /> Getting Location...
									</>
								) : status === "fetching" ? (
									<>
										<Spinner animation="border" size="sm" /> Searching...
									</>
								) : (
									<>
										<FaSearch /> Search Hospitals
									</>
								)}
							</Button>
						</Form>

						{status === "locating" && (
							<div className="search-status-banner">
								<Spinner animation="border" size="sm" className="text-primary" />
								<span>
									Waiting for your location permission to find nearby{" "}
									<strong>{category}</strong> options within{" "}
									<strong>{radiusKm} km</strong>...
								</span>
							</div>
						)}

						{error && (
							<div className="search-error-card" role="alert">
								<div className="d-flex align-items-start gap-2">
									<FaLocationArrow className="text-danger mt-1 flex-shrink-0" />
									<div>
										<strong>
											{error.title ||
												(error.type === "location"
													? "Location Access Required"
													: "Unable to Fetch Hospitals")}
										</strong>
										<p className="mb-0 small mt-1">{error.message}</p>
									</div>
								</div>
								<Button
									variant="outline-danger"
									size="sm"
									className="search-retry-btn"
									disabled={isBusy}
									onClick={runHospitalSearch}
								>
									<FaRedo />{" "}
									{error.type === "location" ? "Retry Location Access" : "Retry Search"}
								</Button>
							</div>
						)}

						{status === "fetching" && <HospitalSkeletonGrid />}

						{status !== "fetching" && (
							<div className="search-results-area">
								{hospitals === null && !error ? (
									<div className="search-empty-card">
										<FaHospital className="search-empty-icon" />
										<h5>Find nearby hospitals</h5>
										<p className="text-muted mb-0">
											Select a category and radius, then click{" "}
											<strong>Search Hospitals</strong> to share your location and
											view real nearby hospitals.
										</p>
									</div>
								) : hospitals !== null && hospitals.length === 0 ? (
									<div className="search-empty-card">
										<FaHospital className="search-empty-icon" />
										<h5>
											No hospitals found within this range. Try increasing your
											search radius.
										</h5>
										<p className="text-muted mb-0">
											Current filter: <strong>{category}</strong> &middot;{" "}
											<strong>{radiusKm} km</strong>
										</p>
									</div>
								) : (
									hospitals !== null && (
										<>
											<div className="search-results-meta">
												<span>
													Showing <strong>{hospitals.length}</strong>{" "}
													{hospitals.length === 1 ? "hospital" : "hospitals"} for{" "}
													<strong>{category}</strong> within{" "}
													<strong>{radiusKm} km</strong>
												</span>
												{userLocation && (
													<span className="text-muted small">
														Sorted by distance from your location
													</span>
												)}
											</div>

											<div className="search-results-grid">
												{hospitals.map((hospital) => (
													<article key={hospital.id} className="doctor-result-card">
														<div>
															<div className="doctor-card-top">
																<span className="doctor-avatar-badge">
																	<FaHospital />
																</span>
																<div className="min-w-0 flex-grow-1">
																	<h5
																		className="doctor-card-title"
																		title={hospital.name}
																	>
																		{hospital.name}
																	</h5>
																	<div className="d-flex flex-wrap gap-1 mt-1">
																		{hospital.category && (
																			<Badge bg="primary" className="doctor-badge">
																				{hospital.category}
																			</Badge>
																		)}
																		<Badge
																			bg="light"
																			text="dark"
																			className="border doctor-badge"
																		>
																			{hospital.distanceKm.toFixed(2)} km away
																		</Badge>
																	</div>
																</div>
															</div>

															<div className="doctor-card-meta mt-3">
																{hospital.address && (
																	<div>
																		<FaMapMarkerAlt />
																		<span>{hospital.address}</span>
																	</div>
																)}
																{hospital.phoneNumber && (
																	<div>
																		<FaPhoneAlt />
																		<span>{hospital.phoneNumber}</span>
																	</div>
																)}
																{hospital.rating !== null && (
																	<div className="hospital-rating-row">
																		<FaStar className="text-warning" />
																		<span>
																			<strong>{hospital.rating.toFixed(1)}</strong>
																			{hospital.userRatingCount !== null
																				? ` (${hospital.userRatingCount} reviews)`
																				: ""}
																		</span>
																	</div>
																)}
															</div>
														</div>

														<div className="hospital-card-actions">
															<a
																className="doctor-map-btn"
																href={hospital.googleMapsUri}
																target="_blank"
																rel="noreferrer"
															>
																<IoIosNavigate /> View on Google Maps
															</a>
															<Button
																type="button"
																className="hospital-appt-btn"
																onClick={() => handleOpenDemoAppointment(hospital)}
															>
																<FaCalendarCheck /> Appointment
															</Button>
														</div>
													</article>
												))}
											</div>
										</>
									)
								)}
							</div>
						)}
					</div>
					<Footer />
				</div>
			</div>

			<HospitalAppointmentModal
				show={showDemoModal}
				hospital={selectedHospital}
				onClose={handleCloseDemoModal}
			/>
		</>
	);
};

export default Search;
