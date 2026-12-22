const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const {
	getListOfReports,
	createReport,
	deleteReport,
} = require("../controllers/reportsStoreController");
const requireAuth = require("../middleware/requireAuth");

const router = express.Router();

// require auth for all report routes
router.use(requireAuth);

const uploadsDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		cb(null, uploadsDir);
	},
	filename: (req, file, cb) => {
		const safeBase = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
		cb(null, `${Date.now()}_${safeBase}`);
	},
});

const upload = multer({
	storage,
	limits: { fileSize: 2 * 1024 * 1024 },
});

// GET all reports for current user
router.get("/", getListOfReports);

// POST a new report
router.post("/", upload.single("file"), createReport);

// DELETE a report
router.delete("/:id", deleteReport);

module.exports = router;
