const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bloodPressureSchema = new Schema(
	{
		user_id: {
			type: String,
			required: true,
			index: true,
		},
		systolic: {
			type: Number,
			required: true,
			min: 30,
			max: 300,
		},
		diastolic: {
			type: Number,
			required: true,
			min: 20,
			max: 200,
		},
		pulse: {
			type: Number,
			min: 20,
			max: 250,
			default: null,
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
		recordedAt: {
			type: Date,
			default: Date.now,
			index: true,
		},
	},
	{ timestamps: true }
);

module.exports = mongoose.model("BloodPressure", bloodPressureSchema);
