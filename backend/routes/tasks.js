const express = require("express");
const router = express.Router();
const controller = require("../controllers/tasksController");

router.post("/", controller.createTask);
router.get("/", controller.getAllTasks);
router.get("/today", controller.getTodayTasks);
router.get("/date/:date", controller.getTasksByDate);
router.put("/:taskId/status", controller.updateTaskStatus);
router.delete("/:taskId", controller.deleteTask);
router.post("/medicine-log", controller.logMedicine);
router.get("/medicine-logs/today", controller.getTodayMedicineLogs);
router.get("/medicine-logs/all", controller.getAllMedicineLogs);
router.get("/medicine-logs/month/:year/:month", controller.getMedicineLogsForMonth);

module.exports = router;
