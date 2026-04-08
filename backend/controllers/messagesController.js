const model = require("../models/messagesModel");

exports.sendMessage = (req, res) => {
  const { from_user_id, to_user_id, message } = req.body;

  if (!from_user_id || !to_user_id || !message) {
    return res.status(400).json({ error: "From user, to user, and message are required" });
  }

  model.createMessage({ from_user_id, to_user_id, message }, (err, result) => {
    if (err) {
      console.error("Error sending message:", err);
      return res.status(500).json({ error: "Failed to send message" });
    }

    res.status(201).json({
      message: "Message sent successfully",
      messageId: result.insertId
    });
  });
};

exports.getMessages = (req, res) => {
  const userId = req.query.user_id || req.user?.id;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  model.getMessagesForUser(userId, (err, messages) => {
    if (err) {
      console.error("Error fetching messages:", err);
      return res.status(500).json({ error: "Failed to fetch messages" });
    }

    res.json(messages);
  });
};

exports.getUnreadMessages = (req, res) => {
  const userId = req.query.user_id || req.user?.id;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  model.getUnreadMessages(userId, (err, messages) => {
    if (err) {
      console.error("Error fetching unread messages:", err);
      return res.status(500).json({ error: "Failed to fetch unread messages" });
    }

    res.json(messages);
  });
};

exports.markAsRead = (req, res) => {
  const { messageId } = req.params;

  if (!messageId) {
    return res.status(400).json({ error: "Message ID is required" });
  }

  model.markMessageAsRead(messageId, (err, result) => {
    if (err) {
      console.error("Error marking message as read:", err);
      return res.status(500).json({ error: "Failed to mark message as read" });
    }

    res.json({ message: "Message marked as read" });
  });
};

exports.getActivities = (req, res) => {
  const hours = parseInt(req.query.hours) || 24;

  model.getRecentActivities(hours, (err, activities) => {
    if (err) {
      console.error("Error fetching activities:", err);
      return res.status(500).json({ error: "Failed to fetch activities" });
    }

    res.json(activities);
  });
};

exports.getActivitiesWithAttendance = (req, res) => {
  model.getCaretakerActivitiesWithAttendance((err, rows) => {
    if (err) {
      console.error("Error fetching activities with attendance:", err);
      return res.status(500).json({ error: "Failed to fetch activities with attendance" });
    }

    res.json(rows);
  });
};

exports.logActivity = (req, res) => {
  const { user_id, action_type, action_description, related_task_id } = req.body;

  if (!user_id || !action_type || !action_description) {
    return res.status(400).json({ error: "User ID, action type, and description are required" });
  }

  model.logActivity({ user_id, action_type, action_description, related_task_id }, (err, result) => {
    if (err) {
      console.error("Error logging activity:", err);
      return res.status(500).json({ error: "Failed to log activity" });
    }

    res.status(201).json({
      message: "Activity logged successfully",
      activityId: result.insertId
    });
  });
};

// Return activities only for caretakers assigned to a family member
exports.getActivitiesForFamily = (req, res) => {
  const familyId = req.params.familyId || req.query.family_id;
  if (!familyId) return res.status(400).json({ error: "familyId is required" });

  // First get caretakers assigned to this family member
  model.getCaretakersForFamily(familyId, (err, caretakers) => {
    if (err) {
      console.error('Error fetching caretakers for family:', err);
      return res.status(500).json({ error: 'Failed to fetch caretakers for family' });
    }

    const ids = (caretakers || []).map(c => c.caretaker_id);
    if (!ids.length) return res.json([]);

    model.getActivitiesForCaretakerIds(ids, (err2, activities) => {
      if (err2) {
        console.error('Error fetching activities for caretakers:', err2);
        return res.status(500).json({ error: 'Failed to fetch activities' });
      }

      res.json(activities || []);
    });
  });
};

