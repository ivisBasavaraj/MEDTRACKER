const express = require("express");
const { getNearbyHospitals } = require("../controllers/hospitalController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.use(requireAuth);

// POST /api/hospitals/nearby — server-side proxy to Google Places API (New)
router.post("/nearby", getNearbyHospitals);

module.exports = router;
