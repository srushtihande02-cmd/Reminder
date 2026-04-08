const model = require("../models/appointmentsModel");

exports.createAppointment = (req, res) => {
  const { doctor_name, appointment_date, appointment_time, reason, patient_id } = req.body;

  if (!doctor_name || !appointment_date) {
    return res.status(400).json({ error: "doctor_name and appointment_date are required" });
  }

  model.createAppointment({ doctor_name, appointment_date, appointment_time: appointment_time || "Not specified", reason, patient_id }, (err, result) => {
    if (err) {
      console.error("Error creating appointment:", err.message);
      return res.status(500).json({ error: "Failed to create appointment: " + err.message });
    }

    res.status(201).json({
      message: "Appointment created successfully",
      appointmentId: result.insertId
    });
  });
};

exports.getAll = (req, res) => {
  model.getAppointments((err, data) => {
    if (err) {
      res.status(500).json({ error: "Database error" });
    } else {
      res.json(data);
    }
  });
};

// Get upcoming appointments (future dates only)
exports.getUpcoming = (req, res) => {
  model.getUpcomingAppointments((err, data) => {
    if (err) {
      res.status(500).json({ error: "Database error" });
    } else {
      res.json(data);
    }
  });
};

// Get upcoming appointments for a specific user
exports.getUserUpcoming = (req, res) => {
  const userId = req.params.userId;
  model.getUserUpcomingAppointments(userId, (err, data) => {
    if (err) {
      res.status(500).json({ error: "Database error" });
    } else {
      res.json(data);
    }
  });
};
