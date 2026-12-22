const express = require("express");
const {
	getStreak,
	incrementStreak,
} = require("../controllers/streakController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

router.use(requireAuth);

// GET user's current streak
router.get("/", getStreak);

// POST increment user's streak
router.post("/increment", incrementStreak);

module.exports = router;
