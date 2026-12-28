// Deliberately in-memory: Raspberry Pi telemetry is a current-status display,
// not a clinical record. It is cleared when the API process restarts.
const latestByUser = new Map();

const saveLatest = (userId, telemetry) => {
	const record = { ...telemetry, user_id: String(userId) };
	latestByUser.set(String(userId), record);
	return record;
};

const getLatest = (userId) => latestByUser.get(String(userId)) || null;

module.exports = { saveLatest, getLatest };
