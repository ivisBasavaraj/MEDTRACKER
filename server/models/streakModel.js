const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const streakSchema = new Schema(
	{
		user_id: {
			type: String,
			required: true,
			unique: true,
		},
		currentStreak: {
			type: Number,
			default: 0,
		},
		lastUpdatedDate: {
			type: String,
			default: null,
		},
	},
	{ timestamps: true }
);

module.exports = mongoose.model("Streak", streakSchema);
