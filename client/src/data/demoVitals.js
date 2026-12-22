const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();

const ALL_DEMO_BP = [
	{
		_id: "demo-bp-1",
		systolic: 128,
		diastolic: 82,
		pulse: 76,
		status: "High (Stage 1)",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: minutesAgo(18),
	},
	{
		_id: "demo-bp-2",
		systolic: 118,
		diastolic: 76,
		pulse: 72,
		status: "Normal",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: hoursAgo(6),
	},
	{
		_id: "demo-bp-3",
		systolic: 124,
		diastolic: 79,
		pulse: 74,
		status: "Elevated",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: daysAgo(1),
	},
	{
		_id: "demo-bp-4",
		systolic: 116,
		diastolic: 74,
		pulse: 70,
		status: "Normal",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: daysAgo(2),
	},
	{
		_id: "demo-bp-5",
		systolic: 136,
		diastolic: 86,
		pulse: 81,
		status: "High (Stage 1)",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: daysAgo(4),
	},
];

const ALL_DEMO_FALLS = [
	{
		_id: "demo-fall-1",
		severity: "high",
		note: "Impact detected near bedroom doorway",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: hoursAgo(5),
	},
	{
		_id: "demo-fall-2",
		severity: "medium",
		note: "Sudden drop detected in hallway",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: daysAgo(3),
	},
	{
		_id: "demo-fall-3",
		severity: "low",
		note: "Minor slip near bathroom",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: daysAgo(11),
	},
	{
		_id: "demo-fall-4",
		severity: "medium",
		note: "Impact detected on staircase landing",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: daysAgo(24),
	},
];

const ALL_DEMO_BLOOD_SUGAR = [
	{
		_id: "demo-bs-1",
		testName: "Blood Sugar",
		count: 112,
		dateTaken: daysAgo(4),
	},
	{
		_id: "demo-bs-2",
		testName: "Blood Sugar",
		count: 126,
		dateTaken: daysAgo(3),
	},
	{
		_id: "demo-bs-3",
		testName: "Blood Sugar",
		count: 118,
		dateTaken: daysAgo(2),
	},
	{
		_id: "demo-bs-4",
		testName: "Blood Sugar",
		count: 142,
		dateTaken: daysAgo(1),
	},
	{
		_id: "demo-bs-5",
		testName: "Blood Sugar",
		count: 109,
		dateTaken: hoursAgo(2),
	},
];

export const MAX_DEMO_STEPS = Math.max(
	ALL_DEMO_BP.length,
	ALL_DEMO_FALLS.length,
	ALL_DEMO_BLOOD_SUGAR.length
);

export const getDemoBloodSugarData = (count) => {
	return {
		success: true,
		data: ALL_DEMO_BLOOD_SUGAR.slice(0, Math.min(count, ALL_DEMO_BLOOD_SUGAR.length)),
	};
};

export const getDemoBpData = (count) => {
	const history = ALL_DEMO_BP.slice(0, Math.min(count, ALL_DEMO_BP.length));
	return {
		latest: history[0] || null,
		history,
	};
};

export const getDemoFallsData = (count) => {
	const events = ALL_DEMO_FALLS.slice(0, Math.min(count, ALL_DEMO_FALLS.length));
	const now = Date.now();
	const sevenDays = 7 * 24 * 60 * 60 * 1000;
	const thirtyDays = 30 * 24 * 60 * 60 * 1000;

	return {
		totalCount: events.length,
		last7DaysCount: events.filter((e) => now - new Date(e.detectedAt).getTime() <= sevenDays).length,
		last30DaysCount: events.filter((e) => now - new Date(e.detectedAt).getTime() <= thirtyDays).length,
		lastFall: events[0] || null,
		events,
	};
};
