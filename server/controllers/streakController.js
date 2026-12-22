const Streak = require("../models/streakModel");

const getDateString = (date = new Date()) => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
};

const getYesterdayString = () => {
	const d = new Date();
	d.setDate(d.getDate() - 1);
	return getDateString(d);
};

// GET current streak for user
const getStreak = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		let streak = await Streak.findOne({ user_id });

		if (!streak) {
			return res.status(200).json({ currentStreak: 0, lastUpdatedDate: null });
		}

		res.status(200).json({
			currentStreak: streak.currentStreak,
			lastUpdatedDate: streak.lastUpdatedDate,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

// POST increment streak once per day
const incrementStreak = async (req, res) => {
	try {
		const user_id = req.user._id.toString();
		const today = getDateString();
		const yesterday = getYesterdayString();

		let streak = await Streak.findOne({ user_id });

		if (!streak) {
			streak = await Streak.create({
				user_id,
				currentStreak: 1,
				lastUpdatedDate: today,
			});
			return res.status(200).json({
				currentStreak: streak.currentStreak,
				lastUpdatedDate: streak.lastUpdatedDate,
			});
		}

		if (streak.lastUpdatedDate === today) {
			return res.status(400).json({ error: "Streak already updated today" });
		}

		if (streak.lastUpdatedDate === yesterday) {
			streak.currentStreak += 1;
		} else {
			streak.currentStreak = 1;
		}
		streak.lastUpdatedDate = today;
		await streak.save();

		res.status(200).json({
			currentStreak: streak.currentStreak,
			lastUpdatedDate: streak.lastUpdatedDate,
		});
	} catch (error) {
		res.status(500).json({ error: error.message });
	}
};

module.exports = {
	getStreak,
	incrementStreak,
};
