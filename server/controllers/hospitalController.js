const ALLOWED_RADII_KM = [5, 10, 15, 25];

const CATEGORY_CONFIG = {
	"General Hospital": {
		mode: "nearby",
		includedTypes: ["hospital"],
	},
	Cardiology: {
		mode: "text",
		textQuery: "cardiology hospital",
	},
	Orthopedic: {
		mode: "text",
		textQuery: "orthopedic hospital",
	},
	Dermatology: {
		mode: "text",
		textQuery: "dermatology clinic hospital",
	},
	Neurology: {
		mode: "text",
		textQuery: "neurology hospital",
	},
	Dental: {
		mode: "nearby",
		includedTypes: ["dental_clinic", "dentist"],
	},
	"Eye Care": {
		mode: "text",
		textQuery: "eye care hospital ophthalmology",
	},
	"Multispecialty Hospital": {
		mode: "text",
		textQuery: "multispecialty hospital",
	},
};

const FIELD_MASK = [
	"places.id",
	"places.displayName",
	"places.formattedAddress",
	"places.location",
	"places.rating",
	"places.userRatingCount",
	"places.nationalPhoneNumber",
	"places.internationalPhoneNumber",
	"places.primaryTypeDisplayName",
	"places.googleMapsUri",
].join(",");

const toRadians = (deg) => (deg * Math.PI) / 180;

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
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

