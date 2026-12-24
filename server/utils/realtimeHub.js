// Lightweight in-memory Server-Sent Events (SSE) hub keyed by user_id
const clientsByUser = new Map();

const addClient = (userId, res) => {
	const key = String(userId);
	if (!clientsByUser.has(key)) {
		clientsByUser.set(key, new Set());
	}
	clientsByUser.get(key).add(res);
};

const removeClient = (userId, res) => {
	const key = String(userId);
	const set = clientsByUser.get(key);
	if (!set) return;
	set.delete(res);
	if (set.size === 0) {
		clientsByUser.delete(key);
	}
};

const emitToUser = (userId, eventName, payload) => {
	const key = String(userId);
	const set = clientsByUser.get(key);
	if (!set || set.size === 0) return;

	const data = JSON.stringify({
		event: eventName,
		timestamp: new Date().toISOString(),
		...payload,
	});

	for (const res of set) {
		try {
			res.write(`event: ${eventName}\ndata: ${data}\n\n`);
		} catch (err) {
			set.delete(res);
		}
	}
};

module.exports = {
	addClient,
	removeClient,
	emitToUser,
};
