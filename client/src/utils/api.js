const configuredUrl = process.env.REACT_APP_API_URL || "http://localhost:4000";

export const API_URL = configuredUrl.replace(/\/$/, "");
