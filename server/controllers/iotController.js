const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const BloodPressure = require("../models/bloodPressureModel");
const FallEvent = require("../models/fallEventModel");
const LabCount = require("../models/labCountModel");
const { addClient, removeClient, emitToUser } = require("../utils/realtimeHub");
const { saveLatest } = require("../utils/piTelemetryStore");

const classifyBP = (systolic, diastolic) => {
	if (systolic < 90 || diastolic < 60) return "Low";
	if (systolic < 120 && diastolic < 80) return "Normal";
	if (systolic < 130 && diastolic < 80) return "Elevated";
	if (systolic < 140 || diastolic < 90) return "High (Stage 1)";
	return "High (Stage 2)";
};

const resolvePatient = async ({ userId, email }) => {
	if (userId) {
		if (!mongoose.Types.ObjectId.isValid(userId)) {
			return { error: "Invalid userId format.", status: 400 };
		}
		const user = await User.findById(userId).select("_id email name");
		if (!user) return { error: "No patient found for the given userId.", status: 404 };
		return { user };
	}

	if (email && typeof email === "string") {
		const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
			"_id email name"
		);
		if (!user) return { error: "No patient found for the given email.", status: 404 };
		return { user };
	}

	return {
		error: "Patient identifier is required: provide either 'email' or 'userId'.",
		status: 400,
	};
};

const saveBpReading = async (userId, payload, defaultDeviceId = null) => {
	const sys = Number(payload.systolic);
	const dia = Number(payload.diastolic);
	const hasPulse =
		payload.pulse !== undefined && payload.pulse !== null && payload.pulse !== "";
	const pul = hasPulse ? Number(payload.pulse) : null;

	if (!Number.isFinite(sys) || sys < 30 || sys > 300) {
		return { error: "systolic must be a number between 30 and 300 mmHg." };
	}
	if (!Number.isFinite(dia) || dia < 20 || dia > 200) {
		return { error: "diastolic must be a number between 20 and 200 mmHg." };
	}
	if (hasPulse && (!Number.isFinite(pul) || pul < 20 || pul > 250)) {
		return { error: "pulse must be a number between 20 and 250 bpm." };
	}

	const recordedAt = payload.recordedAt ? new Date(payload.recordedAt) : new Date();
	if (Number.isNaN(recordedAt.getTime())) {
		return { error: "recordedAt must be a valid ISO-8601 date string." };
	}

	const doc = await BloodPressure.create({
		user_id: userId,
		systolic: sys,
		diastolic: dia,
		pulse: pul,
		source: "iot",
		deviceId: payload.deviceId || defaultDeviceId || "iot-bp-device",
		recordedAt,
	});

	return {
		record: {
			...doc.toObject(),
			status: classifyBP(doc.systolic, doc.diastolic),
		},
	};
};

const saveFallEvent = async (userId, payload, defaultDeviceId = null) => {
	const allowedSeverities = ["normal", "low", "medium", "high", "hard"];
	const rawSev =
		typeof payload.severity === "string" ? payload.severity.trim().toLowerCase() : "medium";
	const severity = allowedSeverities.includes(rawSev) ? rawSev : "medium";

	const detectedAt = payload.detectedAt ? new Date(payload.detectedAt) : new Date();
	if (Number.isNaN(detectedAt.getTime())) {
		return { error: "detectedAt must be a valid ISO-8601 date string." };
	}

	const doc = await FallEvent.create({
		user_id: userId,
		source: "iot",
		deviceId: payload.deviceId || defaultDeviceId || "iot-fall-device",
		severity,
		note: typeof payload.note === "string" ? payload.note.trim() : "",
		detectedAt,
	});

	return { record: doc.toObject() };
};

const saveBloodSugarReading = async (userId, payload) => {
	const rawValue = payload.value ?? payload.count;
	const value = Number(rawValue);
	if (!Number.isFinite(value) || value < 20 || value > 1000) {
		return { error: "Blood sugar value must be a number between 20 and 1000 mg/dL." };
	}

	const dateTaken = payload.dateTaken ? new Date(payload.dateTaken) : new Date();
	if (Number.isNaN(dateTaken.getTime())) {
		return { error: "dateTaken must be a valid ISO-8601 date string." };
	}

	const doc = await LabCount.create({
		testName: "Blood Sugar",
		count: value,
		dateTaken,
		user_id: userId,
	});

	return { record: doc.toObject() };
};

