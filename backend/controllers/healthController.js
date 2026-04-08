const healthModel = require("../models/healthModel");

// Add prescription
exports.addPrescription = (req, res) => {
  try {
    const { patient_id, medicine_name, dosage, duration, doctor_name } = req.body;

    // Validation
    if (!patient_id || !medicine_name || !dosage || !duration || !doctor_name) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const photo_path = req.file ? `/api/health/uploads/${req.file.filename}` : null;

    const prescription = {
      patient_id,
      medicine_name,
      dosage,
      duration,
      doctor_name,
      photo_path
    };

    healthModel.addPrescription(prescription, (err, result) => {
      if (err) {
        console.error("Error adding prescription:", err);
        return res.status(500).json({ error: "Failed to add prescription" });
      }

      res.status(201).json({
        message: "Prescription added successfully",
        id: result.insertId,
        prescription: {
          ...prescription,
          id: result.insertId,
          created_at: new Date().toISOString()
        }
      });
    });
  } catch (error) {
    console.error("Error adding prescription:", error);
    res.status(500).json({ error: error.message || "Failed to add prescription" });
  }
};

// Get prescriptions for a patient
exports.getPrescriptionsByPatient = (req, res) => {
  try {
    const { patient_id } = req.params;

    healthModel.getPrescriptionsByPatient(patient_id, (err, results) => {
      if (err) {
        console.error("Error fetching prescriptions:", err);
        return res.status(500).json({ error: "Failed to fetch prescriptions" });
      }

      res.json(results);
    });
  } catch (error) {
    console.error("Error fetching prescriptions:", error);
    res.status(500).json({ error: error.message || "Failed to fetch prescriptions" });
  }
};

// Get all prescriptions (dashboard view)
exports.getAllPrescriptions = (req, res) => {
  try {
    console.log("🔍 getAllPrescriptions controller called");
    
    healthModel.getAllPrescriptions((err, results) => {
      if (err) {
        console.error("❌ Database error fetching prescriptions:", err);
        res.status(500).json({ error: "Failed to fetch prescriptions", details: err.message });
        return;
      }

      console.log("✅ Got prescriptions from database:", results ? results.length : 0, "records");
      console.log("📤 About to send response...");
      
      // Make sure we have valid data to send
      const dataToSend = Array.isArray(results) ? results : [];
      console.log("📦 Data type:", typeof dataToSend, "Is array:", Array.isArray(dataToSend));
      
      res.setHeader("Content-Type", "application/json");
      res.status(200).json(dataToSend);
      console.log("✅ Response sent successfully");
    });
  } catch (error) {
    console.error("❌ Exception in getAllPrescriptions:", error);
    res.status(500).json({ error: error.message || "Failed to fetch prescriptions" });
  }
};

// Add test report
exports.addTestReport = (req, res) => {
  try {
    const { patient_id, test_date, test_type, result, notes } = req.body;

    // Validation
    if (!patient_id || !test_date || !test_type || !result) {
      return res.status(400).json({ error: "Patient ID, date, type, and result are required" });
    }

    const photo_path = req.file ? `/api/health/uploads/${req.file.filename}` : null;

    const report = {
      patient_id,
      test_date,
      test_type,
      result,
      notes: notes || null,
      photo_path
    };

    healthModel.addTestReport(report, (err, result) => {
      if (err) {
        console.error("Error adding test report:", err);
        return res.status(500).json({ error: "Failed to add test report" });
      }

      res.status(201).json({
        message: "Test report added successfully",
        id: result.insertId,
        test_report: {
          ...report,
          id: result.insertId,
          created_at: new Date().toISOString()
        }
      });
    });
  } catch (error) {
    console.error("Error adding test report:", error);
    res.status(500).json({ error: error.message || "Failed to add test report" });
  }
};

// Get test reports for a patient
exports.getTestReportsByPatient = (req, res) => {
  try {
    const { patient_id } = req.params;

    healthModel.getTestReportsByPatient(patient_id, (err, results) => {
      if (err) {
        console.error("Error fetching test reports:", err);
        return res.status(500).json({ error: "Failed to fetch test reports" });
      }

      res.json(results);
    });
  } catch (error) {
    console.error("Error fetching test reports:", error);
    res.status(500).json({ error: error.message || "Failed to fetch test reports" });
  }
};

// Get all test reports (dashboard view)
exports.getAllTestReports = (req, res) => {
  try {
    console.log("🔍 getAllTestReports controller called");
    
    healthModel.getAllTestReports((err, results) => {
      if (err) {
        console.error("❌ Database error fetching test reports:", err);
        res.status(500).json({ error: "Failed to fetch test reports", details: err.message });
        return;
      }

      console.log("✅ Got test reports from database:", results ? results.length : 0, "records");
      console.log("📤 About to send response...");
      
      // Make sure we have valid data to send
      const dataToSend = Array.isArray(results) ? results : [];
      console.log("📦 Data type:", typeof dataToSend, "Is array:", Array.isArray(dataToSend));
      
      res.setHeader("Content-Type", "application/json");
      res.status(200).json(dataToSend);
      console.log("✅ Response sent successfully");
    });
  } catch (error) {
    console.error("❌ Exception in getAllTestReports:", error);
    res.status(500).json({ error: error.message || "Failed to fetch test reports" });
  }
};