const normalizePlace = (place, userLat, userLng, fallbackCategory) => {
	const lat = place.location?.latitude;
	const lng = place.location?.longitude;
	if (typeof lat !== "number" || typeof lng !== "number") {
		return null;
	}

	const distanceKm = calculateDistanceKm(userLat, userLng, lat, lng);

	return {
		id: place.id,
		name: place.displayName?.text || null,
		address: place.formattedAddress || null,
		latitude: lat,
		longitude: lng,
		distanceKm: Number(distanceKm.toFixed(2)),
		category: place.primaryTypeDisplayName?.text || fallbackCategory || null,
		rating: typeof place.rating === "number" ? place.rating : null,
		userRatingCount:
			typeof place.userRatingCount === "number" ? place.userRatingCount : null,
		phoneNumber:
			place.nationalPhoneNumber || place.internationalPhoneNumber || null,
		googleMapsUri:
			place.googleMapsUri ||
			`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
	};
};

const classifyGoogleApiError = (status, payload) => {
	const rawMessage = payload?.error?.message || "";
	const apiStatus = payload?.error?.status || "";
	const lower = rawMessage.toLowerCase();

	if (
		lower.includes("billing") ||
		lower.includes("quota") ||
		lower.includes("rate limit") ||
		apiStatus === "RESOURCE_EXHAUSTED"
	) {
		return {
			httpStatus: status === 429 ? 429 : 403,
			code: "PLACES_BILLING_ERROR",
			error:
				"Google Places API billing or quota issue. Confirm billing is enabled and quota is available in Google Cloud Console.",
		};
	}

	if (
		lower.includes("has not been used") ||
		lower.includes("disabled") ||
		lower.includes("places api (new)")
	) {
		return {
			httpStatus: 403,
			code: "PLACES_API_DISABLED",
			error:
				"Places API (New) is not enabled for this Google Cloud project. Enable 'Places API (New)' in Google Cloud Console and retry.",
		};
	}

	if (
		status === 401 ||
		status === 403 ||
		apiStatus === "PERMISSION_DENIED" ||
		apiStatus === "UNAUTHENTICATED" ||
		lower.includes("api key not valid") ||
		lower.includes("invalid api key")
	) {
		return {
			httpStatus: 403,
			code: "PLACES_AUTH_ERROR",
			error:
				"Google Places API authorization failed. Check that GOOGLE_PLACES_API_KEY is valid and permitted to call Places API (New).",
		};
	}

	return {
		httpStatus: status >= 400 && status < 600 ? status : 502,
		code: "PLACES_API_ERROR",
		error:
			rawMessage ||
			"Failed to retrieve nearby hospitals from Google Places API.",
	};
};

// POST /api/hospitals/nearby
const getNearbyHospitals = async (req, res) => {
	const apiKey = process.env.GOOGLE_PLACES_API_KEY;
	if (!apiKey || !apiKey.trim()) {
		console.error("[hospitals] GOOGLE_PLACES_API_KEY is not set in server/.env");
		return res.status(503).json({
			code: "PLACES_API_KEY_MISSING",
			error:
				"Google Places API key is missing on the server. Add GOOGLE_PLACES_API_KEY to server/.env and restart the backend.",
		});
	}

	const lat = Number(req.body?.latitude);
	const lng = Number(req.body?.longitude);
	const rawRadius = Number(req.body?.radiusKm ?? 10);
	const radiusKm = ALLOWED_RADII_KM.includes(rawRadius) ? rawRadius : 10;
	const category =
		typeof req.body?.category === "string" && CATEGORY_CONFIG[req.body.category]
			? req.body.category
			: "General Hospital";

	if (
		!Number.isFinite(lat) ||
		!Number.isFinite(lng) ||
		lat < -90 ||
		lat > 90 ||
		lng < -180 ||
		lng > 180
	) {
		return res.status(400).json({
			code: "INVALID_COORDINATES",
			error: "Valid latitude and longitude coordinates are required.",
		});
	}

	const radiusMeters = radiusKm * 1000;
	const config = CATEGORY_CONFIG[category];

	const endpoint =
		config.mode === "nearby"
			? "https://places.googleapis.com/v1/places:searchNearby"
			: "https://places.googleapis.com/v1/places:searchText";

	const requestBody =
		config.mode === "nearby"
			? {
					includedTypes: config.includedTypes,
					maxResultCount: 20,
					rankPreference: "DISTANCE",
					locationRestriction: {
						circle: {
							center: { latitude: lat, longitude: lng },
							radius: radiusMeters,
						},
					},
			  }
			: {
					textQuery: config.textQuery,
					pageSize: 20,
					rankPreference: "DISTANCE",
					locationBias: {
						circle: {
							center: { latitude: lat, longitude: lng },
							radius: radiusMeters,
						},
					},
			  };

	try {
		const response = await fetch(endpoint, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"X-Goog-Api-Key": apiKey.trim(),
				"X-Goog-FieldMask": FIELD_MASK,
			},
			body: JSON.stringify(requestBody),
		});

		const payload = await response.json().catch(() => ({}));

		if (!response.ok) {
			console.error("[hospitals] Google Places API error:", {
				endpoint,
				category,
				radiusKm,
				httpStatus: response.status,
				apiStatus: payload?.error?.status,
				apiMessage: payload?.error?.message,
			});
			const classified = classifyGoogleApiError(response.status, payload);
			return res.status(classified.httpStatus).json({
				code: classified.code,
				error: classified.error,
			});
		}

		const rawPlaces = Array.isArray(payload.places) ? payload.places : [];
		const hospitals = rawPlaces
			.map((place) => normalizePlace(place, lat, lng, category))
			.filter((h) => h && h.name && h.distanceKm <= radiusKm)
			.sort((a, b) => a.distanceKm - b.distanceKm);

		console.log(
			`[hospitals] category="${category}" radius=${radiusKm}km raw=${rawPlaces.length} filtered=${hospitals.length}`
		);

		res.status(200).json({
			category,
			radiusKm,
			userLocation: { latitude: lat, longitude: lng },
			count: hospitals.length,
			hospitals,
		});
	} catch (error) {
		console.error("[hospitals] Network error calling Google Places API:", error.message);
		res.status(502).json({
			code: "PLACES_NETWORK_ERROR",
			error: "Network error while contacting Google Places API. Please check the server's internet connection and try again.",
		});
	}
};

module.exports = {
	getNearbyHospitals,
	calculateDistanceKm,
	CATEGORY_CONFIG,
	ALLOWED_RADII_KM,
};
