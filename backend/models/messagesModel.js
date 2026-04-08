const db = require("../config/db");

// Create messages table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    from_user_id INT NOT NULL,
    to_user_id INT NOT NULL,
    message TEXT NOT NULL,
    read_status ENUM('unread', 'read') DEFAULT 'unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE
  )
`, (err) => {
  if (err) {
    console.error("Error creating messages table:", err);
  } else {
    console.log("✅ Messages table ready");
  }
});

// Create activity_logs table to track caretaker actions
db.query(`
  CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    action_type VARCHAR(100) NOT NULL,
    action_description TEXT NOT NULL,
    related_task_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (related_task_id) REFERENCES tasks(id) ON DELETE SET NULL
  )
`, (err) => {
  if (err) {
    console.error("Error creating activity_logs table:", err);
  } else {
    console.log("✅ Activity logs table ready");
  }
});

// Create caretaker_attendance table to track daily attendance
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

// Create caretaker_daily_status table to track health status and task completion
db.query(`
  CREATE TABLE IF NOT EXISTS caretaker_daily_status (
    id INT AUTO_INCREMENT PRIMARY KEY,
    caretaker_id INT NOT NULL,
    status_date DATE NOT NULL,
    patient_health_status ENUM('good', 'fair', 'poor', 'unknown') DEFAULT 'unknown',
    tasks_completed INT DEFAULT 0,
    tasks_pending INT DEFAULT 0,
    notes TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (caretaker_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_daily_status (caretaker_id, status_date)
  )
`, (err) => {
  if (err) {
    console.error("Error creating caretaker_daily_status table:", err);
  } else {
    console.log("✅ Caretaker daily status table ready");
  }
});

// Create medicine_logs table to track medicine given/not given on specific dates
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

exports.createMessage = (messageData, callback) => {
  const { from_user_id, to_user_id, message } = messageData;
  const query = `INSERT INTO messages (from_user_id, to_user_id, message) 
                 VALUES (?, ?, ?)`;
  db.query(query, [from_user_id, to_user_id, message], callback);
};

exports.getMessagesForUser = (userId, callback) => {
  const query = `SELECT m.*, 
                 u1.name as from_user_name, u1.user_type as from_user_type,
                 u2.name as to_user_name, u2.user_type as to_user_type
                 FROM messages m
                 JOIN users u1 ON m.from_user_id = u1.id
                 JOIN users u2 ON m.to_user_id = u2.id
                 WHERE m.to_user_id = ? OR m.from_user_id = ?
                 ORDER BY m.created_at DESC`;
  db.query(query, [userId, userId], callback);
};

exports.getUnreadMessages = (userId, callback) => {
  const query = `SELECT m.*, 
                 u1.name as from_user_name, u1.user_type as from_user_type
                 FROM messages m
                 JOIN users u1 ON m.from_user_id = u1.id
                 WHERE m.to_user_id = ? AND m.read_status = 'unread'
                 ORDER BY m.created_at DESC`;
  db.query(query, [userId], callback);
};

exports.markMessageAsRead = (messageId, callback) => {
  const query = "UPDATE messages SET read_status = 'read' WHERE id = ?";
  db.query(query, [messageId], callback);
};

exports.logActivity = (activityData, callback) => {
  const { user_id, action_type, action_description, related_task_id } = activityData;
  const query = `INSERT INTO activity_logs (user_id, action_type, action_description, related_task_id) 
                 VALUES (?, ?, ?, ?)`;
  db.query(query, [user_id, action_type, action_description, related_task_id], callback);
};

exports.getActivitiesForFamilyMembers = (callback) => {
  // Get activities from caretakers
  const query = `SELECT al.*, 
                 u.name as user_name, u.user_type,
                 t.title as task_title, t.type as task_type
                 FROM activity_logs al
                 JOIN users u ON al.user_id = u.id
                 LEFT JOIN tasks t ON al.related_task_id = t.id
                 WHERE u.user_type = 'Caretaker'
                 ORDER BY al.created_at DESC
                 LIMIT 50`;
  db.query(query, callback);
};

exports.getRecentActivities = (hours = 24, callback) => {
  const query = `SELECT al.*, 
                 u.name as user_name, u.user_type,
                 t.title as task_title, t.type as task_type
                 FROM activity_logs al
                 JOIN users u ON al.user_id = u.id
                 LEFT JOIN tasks t ON al.related_task_id = t.id
                 WHERE al.created_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)
                 AND u.user_type = 'Caretaker'
                 ORDER BY al.created_at DESC`;
  db.query(query, [hours], callback);
};
// Caretaker attendance functions
exports.markAttendance = (attendanceData, callback) => {
  const { caretaker_id, attendance_date, is_present } = attendanceData;
  
  const query = `INSERT INTO caretaker_attendance (caretaker_id, attendance_date, is_present) 
                 VALUES (?, ?, ?)
                 ON DUPLICATE KEY UPDATE is_present = ?, marked_at = CURRENT_TIMESTAMP`;
  
  db.query(query, [caretaker_id, attendance_date, is_present, is_present], (err, result) => {
    if (err) {
      console.error("Error marking attendance in DB:", err);
      return callback(err, null);
    }
    callback(null, result);
  });
};

exports.getCaretakerAttendance = (caretaker_id, date, callback) => {
  const query = "SELECT * FROM caretaker_attendance WHERE caretaker_id = ? AND attendance_date = ?";
  db.query(query, [caretaker_id, date], callback);
};

exports.getTodayAttendance = (caretaker_id, callback) => {
  const today = new Date().toISOString().split('T')[0];
  exports.getCaretakerAttendance(caretaker_id, today, callback);
};

exports.getCaretakerActivitiesWithAttendance = (callback) => {
  // Get recent activities and attendance status for all caretakers
  // Using DATE comparison to handle timezone issues properly
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
  
  const query = `SELECT 
                   u.id,
                   u.name as user_name,
                   u.user_type,
                   COALESCE(ca.is_present, 'no') as is_present,
                   ca.marked_at as attendance_marked_at,
                   COALESCE(cds.patient_health_status, 'unknown') as patient_health_status,
                   COALESCE(cds.tasks_completed, 0) as tasks_completed,
                   COALESCE(cds.tasks_pending, 0) as tasks_pending,
                   COALESCE(cds.notes, '') as notes,
                   al.action_type,
                   al.action_description,
                   al.created_at as activity_created_at,
                   t.title as task_title,
                   t.type as task_type
                 FROM users u
                 LEFT JOIN caretaker_attendance ca ON u.id = ca.caretaker_id AND ca.attendance_date = ?
                 LEFT JOIN caretaker_daily_status cds ON u.id = cds.caretaker_id AND cds.status_date = ?
                 LEFT JOIN activity_logs al ON u.id = al.user_id
                 LEFT JOIN tasks t ON al.related_task_id = t.id
                 WHERE u.user_type = 'Caretaker'
                 ORDER BY u.id DESC, al.created_at DESC`;
  
  db.query(query, [today, today], (err, results) => {
    if (err) {
      console.error("Database query error:", err);
      return callback(err, null);
    }
    callback(null, results);
  });
};

// Create family_caretaker mapping table (family_member -> caretaker)
db.query(`
  CREATE TABLE IF NOT EXISTS family_caretaker (
    id INT AUTO_INCREMENT PRIMARY KEY,
    family_member_id INT NOT NULL,
    caretaker_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (family_member_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (caretaker_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_mapping (family_member_id, caretaker_id)
  )
`, (err) => {
  if (err) {
    console.error("Error creating family_caretaker table:", err);
  } else {
    console.log("✅ family_caretaker table ready");
  }
});

exports.assignCaretakerToFamily = (family_member_id, caretaker_id, callback) => {
  const query = `INSERT INTO family_caretaker (family_member_id, caretaker_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE created_at = CURRENT_TIMESTAMP`;
  db.query(query, [family_member_id, caretaker_id], callback);
};

exports.getCaretakersForFamily = (family_member_id, callback) => {
  const query = `SELECT fc.caretaker_id, u.name as caretaker_name FROM family_caretaker fc JOIN users u ON fc.caretaker_id = u.id WHERE fc.family_member_id = ?`;
  db.query(query, [family_member_id], callback);
};

exports.getActivitiesForCaretakerIds = (caretakerIds, callback) => {
  if (!Array.isArray(caretakerIds) || caretakerIds.length === 0) {
    return callback(null, []);
  }

  const placeholders = caretakerIds.map(() => '?').join(',');
  const today = new Date().toISOString().split('T')[0];
  
  const query = `SELECT 
                   al.*, 
                   u.id as caretaker_id,
                   u.name as user_name, 
                   u.user_type, 
                   t.title as task_title, 
                   t.type as task_type,
                   COALESCE(ca.is_present, 'no') as is_present,
                   ca.marked_at as attendance_marked_at,
                   COALESCE(cds.patient_health_status, 'unknown') as patient_health_status,
                   COALESCE(cds.tasks_completed, 0) as tasks_completed,
                   COALESCE(cds.tasks_pending, 0) as tasks_pending,
                   COALESCE(cds.notes, '') as notes
                 FROM activity_logs al
                 JOIN users u ON al.user_id = u.id
                 LEFT JOIN tasks t ON al.related_task_id = t.id
                 LEFT JOIN caretaker_attendance ca ON al.user_id = ca.caretaker_id AND ca.attendance_date = ?
                 LEFT JOIN caretaker_daily_status cds ON al.user_id = cds.caretaker_id AND cds.status_date = ?
                 WHERE al.user_id IN (${placeholders})
                 ORDER BY al.created_at DESC`;

  db.query(query, [today, today, ...caretakerIds], callback);
};

exports.getCaretakerByEmail = (email, callback) => {
  const query = `SELECT id, name, email, user_type FROM users WHERE email = ? AND user_type = 'Caretaker'`;
  db.query(query, [email], callback);
};

exports.assignCaretakerByEmail = (family_member_id, caretaker_email, callback) => {
  // First find caretaker by email
  exports.getCaretakerByEmail(caretaker_email, (err, caretakers) => {
    if (err) return callback(err, null);
    if (!caretakers || caretakers.length === 0) return callback(new Error('Caretaker not found'), null);
    
    const caretaker = caretakers[0];
    // Now assign
    exports.assignCaretakerToFamily(family_member_id, caretaker.id, callback);
  });
};

// Medicine logging functions
exports.saveMedicineStatus = (medicineData, callback) => {
  const { patient_id, medicine_name, log_date, status, given_by_id, notes } = medicineData;
  
  const query = `INSERT INTO medicine_logs (patient_id, medicine_name, log_date, status, given_by_id, notes) 
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE 
                   status = ?, 
                   given_by_id = ?, 
                   notes = ?, 
                   updated_at = CURRENT_TIMESTAMP`;
  
  db.query(query, [patient_id, medicine_name, log_date, status, given_by_id, notes, status, given_by_id, notes], (err, result) => {
    if (err) {
      console.error("Error saving medicine status in DB:", err);
      return callback(err, null);
    }
    callback(null, result);
  });
};

exports.getMedicineHistory = (patient_id, startDate, endDate, callback) => {
  // Get medicine logs for a date range by joining with tasks table
  const query = `SELECT ml.*, t.title as medicine_name, t.patient_id 
                 FROM medicine_logs ml
                 JOIN tasks t ON ml.task_id = t.id
                 WHERE t.patient_id = ? 
                 AND ml.date BETWEEN ? AND ?
                 AND t.type = 'Medicine'
                 ORDER BY ml.date DESC, t.title ASC`;
  
  db.query(query, [patient_id, startDate, endDate], callback);
};

exports.getMedicineHistoryByMonth = (patient_id, year, month, callback) => {
  // Get all medicine logs for a specific month
  const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];
  
  exports.getMedicineHistory(patient_id, startDate, endDate, callback);
};

exports.getMedicineHistoryForDate = (patient_id, log_date, callback) => {
  // Get medicine logs for a specific date
  const query = `SELECT ml.*, t.title as medicine_name, t.patient_id 
                 FROM medicine_logs ml
                 JOIN tasks t ON ml.task_id = t.id
                 WHERE t.patient_id = ? AND ml.date = ?
                 AND t.type = 'Medicine'
                 ORDER BY t.title ASC`;
  
  db.query(query, [patient_id, log_date], callback);
};

// Caretaker Daily Status Functions
exports.updateCaretakerStatus = (statusData, callback) => {
  const { caretaker_id, status_date, patient_health_status, tasks_completed, tasks_pending, notes } = statusData;
  
  const query = `INSERT INTO caretaker_daily_status 
                 (caretaker_id, status_date, patient_health_status, tasks_completed, tasks_pending, notes)
                 VALUES (?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE 
                 patient_health_status = ?, 
                 tasks_completed = ?, 
                 tasks_pending = ?,
                 notes = ?,
                 updated_at = CURRENT_TIMESTAMP`;
  
  db.query(query, [caretaker_id, status_date, patient_health_status, tasks_completed, tasks_pending, notes, 
                   patient_health_status, tasks_completed, tasks_pending, notes], (err, result) => {
    if (err) {
      console.error("Error updating caretaker status:", err);
      return callback(err, null);
    }
    callback(null, result);
  });
};

exports.getTodayCaretakerStatus = (caretaker_id, callback) => {
  const today = new Date().toISOString().split('T')[0];
  const query = `SELECT * FROM caretaker_daily_status 
                 WHERE caretaker_id = ? AND status_date = ?`;
  db.query(query, [caretaker_id, today], callback);
};

exports.getCaretakerStatusForDate = (caretaker_id, date, callback) => {
  const query = `SELECT * FROM caretaker_daily_status 
                 WHERE caretaker_id = ? AND status_date = ?`;
  db.query(query, [caretaker_id, date], callback);
};

exports.getCaretakerStatusWithAttendance = (caretaker_ids, callback) => {
  // Get today's status and attendance for specific caretakers
  const today = new Date().toISOString().split('T')[0];
  
  let placeholders = caretaker_ids.map(() => '?').join(',');
  const query = `SELECT 
                   u.id,
                   u.name,
                   u.email,
                   COALESCE(ca.is_present, 'no') as is_present,
                   COALESCE(cds.patient_health_status, 'unknown') as patient_health_status,
                   COALESCE(cds.tasks_completed, 0) as tasks_completed,
                   COALESCE(cds.tasks_pending, 0) as tasks_pending,
                   cds.notes,
                   ca.marked_at as attendance_time,
                   cds.updated_at as status_updated_at
                 FROM users u
                 LEFT JOIN caretaker_attendance ca ON u.id = ca.caretaker_id AND ca.attendance_date = ?
                 LEFT JOIN caretaker_daily_status cds ON u.id = cds.caretaker_id AND cds.status_date = ?
                 WHERE u.id IN (${placeholders})
                 ORDER BY u.name ASC`;
  
  db.query(query, [today, today, ...caretaker_ids], callback);
};

exports.getMedicineSummaryByMonth = (patient_id, year, month, callback) => {
  // Get medicine summary statistics for a month (for analysis)
  const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];
  
  const query = `SELECT 
                   t.title as medicine_name,
                   COUNT(*) as total_doses,
                   SUM(CASE WHEN ml.taken = 'yes' THEN 1 ELSE 0 END) as taken,
                   SUM(CASE WHEN ml.taken = 'no' THEN 1 ELSE 0 END) as missed,
                   ROUND(SUM(CASE WHEN ml.taken = 'yes' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 2) as compliance_percentage
                 FROM medicine_logs ml
                 JOIN tasks t ON ml.task_id = t.id
                 WHERE t.patient_id = ? 
                 AND ml.date BETWEEN ? AND ?
                 AND t.type = 'Medicine'
                 GROUP BY t.title
                 ORDER BY t.title ASC`;
  
  db.query(query, [patient_id, startDate, endDate], callback);
};
