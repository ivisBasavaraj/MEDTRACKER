//require dotenv to read .env variables into Node
require("dotenv").config();

//require express to create and configure our HTTP server
const express = require("express");
const path = require("path");
const app = express();
const cors = require("cors");
app.use(cors());
//require mongoose to connect to our MongoDB database
const mongoose = require("mongoose");

const medicineRoutes = require("./routes/medicineRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const labCountRoutes = require("./routes/labCountRoutes.js");
const userRoutes = require("./routes/userRoutes");
const reportsStoreRoutes = require("./routes/reportsStoreRoutes");
const streakRoutes = require("./routes/streakRoutes");
const logRoutes = require("./routes/logRoutes");
const vitalsRoutes = require("./routes/vitalsRoutes");
const hospitalRoutes = require("./routes/hospitalRoutes");
const iotRoutes = require("./routes/iotRoutes");

// middleware
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use((req, res, next) => {
	console.log(req.path, req.method);
	next();
});

// routes
app.use("/api/medicines", medicineRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/labCounts", labCountRoutes);
app.use("/api/user", userRoutes);
app.use("/api/reportsStore", reportsStoreRoutes);
app.use("/api/streaks", streakRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/vitals", vitalsRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/iot", iotRoutes);

// connect to db
mongoose
	.connect(process.env.MONGO_URI)
	.then(() => {
		console.log("connected to database");
		// listen to port
		app.listen(process.env.PORT, () => {
			console.log("listening for requests on port", process.env.PORT);
		});
	})
	.catch((err) => {
		console.log(err);
	});
