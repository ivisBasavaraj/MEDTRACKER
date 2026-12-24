const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const fallEventSchema = new Schema(
	{
		user_id: {
			type: String,
			required: true,
			index: true,
		},
		source: {
			type: String,
			enum: ["manual", "iot"],
			default: "manual",
		},
		deviceId: {
			type: String,
			default: null,
		},
		severity: {
			type: String,
			enum: ["normal", "low", "medium", "high", "hard"],
			default: "medium",
		},
		note: {
			type: String,
			default: "",
			trim: true,
		},
		detectedAt: {
			type: Date,
			default: Date.now,
			index: true,
		},
	},
	{ timestamps: true }
);

module.exports = mongoose.model("FallEvent", fallEventSchema);
