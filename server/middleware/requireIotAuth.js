const crypto = require("crypto");

const safeEqual = (a, b) => {
	const bufA = Buffer.from(String(a), "utf8");
	const bufB = Buffer.from(String(b), "utf8");
	if (bufA.length !== bufB.length) return false;
	return crypto.timingSafeEqual(bufA, bufB);
};

// Protects IoT device ingestion endpoints using the x-api-key header
const requireIotAuth = (req, res, next) => {
	const configuredKey = process.env.IOT_API_KEY;
	if (!configuredKey || !configuredKey.trim()) {
		console.error("[iot] IOT_API_KEY is not configured in server/.env");
		return res.status(503).json({
			code: "IOT_API_KEY_MISSING",
			error: "IOT_API_KEY is not configured on the server.",
		});
	}

	const providedKey =
		req.headers["x-api-key"] || req.headers["x-device-key"] || "";

	if (!providedKey || !safeEqual(providedKey.trim(), configuredKey.trim())) {
		return res.status(401).json({
			code: "INVALID_IOT_API_KEY",
			error: "Invalid or missing x-api-key header.",
		});
	}

	next();
};

module.exports = requireIotAuth;
