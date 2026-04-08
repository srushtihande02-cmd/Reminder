const model = require("../models/usersModel");
const messagesModel = require("../models/messagesModel");

exports.signup = (req, res) => {
  const { name, email, password, user_type } = req.body;

  // Validation
  if (!name || !email || !password || !user_type) {
    return res.status(400).json({ error: "All fields are required" });
  }

  // Check if user already exists
  model.getUserByEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length > 0) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Create new user
    model.createUser({ name, email, password, user_type }, (err, result) => {
      if (err) {
        return res.status(500).json({ error: "Failed to create user" });
      }

      res.status(201).json({
        message: "User created successfully",
        userId: result.insertId
      });
    });
  });
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  // Validation
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  // Find user by email
  model.getUserByEmail(email, (err, results) => {
    if (err) {
      return res.status(500).json({ error: "Database error" });
    }

    if (results.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = results[0];

    // Verify password
    model.verifyPassword(password, user.password, (err, isMatch) => {
      if (err) {
        return res.status(500).json({ error: "Error verifying password" });
      }

      if (!isMatch) {
        return res.status(401).json({ error: "Invalid email or password" });
      }

      // Login successful
      res.json({
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          user_type: user.user_type
        }
      });
    });
  });
};

exports.getAllUsers = (req, res) => {
  model.getAllUsers((err, users) => {
    if (err) {
      console.error("Error fetching users:", err);
      return res.status(500).json({ error: "Failed to fetch users" });
    }

    res.json(users);
  });
};
// Mark caretaker attendance
exports.markAttendance = (req, res) => {
  const { caretaker_id, is_present } = req.body;
  const today = new Date().toISOString().split('T')[0];

  console.log("Marking attendance:", { caretaker_id, is_present, today });

  // Validation
  if (!caretaker_id || !is_present) {
    console.error("Missing required fields:", { caretaker_id, is_present });
    return res.status(400).json({ error: "Caretaker ID and attendance status are required" });
  }

  if (!['yes', 'no'].includes(is_present)) {
    console.error("Invalid is_present value:", is_present);
    return res.status(400).json({ error: "Is present must be 'yes' or 'no'" });
  }

  messagesModel.markAttendance({ 
    caretaker_id, 
    attendance_date: today, 
    is_present 
  }, (err, result) => {
    if (err) {
      console.error("Error marking attendance in controller:", err);
      return res.status(500).json({ error: "Failed to mark attendance", details: err.message });
    }

    console.log("Attendance marked successfully:", { caretaker_id, today, is_present });
    res.json({ 
      message: "Attendance marked successfully",
      attendance_date: today,
      is_present
    });
  });
};

// Get caretaker attendance for today
exports.getTodayAttendance = (req, res) => {
  const { caretaker_id } = req.params;

  // Validation
  if (!caretaker_id) {
    return res.status(400).json({ error: "Caretaker ID is required" });
  }

  messagesModel.getTodayAttendance(caretaker_id, (err, results) => {
    if (err) {
      console.error("Error fetching attendance:", err);
      return res.status(500).json({ error: "Failed to fetch attendance" });
    }

    res.json(results.length > 0 ? results[0] : { is_present: 'no' });
  });
};

// Get caretaker activities with attendance
exports.getCaretakerActivitiesWithAttendance = (req, res) => {
  console.log("Fetching caretaker activities with attendance");
  
  messagesModel.getCaretakerActivitiesWithAttendance((err, activities) => {
    if (err) {
      console.error("Error fetching caretaker activities from DB:", err);
      return res.status(500).json({ error: "Failed to fetch activities", details: err.message });
    }

    console.log("Activities fetched from DB:", activities ? activities.length : 0, "records");

    // Group activities by caretaker
    const groupedActivities = {};
    if (activities && Array.isArray(activities)) {
      activities.forEach(activity => {
        if (!groupedActivities[activity.id]) {
          groupedActivities[activity.id] = {
            caretaker_id: activity.id,
            caretaker_name: activity.user_name,
            is_present: activity.is_present,
            attendance_marked_at: activity.attendance_marked_at,
            activities: []
          };
        }

        if (activity.action_type) {
          groupedActivities[activity.id].activities.push({
            action_type: activity.action_type,
            action_description: activity.action_description,
            task_title: activity.task_title,
            task_type: activity.task_type,
            created_at: activity.activity_created_at
          });
        }
      });
    }

    const result = Object.values(groupedActivities);
    console.log("Grouped activities:", result.length, "caretakers");
    res.json(result);
  });
};

// Medicine logging endpoints
exports.saveMedicineStatus = (req, res) => {
  const { patient_id, medicine_name, log_date, status, given_by_id, notes } = req.body;

  console.log("Saving medicine status:", { patient_id, medicine_name, log_date, status });

  // Validation
  if (!patient_id || !medicine_name || !log_date || !status) {
    return res.status(400).json({ error: "Patient ID, medicine name, log date, and status are required" });
  }

  if (!['taken', 'missed', 'pending'].includes(status)) {
    return res.status(400).json({ error: "Status must be 'taken', 'missed', or 'pending'" });
  }

  messagesModel.saveMedicineStatus({
    patient_id,
    medicine_name,
    log_date,
    status,
    given_by_id: given_by_id || null,
    notes: notes || null
  }, (err, result) => {
    if (err) {
      console.error("Error saving medicine status:", err);
      return res.status(500).json({ error: "Failed to save medicine status", details: err.message });
    }

    res.json({
      message: "Medicine status saved successfully",
      recordId: result.insertId || result.affectedRows
    });
  });
};

exports.getMedicineHistory = (req, res) => {
  const { patient_id } = req.params;
  const { start_date, end_date } = req.query;

  console.log("Fetching medicine history:", { patient_id, start_date, end_date });

  if (!patient_id || !start_date || !end_date) {
    return res.status(400).json({ error: "Patient ID, start_date, and end_date are required" });
  }

  messagesModel.getMedicineHistory(patient_id, start_date, end_date, (err, results) => {
    if (err) {
      console.error("Error fetching medicine history:", err);
      return res.status(500).json({ error: "Failed to fetch medicine history", details: err.message });
    }

    res.json(results || []);
  });
};

exports.getMedicineHistoryByMonth = (req, res) => {
  const { patient_id, year, month } = req.params;

  console.log("Fetching medicine history by month:", { patient_id, year, month });

  if (!patient_id || !year || !month) {
    return res.status(400).json({ error: "Patient ID, year, and month are required" });
  }

  messagesModel.getMedicineHistoryByMonth(patient_id, parseInt(year), parseInt(month), (err, results) => {
    if (err) {
      console.error("Error fetching medicine history by month:", err);
      return res.status(500).json({ error: "Failed to fetch medicine history", details: err.message });
    }

    res.json(results || []);
  });
};

exports.getMedicineSummaryByMonth = (req, res) => {
  const { patient_id, year, month } = req.params;

  console.log("Fetching medicine summary by month:", { patient_id, year, month });

  if (!patient_id || !year || !month) {
    return res.status(400).json({ error: "Patient ID, year, and month are required" });
  }

  messagesModel.getMedicineSummaryByMonth(patient_id, parseInt(year), parseInt(month), (err, results) => {
    if (err) {
      console.error("Error fetching medicine summary:", err);
      return res.status(500).json({ error: "Failed to fetch medicine summary", details: err.message });
    }

    res.json(results || []);
  });
};