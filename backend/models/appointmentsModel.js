const db = require("../config/db");

// Create appointments table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    doctor_name VARCHAR(255) NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(50),
    reason TEXT,
    patient_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE SET NULL
  )
`, (err) => {
  if (err) {
    console.error("Error creating appointments table:", err);
  } else {
    console.log("✅ Appointments table ready");
  }
});

exports.createAppointment = (appointmentData, callback) => {
  const { doctor_name, appointment_date, appointment_time, reason, patient_id } = appointmentData;
  const query = `
    INSERT INTO appointments (doctor_name, appointment_date, appointment_time, reason, patient_id)
    VALUES (?, ?, ?, ?, ?)
  `;
  db.query(query, [doctor_name, appointment_date, appointment_time, reason, patient_id || null], callback);
};

exports.getAppointments = (callback) => {
  db.query("SELECT * FROM appointments", callback);
};

// Get upcoming appointments (from today onwards)
exports.getUpcomingAppointments = (callback) => {
  const today = new Date().toISOString().split('T')[0];
  const query = `
    SELECT * FROM appointments 
    WHERE appointment_date >= ? 
    ORDER BY appointment_date ASC, appointment_time ASC
  `;
  db.query(query, [today], callback);
};

// Get upcoming appointments for a specific user
exports.getUserUpcomingAppointments = (userId, callback) => {
  const today = new Date().toISOString().split('T')[0];
  const query = `
    SELECT * FROM appointments 
    WHERE patient_id = ? AND appointment_date >= ? 
    ORDER BY appointment_date ASC, appointment_time ASC
  `;
  db.query(query, [userId, today], callback);
};
