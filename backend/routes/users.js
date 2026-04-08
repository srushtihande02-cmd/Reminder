const express = require("express");
const router = express.Router();
const controller = require("../controllers/usersController");

router.post("/signup", controller.signup);
router.post("/login", controller.login);
router.get("/", controller.getAllUsers);
router.post("/attendance/mark", controller.markAttendance);
router.get("/attendance/today/:caretaker_id", controller.getTodayAttendance);
router.get("/caretaker-activities", controller.getCaretakerActivitiesWithAttendance);

// Medicine logging routes
router.post("/medicine/save", controller.saveMedicineStatus);
router.get("/medicine/history/:patient_id", controller.getMedicineHistory);
router.get("/medicine/history-month/:patient_id/:year/:month", controller.getMedicineHistoryByMonth);
router.get("/medicine/summary/:patient_id/:year/:month", controller.getMedicineSummaryByMonth);

module.exports = router;