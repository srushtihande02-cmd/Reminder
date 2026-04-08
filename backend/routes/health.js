const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const healthController = require("../controllers/healthController");

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, "../uploads/health-records");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    cb(null, `${timestamp}-${random}-${file.originalname}`);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Only allow image files
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Health check for this module
router.get("/status", (req, res) => {
  console.log("✅ Health status endpoint called");
  res.json({ status: "ok", message: "Health module is running" });
});

// Test endpoint - get all prescriptions
router.get("/prescriptions/all", (req, res) => {
  console.log("📋 GET /prescriptions/all called");
  healthController.getAllPrescriptions(req, res);
});

// Test endpoint - get all test reports
router.get("/test-reports/all", (req, res) => {
  console.log("📋 GET /test-reports/all called");
  healthController.getAllTestReports(req, res);
});

// Prescription routes
router.post("/prescription/add", upload.single("photo"), (req, res) => {
  console.log("💊 POST /prescription/add called");
  healthController.addPrescription(req, res);
});
router.get("/prescriptions/patient/:patient_id", (req, res) => {
  console.log("📋 GET /prescriptions/patient/:patient_id called");
  healthController.getPrescriptionsByPatient(req, res);
});

// Test report routes
router.post("/test-report/add", upload.single("photo"), (req, res) => {
  console.log("🧪 POST /test-report/add called");
  healthController.addTestReport(req, res);
});
router.get("/test-reports/patient/:patient_id", (req, res) => {
  console.log("🧪 GET /test-reports/patient/:patient_id called");
  healthController.getTestReportsByPatient(req, res);
});

module.exports = router;
