const mongoose = require("mongoose");
const BloodPressure = require("../models/bloodPressureModel");
const FallEvent = require("../models/fallEventModel");
const { getLatest } = require("../utils/piTelemetryStore");

const classifyBP = (systolic, diastolic) => {
	if (systolic < 90 || diastolic < 60) return "Low";
	if (systolic < 120 && diastolic < 80) return "Normal";
	if (systolic < 130 && diastolic < 80) return "Elevated";
	if (systolic < 140 || diastolic < 90) return "High (Stage 1)";
	return "High (Stage 2)";
};

// GET /api/vitals/bp — latest reading + recent history
const getBloodPressure = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const readings = await BloodPressure.find({ user_id })
			.sort({ recordedAt: -1 })
			.limit(10);

		const latest = readings[0]
			? {
					...readings[0].toObject(),
					status: classifyBP(readings[0].systolic, readings[0].diastolic),
			  }
			: null;

		const history = readings.map((r) => ({
			...r.toObject(),
			status: classifyBP(r.systolic, r.diastolic),
		}));

		res.status(200).json({ latest, history });
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

// POST /api/vitals/bp — log a BP reading
const createBloodPressure = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const { systolic, diastolic, pulse, recordedAt } = req.body;

		const sys = Number(systolic);
		const dia = Number(diastolic);
		const hasPulse = pulse !== undefined && pulse !== null && pulse !== "";
		const pul = hasPulse ? Number(pulse) : null;

		if (!Number.isFinite(sys) || sys < 30 || sys > 300) {
			return res.status(400).json({ error: "Systolic BP must be between 30 and 300 mmHg" });
		}
		if (!Number.isFinite(dia) || dia < 20 || dia > 200) {
			return res.status(400).json({ error: "Diastolic BP must be between 20 and 200 mmHg" });
		}
		if (hasPulse && (!Number.isFinite(pul) || pul < 20 || pul > 250)) {
			return res.status(400).json({ error: "Pulse must be between 20 and 250 bpm" });
		}

		const reading = await BloodPressure.create({
			user_id,
			systolic: sys,
			diastolic: dia,
			pulse: pul,
			source: "manual",
			deviceId: null,
			recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
		});

		res.status(201).json({
			...reading.toObject(),
			status: classifyBP(reading.systolic, reading.diastolic),
		});
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
};

// DELETE /api/vitals/bp/:id
const deleteBloodPressure = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(404).json({ error: "No such blood pressure reading" });
		}
		const user_id = req.user._id.toString();
		const deleted = await BloodPressure.findOneAndDelete({ _id: id, user_id });
		if (!deleted) {
			return res.status(404).json({ error: "No such blood pressure reading" });
		}
		res.status(200).json(deleted);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

// GET /api/vitals/falls — summary counts + recent events
const getFalls = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const now = new Date();
		const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
		const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

		const [totalCount, last7DaysCount, last30DaysCount, events] = await Promise.all([
			FallEvent.countDocuments({ user_id }),
			FallEvent.countDocuments({ user_id, detectedAt: { $gte: sevenDaysAgo } }),
			FallEvent.countDocuments({ user_id, detectedAt: { $gte: thirtyDaysAgo } }),
			FallEvent.find({ user_id }).sort({ detectedAt: -1 }).limit(10),
		]);

		res.status(200).json({
			totalCount,
			last7DaysCount,
			last30DaysCount,
			lastFall: events[0] || null,
			events,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

// GET /api/vitals/device — most recent Raspberry Pi display state (in-memory)
const getPiTelemetry = (req, res) => {
	res.status(200).json({ latest: getLatest(req.user._id.toString()) });
};

// POST /api/vitals/falls — log a physical fall event
const createFall = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const { severity, note, detectedAt } = req.body || {};

		const validSeverities = ["low", "medium", "high"];
		const normalizedSeverity = validSeverities.includes(severity) ? severity : "medium";

		const fall = await FallEvent.create({
			user_id,
			source: "manual",
			deviceId: null,
			severity: normalizedSeverity,
			note: typeof note === "string" ? note.trim() : "",
			detectedAt: detectedAt ? new Date(detectedAt) : new Date(),
		});

		res.status(201).json(fall);
	} catch (error) {
		res.status(400).json({ error: error.message });
	}
};

// DELETE /api/vitals/falls/:id — remove a fall event (e.g., false positive)
const deleteFall = async (req, res) => {
	try {
		const { id } = req.params;
		if (!mongoose.Types.ObjectId.isValid(id)) {
			return res.status(404).json({ error: "No such fall event" });
		}
		const user_id = req.user._id.toString();
		const deleted = await FallEvent.findOneAndDelete({ _id: id, user_id });
		if (!deleted) {
			return res.status(404).json({ error: "No such fall event" });
		}
		res.status(200).json(deleted);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

module.exports = {
	getBloodPressure,
	createBloodPressure,
	deleteBloodPressure,
	getFalls,
	createFall,
	deleteFall,
	getPiTelemetry,
};
