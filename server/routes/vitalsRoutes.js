const express = require("express");
const {
	getBloodPressure,
	createBloodPressure,
	deleteBloodPressure,
	getFalls,
	createFall,
	deleteFall,
	getPiTelemetry,
} = require("../controllers/vitalsController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.use(requireAuth);

// Blood pressure endpoints
router.get("/bp", getBloodPressure);
router.post("/bp", createBloodPressure);
router.delete("/bp/:id", deleteBloodPressure);

// Physical fall event endpoints
router.get("/falls", getFalls);
router.post("/falls", createFall);
router.delete("/falls/:id", deleteFall);
router.get("/device", getPiTelemetry);

module.exports = router;
