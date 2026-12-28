const express = require("express");
const requireIotAuth = require("../middleware/requireIotAuth");
const {
	healthCheck,
	ingestBloodPressure,
	ingestFallEvent,
	ingestBloodSugar,
	ingestTelemetry,
	ingestPiTelemetry,
	streamVitals,
} = require("../controllers/iotController");

const router = express.Router();

// Browser live-update stream (authenticated via JWT query param ?token=...)
router.get("/stream", streamVitals);

// Device endpoints (authenticated via x-api-key header matching IOT_API_KEY)
router.get("/health", requireIotAuth, healthCheck);
router.post("/bp", requireIotAuth, ingestBloodPressure);
router.post("/falls", requireIotAuth, ingestFallEvent);
router.post("/blood-sugar", requireIotAuth, ingestBloodSugar);
router.post("/telemetry", requireIotAuth, ingestTelemetry);
router.post("/pi-telemetry", requireIotAuth, ingestPiTelemetry);

module.exports = router;
