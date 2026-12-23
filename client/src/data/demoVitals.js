const minutesAgo = (m) => new Date(Date.now() - m * 60 * 1000).toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();

// Ordered sequentially for clicks 1 -> 2 -> 3: Normal -> Medium -> Hard
const ALL_DEMO_BP = [
	{
		_id: "demo-bp-1",
		systolic: 118,
		diastolic: 76,
		pulse: 72,
		status: "Normal",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: hoursAgo(2),
	},
	{
		_id: "demo-bp-2",
		systolic: 132,
		diastolic: 84,
		pulse: 84,
		status: "Medium",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: minutesAgo(35),
	},
	{
		_id: "demo-bp-3",
		systolic: 156,
		diastolic: 98,
		pulse: 98,
		status: "High (Stage 2)",
		source: "iot",
		deviceId: "esp32-bp-01",
		recordedAt: minutesAgo(5),
	},
];

const ALL_DEMO_FALLS = [
	{
		_id: "demo-fall-1",
		severity: "normal",
		note: "Normal activity / minor stumble",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: hoursAgo(2),
	},
	{
		_id: "demo-fall-2",
		severity: "medium",
		note: "Medium impact detected in hallway",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: minutesAgo(35),
	},
	{
		_id: "demo-fall-3",
		severity: "hard",
		note: "Hard impact detected near doorway",
		source: "iot",
		deviceId: "wearable-fall-01",
		detectedAt: minutesAgo(5),
	},
];

const ALL_DEMO_BLOOD_SUGAR = [
	{
		_id: "demo-bs-1",
		testName: "Blood Sugar",
		count: 96,
		dateTaken: hoursAgo(2),
	},
	{
		_id: "demo-bs-2",
		testName: "Blood Sugar",
		count: 132,
		dateTaken: minutesAgo(35),
	},
	{
		_id: "demo-bs-3",
		testName: "Blood Sugar",
		count: 174,
		dateTaken: minutesAgo(5),
	},
];

export const MAX_DEMO_STEPS = 3;

export const getDemoBpData = (count) => {
	// Most recently revealed reading appears first as `latest`
	const history = ALL_DEMO_BP.slice(0, Math.min(count, ALL_DEMO_BP.length)).reverse();
	return {
		latest: history[0] || null,
		history,
	};
};

export const getDemoFallsData = (count) => {
	const events = ALL_DEMO_FALLS.slice(0, Math.min(count, ALL_DEMO_FALLS.length)).reverse();
	const now = Date.now();
	const sevenDays = 7 * 24 * 60 * 60 * 1000;
	const thirtyDays = 30 * 24 * 60 * 60 * 1000;

	return {
		totalCount: events.length,
		last7DaysCount: events.filter(
			(e) => now - new Date(e.detectedAt).getTime() <= sevenDays
		).length,
		last30DaysCount: events.filter(
			(e) => now - new Date(e.detectedAt).getTime() <= thirtyDays
		).length,
		lastFall: events[0] || null,
		events,
	};
};

export const getDemoBloodSugarData = (count) => ({
	success: true,
	data: ALL_DEMO_BLOOD_SUGAR.slice(0, Math.min(count, ALL_DEMO_BLOOD_SUGAR.length)),
});
