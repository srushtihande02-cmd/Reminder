const model = require("../models/tasksModel");
const messagesModel = require("../models/messagesModel");

exports.createTask = (req, res) => {
  const { title, type, time, date, frequency, patient_id } = req.body;
  const created_by = req.body.created_by || req.user?.id; // Assuming user is attached to request

  // Validation
  if (!title || !type || !time || !date) {
    return res.status(400).json({ error: "Title, type, time, and date are required" });
  }

  // Create task
  model.createTask({ title, type, time, date, frequency: frequency || 'daily', patient_id, created_by }, (err, result) => {
    if (err) {
      console.error("Error creating task:", err);
      return res.status(500).json({ error: "Failed to create task" });
    }

    res.status(201).json({
      message: "Task created successfully",
      taskId: result.insertId
    });
  });
};

exports.getTodayTasks = (req, res) => {
  model.getTodayTasks((err, tasks) => {
    if (err) {
      console.error("Error fetching tasks:", err);
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }

    res.json(tasks);
  });
};

exports.getTasksByDate = (req, res) => {
  const { date } = req.params;
  const { patient_id } = req.query;
  
  if (!date) {
    return res.status(400).json({ error: "Date is required" });
  }

  model.getTasksByDate(date, patient_id, (err, tasks) => {
    if (err) {
      console.error("Error fetching tasks:", err);
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }

    res.json(tasks);
  });
};

exports.updateTaskStatus = (req, res) => {
  const { taskId } = req.params;
  const { status } = req.body;
  const userId = req.body.user_id || req.user?.id;

  if (!status || !['pending', 'done'].includes(status)) {
    return res.status(400).json({ error: "Valid status (pending/done) is required" });
  }

  model.updateTaskStatus(taskId, status, (err, result) => {
    if (err) {
      console.error("Error updating task:", err);
      return res.status(500).json({ error: "Failed to update task" });
    }

    // Log activity if task is marked as done and user is a caretaker
    if (status === 'done' && userId) {
      model.getTaskById(taskId, (err, tasks) => {
        if (!err && tasks && tasks.length > 0) {
          const task = tasks[0];
          const actionDescription = `Completed task: ${task.title} (${task.type}) at ${task.time}`;
          messagesModel.logActivity({
            user_id: userId,
            action_type: 'task_completed',
            action_description: actionDescription,
            related_task_id: taskId
          }, () => {});
        }
      });
    }

    res.json({ message: "Task status updated successfully" });
  });
};

exports.logMedicine = (req, res) => {
  const { task_id, date, taken, marked_by } = req.body;

  if (!task_id || !date || !taken) {
    return res.status(400).json({ error: "Task ID, date, and taken status are required" });
  }

  if (!['yes', 'no'].includes(taken)) {
    return res.status(400).json({ error: "Taken must be 'yes' or 'no'" });
  }

  model.logMedicine({ task_id, date, taken, marked_by }, (err, result) => {
    if (err) {
      console.error("Error logging medicine:", err);
      return res.status(500).json({ error: "Failed to log medicine" });
    }

    // Update task status if medicine is taken
    if (taken === 'yes') {
      model.updateTaskStatus(task_id, 'done', () => {});
      
      // Log activity for medicine given
      if (marked_by) {
        model.getTaskById(task_id, (err, tasks) => {
          if (!err && tasks && tasks.length > 0) {
            const task = tasks[0];
            const actionDescription = `Gave medicine: ${task.title} at ${task.time} on ${date}`;
            messagesModel.logActivity({
              user_id: marked_by,
              action_type: 'medicine_given',
              action_description: actionDescription,
              related_task_id: task_id
            }, () => {});
          }
        });
      }
    } else {
      // Log activity for medicine missed
      if (marked_by) {
        model.getTaskById(task_id, (err, tasks) => {
          if (!err && tasks && tasks.length > 0) {
            const task = tasks[0];
            const actionDescription = `Marked medicine as missed: ${task.title} at ${task.time} on ${date}`;
            messagesModel.logActivity({
              user_id: marked_by,
              action_type: 'medicine_missed',
              action_description: actionDescription,
              related_task_id: task_id
            }, () => {});
          }
        });
      }
    }

    res.json({ message: "Medicine logged successfully" });
  });
};

exports.getTodayMedicineLogs = (req, res) => {
  model.getTodayMedicineLogs((err, logs) => {
    if (err) {
      console.error("Error fetching medicine logs:", err);
      return res.status(500).json({ error: "Failed to fetch medicine logs" });
    }

    res.json(logs);
  });
};

exports.getAllMedicineLogs = (req, res) => {
  model.getAllMedicineLogs((err, logs) => {
    if (err) {
      console.error("Error fetching medicine logs:", err);
      return res.status(500).json({ error: "Failed to fetch medicine logs" });
    }

    res.json(logs);
  });
};

exports.getAllTasks = (req, res) => {
  model.getAllTasks((err, tasks) => {
    if (err) {
      console.error("Error fetching tasks:", err);
      return res.status(500).json({ error: "Failed to fetch tasks" });
    }

    res.json(tasks);
  });
};

exports.deleteTask = (req, res) => {
  const { taskId } = req.params;

  if (!taskId) {
    return res.status(400).json({ error: "Task ID is required" });
  }

  model.deleteTask(taskId, (err, result) => {
    if (err) {
      console.error("Error deleting task:", err);
      return res.status(500).json({ error: "Failed to delete task" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  });
};

exports.getMedicineLogsForMonth = (req, res) => {
  const { year, month } = req.params;
  const { patient_id } = req.query;

  if (!year || !month) {
    return res.status(400).json({ error: "Year and month are required" });
  }

  model.getMedicineLogsForMonth(year, month, patient_id, (err, logs) => {
    if (err) {
      console.error("Error fetching medicine logs:", err);
      return res.status(500).json({ error: "Failed to fetch medicine logs" });
    }

    res.json(logs);
  });
};
