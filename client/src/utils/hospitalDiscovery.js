import axios from "axios";

export const HOSPITAL_CATEGORIES = [
	"General Hospital",
	"Cardiology",
	"Orthopedic",
	"Dermatology",
	"Neurology",
	"Dental",
	"Eye Care",
	"Multispecialty Hospital",
];

export const RADIUS_OPTIONS = [5, 10, 15, 25];

const API_BASE_URL = "http://localhost:4000";

const toRadians = (deg) => (deg * Math.PI) / 180;

/**
 * Calculates great-circle distance (in kilometres) between two GPS points.
 */
export const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
	const earthRadiusKm = 6371;
	const dLat = toRadians(lat2 - lat1);
	const dLon = toRadians(lon2 - lon1);
	const a =
		Math.sin(dLat / 2) * Math.sin(dLat / 2) +
		Math.cos(toRadians(lat1)) *
			Math.cos(toRadians(lat2)) *
			Math.sin(dLon / 2) *
			Math.sin(dLon / 2);
	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return earthRadiusKm * c;
};

/**
 * Filters hospitals to those strictly within radiusKm of userCoords and sorts nearest-first.
 */
export const filterHospitalsByRadius = (hospitals, userCoords, radiusKm) => {
	if (!Array.isArray(hospitals) || !userCoords) return [];
	return hospitals
		.map((hospital) => {
			if (
				typeof hospital.latitude === "number" &&
				typeof hospital.longitude === "number"
			) {
				const computed = calculateDistanceKm(
					userCoords.latitude,
					userCoords.longitude,
					hospital.latitude,
					hospital.longitude
				);
				return {
					...hospital,
					distanceKm: Number(computed.toFixed(2)),
				};
			}
			return hospital;
		})
		.filter(
			(hospital) =>
				typeof hospital.distanceKm === "number" && hospital.distanceKm <= radiusKm
		)
		.sort((a, b) => a.distanceKm - b.distanceKm);
};

/**
 * Requests the user's current coordinates via the Browser Geolocation API.
 * Rejects with a structured error code instead of falling back to a hardcoded location.
 */
export const requestUserLocation = () =>
	new Promise((resolve, reject) => {
		if (!navigator.geolocation) {
			reject({
				code: "UNSUPPORTED",
				message:
					"Your browser does not support location services. Please try a modern browser.",
			});
			return;
		}

		navigator.geolocation.getCurrentPosition(
			(position) => {
				resolve({
					latitude: position.coords.latitude,
					longitude: position.coords.longitude,
				});
			},
			(err) => {
				if (err.code === err.PERMISSION_DENIED) {
					reject({
						code: "PERMISSION_DENIED",
						message:
							"Location permission is required to find real hospitals near you. Please allow location access in your browser settings and try again.",
					});
				} else if (err.code === err.TIMEOUT) {
					reject({
						code: "TIMEOUT",
						message:
							"Location request timed out. Please ensure GPS/location services are enabled and retry.",
					});
				} else {
					reject({
						code: "POSITION_UNAVAILABLE",
						message:
							"Unable to determine your current location. Please check your device location settings and retry.",
					});
				}
			},
			{
				enableHighAccuracy: true,
				timeout: 12000,
				maximumAge: 60000,
			}
		);
	});

/**
 * Fetches nearby real hospitals through the backend Google Places proxy.
 * No API key is exposed in frontend code.
 */
export const fetchNearbyHospitals = async ({
	latitude,
	longitude,
	category,
	radiusKm,
	token,
}) => {
	const response = await axios.post(
		`${API_BASE_URL}/api/hospitals/nearby`,
		{ latitude, longitude, category, radiusKm },
		{
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
		}
	);
	return response.data;
};