exports.assignCaretakerToFamily = (req, res) => {
  const { family_member_id, caretaker_id } = req.body;
  if (!family_member_id || !caretaker_id) return res.status(400).json({ error: 'family_member_id and caretaker_id required' });

  model.assignCaretakerToFamily(family_member_id, caretaker_id, (err, result) => {
    if (err) {
      console.error('Error assigning caretaker to family:', err);
      return res.status(500).json({ error: 'Failed to assign' });
    }
    res.status(201).json({ message: 'Assigned' });
  });
};

exports.getCaretakersForFamilyController = (req, res) => {
  const familyId = req.params.familyId || req.query.family_id;
  if (!familyId) return res.status(400).json({ error: 'familyId required' });

  model.getCaretakersForFamily(familyId, (err, rows) => {
    if (err) {
      console.error('Error fetching caretakers for family:', err);
      return res.status(500).json({ error: 'Failed' });
    }
    res.json(rows || []);
  });
};

exports.assignCaretakerByEmail = (req, res) => {
  const { family_member_id, caretaker_email } = req.body;
  if (!family_member_id || !caretaker_email) {
    return res.status(400).json({ error: 'family_member_id and caretaker_email required' });
  }

  model.assignCaretakerByEmail(family_member_id, caretaker_email, (err, result) => {
    if (err) {
      console.error('Error assigning caretaker by email:', err);
      return res.status(400).json({ error: err.message || 'Failed to assign' });
    }
    res.status(201).json({ message: 'Caretaker assigned successfully' });
  });
};
// Update Caretaker Daily Status
exports.updateCaretakerStatus = (req, res) => {
  const { caretaker_id, patient_health_status, tasks_completed, tasks_pending, notes } = req.body;
  
  if (!caretaker_id) {
    return res.status(400).json({ error: 'caretaker_id is required' });
  }

  const today = new Date().toISOString().split('T')[0];
  
  model.updateCaretakerStatus({
    caretaker_id,
    status_date: today,
    patient_health_status: patient_health_status || 'unknown',
    tasks_completed: tasks_completed || 0,
    tasks_pending: tasks_pending || 0,
    notes: notes || null
  }, (err, result) => {
    if (err) {
      console.error('Error updating caretaker status:', err);
      return res.status(500).json({ error: 'Failed to update status' });
    }
    res.json({ message: 'Status updated successfully', result });
  });
};

// Get Today's Caretaker Status
exports.getTodayCaretakerStatus = (req, res) => {
  const caretaker_id = req.params.caretaker_id || req.query.caretaker_id;
  
  if (!caretaker_id) {
    return res.status(400).json({ error: 'caretaker_id is required' });
  }

  model.getTodayCaretakerStatus(caretaker_id, (err, status) => {
    if (err) {
      console.error('Error fetching caretaker status:', err);
      return res.status(500).json({ error: 'Failed to fetch status' });
    }
    res.json(status || {});
  });
};

// Get Caretaker Status with Attendance (for family members)
exports.getCaretakerStatusWithAttendance = (req, res) => {
  const { caretaker_ids } = req.body;
  
  if (!caretaker_ids || !Array.isArray(caretaker_ids) || caretaker_ids.length === 0) {
    return res.status(400).json({ error: 'caretaker_ids array is required' });
  }

  model.getCaretakerStatusWithAttendance(caretaker_ids, (err, statuses) => {
    if (err) {
      console.error('Error fetching caretaker statuses:', err);
      return res.status(500).json({ error: 'Failed to fetch statuses' });
    }
    res.json(statuses || []);
  });
};

// Mark Caretaker Attendance
exports.markAttendance = (req, res) => {
  const { caretaker_id, attendance_date, is_present } = req.body;
  
  if (!caretaker_id || !attendance_date || !is_present) {
    return res.status(400).json({ error: 'caretaker_id, attendance_date, and is_present are required' });
  }

  model.markAttendance({ caretaker_id, attendance_date, is_present }, (err, result) => {
    if (err) {
      console.error('Error marking attendance:', err);
      return res.status(500).json({ error: 'Failed to mark attendance' });
    }
    res.json({ message: 'Attendance marked successfully', result });
  });
};
