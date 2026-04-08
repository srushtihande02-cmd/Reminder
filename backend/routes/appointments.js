const express = require("express");
const router = express.Router();
const controller = require("../controllers/appointmentsController");

router.post("/", controller.createAppointment);
router.get("/", controller.getAll);
router.get("/upcoming", controller.getUpcoming);
router.get("/user/:userId/upcoming", controller.getUserUpcoming);

module.exports = router;