// GET /api/iot/health
const healthCheck = (req, res) => {
	res.status(200).json({
		status: "ok",
		service: "cresta-health-iot-api",
		timestamp: new Date().toISOString(),
	});
};

// POST /api/iot/bp
const ingestBloodPressure = async (req, res) => {
	try {
		const resolved = await resolvePatient(req.body || {});
		if (resolved.error) {
			return res.status(resolved.status).json({ error: resolved.error });
		}
		const userId = resolved.user._id.toString();

		const saved = await saveBpReading(userId, req.body || {});
		if (saved.error) {
			return res.status(400).json({ error: saved.error });
		}

		emitToUser(userId, "vitals_update", { type: "bp", data: saved.record });
		res.status(201).json({
			status: "ok",
			patient: { id: userId, email: resolved.user.email },
			bp: saved.record,
		});
	} catch (error) {
		console.error("[iot] BP ingest failed:", error.message);
		res.status(500).json({ error: "Failed to save blood pressure reading." });
	}
};

// POST /api/iot/falls
const ingestFallEvent = async (req, res) => {
	try {
		const resolved = await resolvePatient(req.body || {});
		if (resolved.error) {
			return res.status(resolved.status).json({ error: resolved.error });
		}
		const userId = resolved.user._id.toString();

		const saved = await saveFallEvent(userId, req.body || {});
		if (saved.error) {
			return res.status(400).json({ error: saved.error });
		}

		emitToUser(userId, "vitals_update", { type: "fall", data: saved.record });
		res.status(201).json({
			status: "ok",
			patient: { id: userId, email: resolved.user.email },
			fall: saved.record,
		});
	} catch (error) {
		console.error("[iot] Fall ingest failed:", error.message);
		res.status(500).json({ error: "Failed to save fall event." });
	}
};

// POST /api/iot/blood-sugar
const ingestBloodSugar = async (req, res) => {
	try {
		const resolved = await resolvePatient(req.body || {});
		if (resolved.error) {
			return res.status(resolved.status).json({ error: resolved.error });
		}
		const userId = resolved.user._id.toString();

		const saved = await saveBloodSugarReading(userId, req.body || {});
		if (saved.error) {
			return res.status(400).json({ error: saved.error });
		}

		emitToUser(userId, "vitals_update", { type: "blood_sugar", data: saved.record });
		res.status(201).json({
			status: "ok",
			patient: { id: userId, email: resolved.user.email },
			bloodSugar: saved.record,
		});
	} catch (error) {
		console.error("[iot] Blood sugar ingest failed:", error.message);
		res.status(500).json({ error: "Failed to save blood sugar reading." });
	}
};

// POST /api/iot/telemetry — combined endpoint for multi-sensor IoT devices
const ingestTelemetry = async (req, res) => {
	try {
		const body = req.body || {};
		const resolved = await resolvePatient(body);
		if (resolved.error) {
			return res.status(resolved.status).json({ error: resolved.error });
		}
		const userId = resolved.user._id.toString();
		const deviceId = body.deviceId || "iot-gateway-01";
		const recordedAt = body.recordedAt || undefined;

		const saved = {};
		const updatedTypes = [];

		if (body.bp) {
			const bpRes = await saveBpReading(
				userId,
				{ ...body.bp, deviceId: body.bp.deviceId || deviceId, recordedAt: body.bp.recordedAt || recordedAt },
				deviceId
			);
			if (bpRes.error) return res.status(400).json({ error: bpRes.error });
			saved.bp = bpRes.record;
			updatedTypes.push("bp");
		}

		if (body.fall && body.fall.detected !== false) {
			const fallRes = await saveFallEvent(
				userId,
				{ ...body.fall, deviceId: body.fall.deviceId || deviceId, detectedAt: body.fall.detectedAt || recordedAt },
				deviceId
			);
			if (fallRes.error) return res.status(400).json({ error: fallRes.error });
			saved.fall = fallRes.record;
			updatedTypes.push("fall");
		}

		if (body.bloodSugar !== undefined && body.bloodSugar !== null) {
			const bsPayload =
				typeof body.bloodSugar === "object"
					? body.bloodSugar
					: { value: body.bloodSugar, dateTaken: recordedAt };
			const bsRes = await saveBloodSugarReading(userId, bsPayload);
			if (bsRes.error) return res.status(400).json({ error: bsRes.error });
			saved.bloodSugar = bsRes.record;
			updatedTypes.push("blood_sugar");
		}

		if (updatedTypes.length === 0) {
			return res.status(400).json({
				error: "Provide at least one sensor payload: 'bp', 'fall', or 'bloodSugar'.",
			});
		}

		emitToUser(userId, "vitals_update", { type: "telemetry", updatedTypes, data: saved });
		res.status(201).json({
			status: "ok",
			patient: { id: userId, email: resolved.user.email },
			updatedTypes,
			saved,
		});
	} catch (error) {
		console.error("[iot] Telemetry ingest failed:", error.message);
		res.status(500).json({ error: "Failed to save telemetry payload." });
	}
};

