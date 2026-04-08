const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json()); // Parse JSON bodies

// Serve static files from uploads directory
app.use("/api/health/uploads", express.static(path.join(__dirname, "uploads/health-records")));

const appointmentRoutes = require("./routes/appointments");
const userRoutes = require("./routes/users");
const taskRoutes = require("./routes/tasks");
const messageRoutes = require("./routes/messages");
const healthRoutes = require("./routes/health");

app.use("/api/appointments", appointmentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/health", healthRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Server is running" });
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
  console.log("Health check: http://localhost:3000/api/health");
});
