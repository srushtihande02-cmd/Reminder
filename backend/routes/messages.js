const express = require("express");
const router = express.Router();
const controller = require("../controllers/messagesController");

router.post("/", controller.sendMessage);
router.get("/", controller.getMessages);
router.get("/unread", controller.getUnreadMessages);
router.put("/:messageId/read", controller.markAsRead);
router.get("/activities", controller.getActivities);
router.get("/activities-with-attendance", controller.getActivitiesWithAttendance);
router.get("/activities-for-family/:familyId", controller.getActivitiesForFamily);
router.post("/family-caretakers", controller.assignCaretakerToFamily);
router.post("/family-caretakers-by-email", controller.assignCaretakerByEmail);
router.get("/family-caretakers/:familyId", controller.getCaretakersForFamilyController);
router.post("/activities", controller.logActivity);

// Caretaker Status Routes
router.post("/caretaker-status", controller.updateCaretakerStatus);
router.get("/caretaker-status/:caretaker_id", controller.getTodayCaretakerStatus);
router.post("/caretaker-status-batch", controller.getCaretakerStatusWithAttendance);
router.post("/attendance", controller.markAttendance);

module.exports = router;