const optionalNumber = (value, { min, max, field }) => {
	if (value === undefined || value === null || value === "" || value === "--") return null;
	const number = Number(value);
	if (!Number.isFinite(number) || number < min || number > max) {
		return { error: `${field} must be a number between ${min} and ${max}.` };
	}
	return number;
};

// POST /api/iot/pi-telemetry — current display state from health_buzzer.py
const ingestPiTelemetry = async (req, res) => {
	try {
		const body = req.body || {};
		const resolved = await resolvePatient(body);
		if (resolved.error) return res.status(resolved.status).json({ error: resolved.error });
		const bpm = optionalNumber(body.bpm, { min: 20, max: 250, field: "bpm" });
		const spo2 = optionalNumber(body.spo2, { min: 0, max: 100, field: "spo2" });
		const acceleration = optionalNumber(body.acceleration, { min: 0, max: 20, field: "acceleration" });
		const red = optionalNumber(body.red, { min: 0, max: 262143, field: "red" });
		const ir = optionalNumber(body.ir, { min: 0, max: 262143, field: "ir" });
		for (const value of [bpm, spo2, acceleration, red, ir]) if (value?.error) return res.status(400).json(value);
		if (typeof body.motion !== "string" || typeof body.status !== "string") {
			return res.status(400).json({ error: "motion and status are required strings." });
		}
		const recordedAt = body.recordedAt ? new Date(body.recordedAt) : new Date();
		if (Number.isNaN(recordedAt.getTime())) return res.status(400).json({ error: "recordedAt must be valid." });
		const telemetry = saveLatest(resolved.user._id, {
			deviceId: typeof body.deviceId === "string" ? body.deviceId.slice(0, 100) : "raspberry-pi",
			bpm, spo2, acceleration, red, ir,
			motion: body.motion.trim().slice(0, 80),
			status: body.status.trim().slice(0, 160),
			recordedAt: recordedAt.toISOString(),
		});
		emitToUser(resolved.user._id.toString(), "vitals_update", { type: "pi_telemetry", data: telemetry });
		res.status(201).json({ status: "ok", telemetry });
	} catch (error) {
		console.error("[iot] Pi telemetry ingest failed:", error.message);
		res.status(500).json({ error: "Failed to save Raspberry Pi telemetry." });
	}
};

// GET /api/iot/stream?token=<JWT> — live SSE updates for the patient dashboard
const streamVitals = async (req, res) => {
	const token = req.query?.token;
	if (!token) {
		return res.status(401).json({ error: "Auth token query parameter required." });
	}

	let decoded;
	try {
		decoded = jwt.verify(token, process.env.SECRET);
	} catch (err) {
		return res.status(401).json({ error: "Invalid or expired auth token." });
	}

	const user = await User.findById(decoded._id).select("_id");
	if (!user) {
		return res.status(401).json({ error: "User not found." });
	}

	const userId = user._id.toString();

	res.setHeader("Content-Type", "text/event-stream");
	res.setHeader("Cache-Control", "no-cache");
	res.setHeader("Connection", "keep-alive");
	res.flushHeaders?.();

	res.write(`event: connected\ndata: ${JSON.stringify({ status: "connected" })}\n\n`);
	addClient(userId, res);

	const heartbeat = setInterval(() => {
		try {
			res.write(": ping\n\n");
		} catch (err) {
			clearInterval(heartbeat);
			removeClient(userId, res);
		}
	}, 25000);

	req.on("close", () => {
		clearInterval(heartbeat);
		removeClient(userId, res);
	});
};

module.exports = {
	healthCheck,
	ingestBloodPressure,
	ingestFallEvent,
	ingestBloodSugar,
	ingestTelemetry,
	ingestPiTelemetry,
	streamVitals,
};
