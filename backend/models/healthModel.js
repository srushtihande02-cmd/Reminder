const db = require("../config/db");

// Create prescriptions table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    medicine_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100),
    duration VARCHAR(100),
    doctor_name VARCHAR(255),
    photo_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    KEY idx_patient_date (patient_id, created_at)
  )
`, (err) => {
  if (err) {
    console.error("Error creating prescriptions table:", err);
  } else {
    console.log("✅ Prescriptions table ready");
  }
});

// Create test_reports table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS test_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    test_date DATE NOT NULL,
    test_type VARCHAR(255) NOT NULL,
    result TEXT,
    notes TEXT,
    photo_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    KEY idx_patient_date (patient_id, test_date)
  )
`, (err) => {
  if (err) {
    console.error("Error creating test_reports table:", err);
  } else {
    console.log("✅ Test reports table ready");
  }
});

// Create activity_logs table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    activity_type VARCHAR(100),
    description TEXT,
    recorded_by_id INT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recorded_by_id) REFERENCES users(id) ON DELETE SET NULL,
    KEY idx_patient_date (patient_id, recorded_at)
  )
`, (err) => {
  if (err) {
    console.error("Error creating activity_logs table:", err);
  } else {
    console.log("✅ Activity logs table ready");
  }
});

// Create caretaker_attendance table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS caretaker_attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    caretaker_id INT NOT NULL,
    attendance_date DATE NOT NULL,
    is_present ENUM('yes', 'no') DEFAULT 'no',
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (caretaker_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_attendance (caretaker_id, attendance_date)
  )
`, (err) => {
  if (err) {
    console.error("Error creating caretaker_attendance table:", err);
  } else {
    console.log("✅ Caretaker attendance table ready");
  }
});

// Medicine logs table
db.query(`
  CREATE TABLE IF NOT EXISTS medicine_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    medicine_name VARCHAR(255) NOT NULL,
    log_date DATE NOT NULL,
    status ENUM('taken', 'missed', 'pending') DEFAULT 'pending',
    given_by_id INT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (given_by_id) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_medicine_log (patient_id, medicine_name, log_date),
    KEY idx_date (log_date),
    KEY idx_patient_date (patient_id, log_date)
  )
`, (err) => {
  if (err) {
    console.error("Error creating medicine_logs table:", err);
  } else {
    console.log("✅ Medicine logs table ready");
  }
});

// Add prescription
exports.addPrescription = (prescription, callback) => {
  const { patient_id, medicine_name, dosage, duration, doctor_name, photo_path } = prescription;
  
  const query = `
    INSERT INTO prescriptions 
    (patient_id, medicine_name, dosage, duration, doctor_name, photo_path)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  db.query(query, [patient_id, medicine_name, dosage, duration, doctor_name, photo_path], callback);
};

// Get prescriptions for a patient
exports.getPrescriptionsByPatient = (patient_id, callback) => {
  const query = `
    SELECT * FROM prescriptions 
    WHERE patient_id = ? 
    ORDER BY created_at DESC
  `;
  
  db.query(query, [patient_id], callback);
};

// Get all prescriptions (for admin/dashboard view)
exports.getAllPrescriptions = (callback) => {
  const query = `
    SELECT p.*, u.name as patient_name 
    FROM prescriptions p
    JOIN users u ON p.patient_id = u.id
    ORDER BY p.created_at DESC
  `;
  
  db.query(query, callback);
};

// Add test report
exports.addTestReport = (report, callback) => {
  const { patient_id, test_date, test_type, result, notes, photo_path } = report;
  
  const query = `
    INSERT INTO test_reports 
    (patient_id, test_date, test_type, result, notes, photo_path)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  db.query(query, [patient_id, test_date, test_type, result, notes, photo_path], callback);
};

// Get test reports for a patient
exports.getTestReportsByPatient = (patient_id, callback) => {
  const query = `
    SELECT * FROM test_reports 
    WHERE patient_id = ? 
    ORDER BY test_date DESC
  `;
  
  db.query(query, [patient_id], callback);
};

// Get all test reports (for admin/dashboard view)
exports.getAllTestReports = (callback) => {
  const query = `
    SELECT tr.*, u.name as patient_name 
    FROM test_reports tr
    JOIN users u ON tr.patient_id = u.id
    ORDER BY tr.test_date DESC
  `;
  
  db.query(query, callback);
};
