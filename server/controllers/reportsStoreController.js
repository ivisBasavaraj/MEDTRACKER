const ReportStore = require("../models/reportsStoreModel");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const uploadsDir = path.join(__dirname, "..", "uploads");

const getListOfReports = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const reports = await ReportStore.find({ user_id }).sort({ createdAt: -1 });
		res.status(200).json(reports);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Server error" });
	}
};

const createReport = async (req, res) => {
	try {
		const file = req.file;
		if (!file) {
			return res.status(400).json({ error: "No file uploaded" });
		}

		const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${encodeURIComponent(file.filename)}`;
		const user_id = req.user._id.toString();

		const reportStore = await ReportStore.create({
			reportName: file.originalname,
			reportResourceURL: fileUrl,
			user_id,
		});

		res.status(201).json({ fileUrl, report: reportStore });
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Server error" });
	}
};

const deleteReport = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(404).json({ error: "No such report" });
		}

		const user_id = req.user._id.toString();
		const report = await ReportStore.findOneAndDelete({ _id: id, user_id });

		if (!report) {
			return res.status(404).json({ error: "No such report" });
		}

		// Best-effort cleanup of local uploaded file
		const marker = "/uploads/";
		const idx = report.reportResourceURL.indexOf(marker);
		if (idx !== -1) {
			const rawName = decodeURIComponent(report.reportResourceURL.slice(idx + marker.length));
			const safeName = path.basename(rawName);
			const filePath = path.join(uploadsDir, safeName);
			if (fs.existsSync(filePath)) {
				fs.unlinkSync(filePath);
			}
		}

		res.status(200).json(report);
	} catch (error) {
		console.error(error);
		res.status(500).json({ error: "Server error" });
	}
};

module.exports = {
	getListOfReports,
	createReport,
	deleteReport,
};
