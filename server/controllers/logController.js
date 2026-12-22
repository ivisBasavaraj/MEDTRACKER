const Log = require("../models/logModel");

// GET all logs for authenticated user
const getAllLogs = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const logs = await Log.find({ user_id }).sort({ createdAt: -1 });
		res.status(200).json(logs);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

// POST create a new log entry
const createLog = async (req, res) => {
	try {
		const { content } = req.body;
		if (!content || typeof content !== "string" || !content.trim()) {
			return res.status(400).json({ error: "Log content is required" });
		}

		const user_id = req.user._id.toString();
		const log = await Log.create({ content: content.trim(), user_id });
		res.status(201).json(log);
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

module.exports = {
	getAllLogs,
	createLog,
};
