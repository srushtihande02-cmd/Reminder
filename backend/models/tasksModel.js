const db = require("../config/db");

// Create tasks table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type ENUM('Medicine', 'Exercise', 'Check BP') NOT NULL,
    time TIME NOT NULL,
    date DATE NOT NULL,
    frequency ENUM('daily', 'weekly') DEFAULT 'daily',
    status ENUM('pending', 'done') DEFAULT 'pending',
    patient_id INT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  )
`, (err) => {
  if (err) {
    console.error("Error creating tasks table:", err);
  } else {
    console.log("✅ Tasks table ready");
  }
});

// Create medicine_logs table if it doesn't exist
db.query(`
  CREATE TABLE IF NOT EXISTS medicine_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    task_id INT NOT NULL,
    date DATE NOT NULL,
    taken ENUM('yes', 'no') DEFAULT 'no',
    marked_by INT,
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    FOREIGN KEY (marked_by) REFERENCES users(id) ON DELETE SET NULL
  )
`, (err) => {
  if (err) {
    console.error("Error creating medicine_logs table:", err);
  } else {
    console.log("✅ Medicine logs table ready");
  }
});

exports.createTask = (taskData, callback) => {
  const { title, type, time, date, frequency, patient_id, created_by } = taskData;
  
  const query = `INSERT INTO tasks (title, type, time, date, frequency, patient_id, created_by) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`;
  db.query(query, [title, type, time, date, frequency, patient_id, created_by], callback);
};

exports.getTasksByDate = (date, patient_id, callback) => {
  let query = `SELECT t.*, u.name as patient_name 
                 FROM tasks t 
                 LEFT JOIN users u ON t.patient_id = u.id 
                 WHERE t.date = ?`;
  let params = [date];
  
  if (patient_id) {
    query += ` AND t.patient_id = ?`;
    params.push(patient_id);
  }
  
  query += ` ORDER BY t.time ASC`;
  db.query(query, params, callback);
};

exports.getTodayTasks = (callback) => {
  const today = new Date().toISOString().split('T')[0];
  exports.getTasksByDate(today, callback);
};

exports.updateTaskStatus = (taskId, status, callback) => {
  const query = "UPDATE tasks SET status = ? WHERE id = ?";
  db.query(query, [status, taskId], callback);
};

exports.getTaskById = (taskId, callback) => {
  const query = "SELECT * FROM tasks WHERE id = ?";
  db.query(query, [taskId], callback);
};

exports.logMedicine = (logData, callback) => {
  const { task_id, date, taken, marked_by } = logData;
  
  // Check if log already exists for this task and date
  const checkQuery = "SELECT id FROM medicine_logs WHERE task_id = ? AND date = ?";
  db.query(checkQuery, [task_id, date], (err, results) => {
    if (err) {
      return callback(err, null);
    }
    
    if (results.length > 0) {
      // Update existing log
      const updateQuery = "UPDATE medicine_logs SET taken = ?, marked_by = ?, marked_at = CURRENT_TIMESTAMP WHERE id = ?";
      db.query(updateQuery, [taken, marked_by, results[0].id], callback);
    } else {
      // Create new log
      const insertQuery = "INSERT INTO medicine_logs (task_id, date, taken, marked_by) VALUES (?, ?, ?, ?)";
      db.query(insertQuery, [task_id, date, taken, marked_by], callback);
    }
  });
};

exports.getMedicineLogs = (taskId, date, callback) => {
  const query = "SELECT * FROM medicine_logs WHERE task_id = ? AND date = ?";
  db.query(query, [taskId, date], callback);
};

exports.getMedicineLogsForMonth = (year, month, patient_id, callback) => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  // Get last day of month
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];
  let query = `SELECT ml.*, t.title, t.type, t.time 
                 FROM medicine_logs ml
                 JOIN tasks t ON ml.task_id = t.id
                 WHERE ml.date >= ? AND ml.date <= ?`;
  let params = [startDate, endDate];
  
  if (patient_id) {
    query += ` AND t.patient_id = ?`;
    params.push(patient_id);
  }
  
  query += ` ORDER BY ml.date ASC`;
  db.query(query, params, callback);
};

exports.getTodayMedicineLogs = (callback) => {
  const today = new Date().toISOString().split('T')[0];
  const query = `SELECT ml.*, t.title, t.type, t.time, u.name as marked_by_name
                 FROM medicine_logs ml
                 JOIN tasks t ON ml.task_id = t.id
                 LEFT JOIN users u ON ml.marked_by = u.id
                 WHERE ml.date = ?`;
  db.query(query, [today], callback);
};

exports.getAllMedicineLogs = (callback) => {
  const query = `SELECT ml.*, t.title, t.type, t.time, u.name as marked_by_name
                 FROM medicine_logs ml
                 JOIN tasks t ON ml.task_id = t.id
                 LEFT JOIN users u ON ml.marked_by = u.id
                 ORDER BY ml.date DESC`;
  db.query(query, callback);
};

exports.getAllTasks = (callback) => {
  const query = `SELECT t.*, u.name as patient_name 
                 FROM tasks t 
                 LEFT JOIN users u ON t.patient_id = u.id 
                 ORDER BY t.date DESC, t.time ASC`;
  db.query(query, callback);
};

exports.deleteTask = (taskId, callback) => {
  const query = "DELETE FROM tasks WHERE id = ?";
  db.query(query, [taskId], callback);
};
