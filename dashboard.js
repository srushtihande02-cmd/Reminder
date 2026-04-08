// ===============================
// GLOBAL VARIABLES
// ===============================
let healthChart = null;
let currentUserRole = null;

// STORAGE (DEPENDENT DATA)
const dailyRecords = [];
const weeklyRecords = [];
const monthlyRecords = [];

// ===============================
// ROLE-BASED VIEW MANAGEMENT
// ===============================
function checkAuth() {
  const user = JSON.parse(sessionStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("currentUser"));
  if (!user) {
    window.location.href = "login.html";
    return null;
  }
  return user;
}

function getCurrentUserRole() {
  const user = checkAuth();
  if (!user) return null;
  
  // Get role from sessionStorage if explicitly set, otherwise use user_type from user object
  const rawRole = sessionStorage.getItem("userRole") || user.user_type;
  let role = normalizeRole(rawRole);
  
  currentUserRole = role;
  console.log("🔑 Current User Role:", role, "User:", user);
  return role;
}

function normalizeRole(role) {
  const value = String(role || "").trim().toLowerCase();
  if (value === "user" || value === "patient" || value === "patient/user") return "Patient";
  if (value === "caretaker") return "Caretaker";
  if (value === "family member" || value === "family" || value === "family_member") return "Family Member";
  return role;
}

function setupRoleBasedView() {
  const role = getCurrentUserRole();
  console.log("📊 Setting up role-based view for:", role);
  
  // Hide all role views first
  hideAllRoleViews();
  
  // Hide all main views
  hideAllViews();
  
  // Show the appropriate role dashboard
  const dashboardView = document.getElementById("dashboardView");
  if (dashboardView) dashboardView.style.display = "block";
  
  if (role === "Patient") {
    const el = document.getElementById("patientView");
    if (el) {
      el.style.display = "block";
      console.log("✅ Patient view displayed");
    }
    setupPatientView();
  } else if (role === "Caretaker") {
    const el = document.getElementById("caretakerDashboardView");
    if (el) {
      el.style.display = "block";
      console.log("✅ Caretaker view displayed");
    }
    setupCaretakerView();
  } else if (role === "Family Member") {
    const el = document.getElementById("familyDashboardView");
    if (el) {
      el.style.display = "block";
      console.log("✅ Family Member view displayed");
    }
    setupFamilyMemberView();
  }
  
  updateSidebarForRole(role);
}

function hideAllRoleViews() {
  const views = ["patientView", "caretakerDashboardView", "familyDashboardView"];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
}

function setupPatientView() {
  const patientView = document.getElementById("patientView");
  const caretakerBtn = document.getElementById("caretakerBtn");
  const familyMemberBtn = document.getElementById("familyMemberBtn");
  const setReminderBtn = document.getElementById("setReminderBtn");
  const healthRecordsBtn = document.getElementById("healthRecordsBtn");
  
  if (patientView) patientView.style.display = "block";
  
  // Patient roles should only have patient-related controls
  if (caretakerBtn) caretakerBtn.style.display = "none";
  if (familyMemberBtn) familyMemberBtn.style.display = "none";
  if (setReminderBtn) setReminderBtn.style.display = "flex";
  if (healthRecordsBtn) healthRecordsBtn.style.display = "flex";
}

function setupCaretakerView() {
  const dashboardBtn = document.getElementById("dashboardBtn");
  const caretakerDashboardView = document.getElementById("caretakerDashboardView");
  const caretakerBtn = document.getElementById("caretakerBtn");
  const familyMemberBtn = document.getElementById("familyMemberBtn");
  const setReminderBtn = document.getElementById("setReminderBtn");
  const healthRecordsBtn = document.getElementById("healthRecordsBtn");
  
  if (caretakerDashboardView) caretakerDashboardView.style.display = "block";
  
  // Caretaker should only see Dashboard, Set Reminder, Health Records
  // (and not the Dashboard button itself, since we auto-load it)
  if (dashboardBtn) dashboardBtn.style.display = "none";
  if (setReminderBtn) setReminderBtn.style.display = "flex";
  if (healthRecordsBtn) healthRecordsBtn.style.display = "flex";
  if (caretakerBtn) caretakerBtn.style.display = "none";
  if (familyMemberBtn) familyMemberBtn.style.display = "none";
}

function setupFamilyMemberView() {
  const familyDashboardView = document.getElementById("familyDashboardView");
  const caretakerBtn = document.getElementById("caretakerBtn");
  const familyMemberBtn = document.getElementById("familyMemberBtn");
  const setReminderBtn = document.getElementById("setReminderBtn");
  const healthRecordsBtn = document.getElementById("healthRecordsBtn");
  
  if (familyDashboardView) familyDashboardView.style.display = "block";
  
  // For family member: show Dashboard, Caretaker (appoint caretaker), and Health Records
  if (caretakerBtn) caretakerBtn.style.display = "flex";
  if (familyMemberBtn) familyMemberBtn.style.display = "none";
  if (setReminderBtn) setReminderBtn.style.display = "none";
  if (healthRecordsBtn) healthRecordsBtn.style.display = "flex";
}

function updateSidebarForRole(role) {
  const dashboardBtn = document.getElementById("dashboardBtn");
  const caretakerBtn = document.getElementById("caretakerBtn");
  const familyMemberBtn = document.getElementById("familyMemberBtn");
  const setReminderBtn = document.getElementById("setReminderBtn");
  const healthRecordsBtn = document.getElementById("healthRecordsBtn");
  
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "Patient") {
    if (dashboardBtn) dashboardBtn.style.display = "flex";
    if (caretakerBtn) caretakerBtn.style.display = "none";
    if (familyMemberBtn) familyMemberBtn.style.display = "none";
    if (setReminderBtn) setReminderBtn.style.display = "flex";
    if (healthRecordsBtn) healthRecordsBtn.style.display = "flex";
  } else if (normalizedRole === "Caretaker") {
    // Auto-load caretaker dashboard; hide the Dashboard button in sidebar
    if (dashboardBtn) dashboardBtn.style.display = "none";
    if (caretakerBtn) caretakerBtn.style.display = "none";
    if (familyMemberBtn) familyMemberBtn.style.display = "none";
    // Caretaker sidebar requirement: only these 3 options
    if (setReminderBtn) setReminderBtn.style.display = "flex";
    if (healthRecordsBtn) healthRecordsBtn.style.display = "flex";
  } else if (normalizedRole === "Family Member") {
    if (dashboardBtn) dashboardBtn.style.display = "flex";
    // Show Caretaker entry so family can appoint caretakers
    if (caretakerBtn) caretakerBtn.style.display = "flex";
    if (familyMemberBtn) familyMemberBtn.style.display = "none";
    if (setReminderBtn) setReminderBtn.style.display = "none";
    if (healthRecordsBtn) healthRecordsBtn.style.display = "flex";
  }
}

function hideAllViews() {
  const views = ["dashboardView", "reminderView", "healthRecordsView"];
  views.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
}

// ===============================
// FETCH AND DISPLAY APPOINTMENTS
// ===============================
function displayAppointments() {
  const list = document.getElementById("appointmentsList");
  if (!list) return;

  fetch("http://localhost:3000/api/appointments")
    .then(res => res.json())
    .catch(() => [])
    .then(backendAppointments => {

      const doctorVisits = JSON.parse(localStorage.getItem("doctorVisits")) || [];
      const allAppointments = [];

      // Backend appointments
      if (Array.isArray(backendAppointments)) {
        backendAppointments.forEach(app => {
          allAppointments.push({
            doctorName: app.doctor_name,
            date: app.appointment_date,
            time: app.appointment_time
          });
        });
      }

      // Local future visits
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      doctorVisits.forEach(visit => {
        const visitDate = new Date(visit.date);
        visitDate.setHours(0, 0, 0, 0);

        if (visitDate >= today) {
          allAppointments.push({
            doctorName: visit.doctorName,
            date: visit.date,
            time: visit.time || "Scheduled",
            reason: visit.reason
          });
        }
      });

      // Sort by date
      allAppointments.sort((a, b) => new Date(a.date) - new Date(b.date));

      if (allAppointments.length === 0) {
        list.innerHTML = "<p>No upcoming appointments.</p>";
        return;
      }

      list.innerHTML = allAppointments.map(app => {
        const dateStr = new Date(app.date).toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric"
        });

        let html = `
          <p style="padding:12px;background:#edf2f7;border-radius:10px;margin-bottom:10px;border-left:4px solid #667eea">
            <strong>👨‍⚕️ ${app.doctorName}</strong><br>
            📅 ${dateStr}
        `;

        if (app.time) {
          html += `<br>⏰ ${formatTime(app.time)}`;
        }

        if (app.reason) {
          html += `<br>ℹ️ ${app.reason}`;
        }

        html += `</p>`;
        return html;
      }).join("");
    });
}

// Time formatter
function formatTime(timeString) {
  if (!timeString.includes(":")) return timeString;

  const [h, m] = timeString.split(":");
  const hour = parseInt(h);
  const ampm = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${m} ${ampm}`;
}

displayAppointments();

// ===============================
// FORMS
// ===============================
function showDailyForm() {
  document.getElementById("healthForm").innerHTML = `
    <label>Mood</label><br>
    <select id="mood">
      <option value="good">Good</option>
      <option value="normal">Normal</option>
      <option value="bad">Bad</option>
    </select><br><br>

    <label>Blood Pressure</label><br>
    <input id="bp" placeholder="120/80"><br><br>

    <label>Sugar Level</label><br>
    <input id="sugar" type="number"><br><br>

    <button onclick="saveDailyData()">Save Daily</button>
  `;
}

function showWeeklyForm() {
  saveWeeklyData();
}

function showMonthlyForm() {
  saveMonthlyData();
}

// ===============================
// DAILY → WEEKLY → MONTHLY LOGIC
// ===============================
function saveDailyData() {
  const mood = document.getElementById("mood").value;
  const score = mood === "good" ? 80 : mood === "normal" ? 60 : 40;

  dailyRecords.push({ date: new Date(), score });

  renderChart(
    "doughnut",
    ["Health", "Remaining"],
    [score, 100 - score],
    "Daily Health"
  );
}

function saveWeeklyData() {
  if (dailyRecords.length < 1) {
    alert("Enter daily data first");
    return;
  }

  const last7 = dailyRecords.slice(-7);
  const avg = Math.round(
    last7.reduce((s, d) => s + d.score, 0) / last7.length
  );

  weeklyRecords.push({ week: weeklyRecords.length + 1, avg });

  renderChart(
    "line",
    weeklyRecords.map(w => `Week ${w.week}`),
    weeklyRecords.map(w => w.avg),
    "Weekly Average"
  );
}

function saveMonthlyData() {
  if (!weeklyRecords.length) {
    alert("Generate weekly data first");
    return;
  }

  const avg = Math.round(
    weeklyRecords.reduce((s, w) => s + w.avg, 0) / weeklyRecords.length
  );

  monthlyRecords.push({ month: monthlyRecords.length + 1, avg });

  renderChart(
    "bar",
    monthlyRecords.map(m => `Month ${m.month}`),
    monthlyRecords.map(m => m.avg),
    "Monthly Summary"
  );
}

// ===============================
// CHART RENDER
// ===============================
function renderChart(type, labels, data, label) {
  const ctx = document.getElementById("healthChart");
  ctx.style.display = "block";

  if (healthChart) healthChart.destroy();

  healthChart = new Chart(ctx, {
    type,
    data: {
      labels,
      datasets: [{
        label,
        data,
        backgroundColor: type === "doughnut"
          ? ["#68d391", "#fc8181"]
          : "#667eea",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

// ===============================
// CHART RENDER
// ===============================
function renderChart(type, labels, data, label) {
  const canvas = document.getElementById("healthChart");
  canvas.style.display = "block";

  if (healthChart) healthChart.destroy();

  healthChart = new Chart(canvas, {
    type: type,
    data: {
      labels: labels,
      datasets: [{
        label: label,
        data: data,
        backgroundColor:
          type === "doughnut"
            ? ["#86EFAC", "#FDA4AF"]
            : "#A5B4FC",
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: type === "doughnut" ? "70%" : undefined
    }
  });
}

// ===============================
// ENHANCED MEDICINE CALENDAR
// ===============================
const calendarEl = document.getElementById("medicineCalendar");
const monthYearEl = document.getElementById("monthYear");
const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const medicineData = {};

let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

const monthNames = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

// ===============================
// GENERATE CALENDAR
// ===============================
function generateCalendar() {
  calendarEl.innerHTML = "";

  // Month + Year title
  monthYearEl.textContent = `${monthNames[currentMonth]} ${currentYear}`;

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const today = new Date();
  const isCurrentMonth =
    today.getMonth() === currentMonth &&
    today.getFullYear() === currentYear;

  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    const emptyDiv = document.createElement("div");
    emptyDiv.className = "day other-month";
    calendarEl.appendChild(emptyDiv);
  }

  // Days
  for (let d = 1; d <= daysInMonth; d++) {
    const key = `${currentYear}-${currentMonth + 1}-${d}`;

    const div = document.createElement("div");
    div.className = "day";
    div.textContent = d;

    if (isCurrentMonth && d === today.getDate()) {
      div.classList.add("today");
    }

    if (medicineData[key] === "taken") {
      div.classList.add("taken");
    } else if (medicineData[key] === "missed") {
      div.classList.add("not-taken");
    }

    div.onclick = () => handleDayClick(key, d);
    calendarEl.appendChild(div);
  }

  // Fill remaining cells
  const totalCells = firstDay + daysInMonth;
  const remainingCells = 7 - (totalCells % 7);

  if (remainingCells < 7) {
    for (let i = 0; i < remainingCells; i++) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "day other-month";
      calendarEl.appendChild(emptyDiv);
    }
  }
}

// ===============================
// DAY CLICK HANDLER
// ===============================
function handleDayClick(key, day) {
  const dateStr = `${monthNames[currentMonth]} ${day}, ${currentYear}`;
  const currentStatus = medicineData[key];

  let message = `Medicine status for ${dateStr}:\n\n`;

  if (currentStatus === "taken") {
    message += "Currently: ✓ Taken\n\n";
  } else if (currentStatus === "missed") {
    message += "Currently: ✗ Missed\n\n";
  } else {
    message += "No status recorded\n\n";
  }

  message += "Click OK for 'Taken'\nClick Cancel for 'Missed'";

  const action = confirm(message);

  medicineData[key] = action ? "taken" : "missed";
  generateCalendar();
  
  // Save medicine status to backend
  saveMedicineStatus(key, action);
}

// Save medicine status to backend
function saveMedicineStatus(dateKey, taken) {
  const parts = dateKey.split('-');
  const yyyy = parts[0];
  const mm = String(parts[1]).padStart(2, "0");
  const dd = String(parts[2]).padStart(2, "0");
  const dateStr = `${yyyy}-${mm}-${dd}`;
  
  const user = JSON.parse(sessionStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("currentUser"));
  const patientId = user ? user.id : null;
  // First get all tasks for this date
  const apiUrl = patientId ? `http://localhost:3000/api/tasks/date/${dateStr}?patient_id=${patientId}` : `http://localhost:3000/api/tasks/date/${dateStr}`;
  console.log("Fetching tasks from:", apiUrl);
  
  const medLogUrl = `http://localhost:3000/api/tasks/medicine-log`;

  return fetch(apiUrl)
    .then(res => res.json())
    .then(tasks => {
      console.log("Tasks found for date:", tasks);
      if (!tasks || !tasks.length) {
        console.log("No tasks found for this date");
        return;
      }

      // Log medicine for each task on this date
      const medicineTasks = tasks.filter(task => String(task.type) === "Medicine");
      const promises = medicineTasks.map(task => {
        console.log("Logging medicine for task:", task.id);
        return fetch(medLogUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            task_id: task.id,
            date: dateStr,
            taken: taken ? "yes" : "no",
            marked_by: user?.id
          })
        })
          .then(res => res.json())
          .then(data => {
            console.log("✅ Medicine logged:", data);
            return data;
          });
      });

      return Promise.all(promises);
    })
    .catch(err => {
      console.error("❌ Error saving medicine status:", err);
      // Don't block UI; just resolve without throwing
    });
}

function getLocalMedicineStatus(dateStr) {
  try {
    return localStorage.getItem(`medicine_status_${dateStr}`); // "taken" | "missed" | null
  } catch {
    return null;
  }
}

function setLocalMedicineStatus(dateStr, status) {
  try {
    if (!status) localStorage.removeItem(`medicine_status_${dateStr}`);
    else localStorage.setItem(`medicine_status_${dateStr}`, status);
  } catch {
    // ignore
  }
}

// ===============================
// APPOINTMENTS MANAGEMENT
// ===============================
function fetchUpcomingAppointments() {
  fetch("/api/appointments/upcoming")
    .then(res => res.json())
    .then(appointments => {
      displayAppointmentsInAll(appointments);
    })
    .catch(err => console.error("Error fetching appointments:", err));
}

function displayAppointmentsInAll(appointments) {
  // Display in patient view
  const patientAppointmentsEl = document.getElementById("appointmentsList");
  if (patientAppointmentsEl) {
    if (appointments && appointments.length > 0) {
      patientAppointmentsEl.innerHTML = appointments.map(apt => `
        <div style="background: #f7fafc; padding: 16px; border-radius: 12px; margin-bottom: 12px; border-left: 4px solid #667eea;">
          <div style="display: flex; justify-content: space-between; align-items: start;">
            <div>
              <h4 style="margin: 0 0 8px 0; color: #2d3748;">${apt.title}</h4>
              <p style="margin: 0 0 6px 0; color: #718096; font-size: 13px;">
                <i class="fas fa-calendar"></i> ${new Date(apt.date).toLocaleDateString()}
              </p>
              <p style="margin: 0; color: #718096; font-size: 13px;">
                <i class="fas fa-clock"></i> ${apt.time}
              </p>
              ${apt.doctor_name ? `<p style="margin: 4px 0 0 0; color: #718096; font-size: 13px;"><i class="fas fa-user-md"></i> ${apt.doctor_name}</p>` : ''}
            </div>
          </div>
        </div>
      `).join("");
    } else {
      patientAppointmentsEl.innerHTML = '<p style="color: #718096; text-align: center;">No upcoming appointments.</p>';
    }
  }

  // Display in caretaker view
  const caretakerAppointmentsEl = document.getElementById("caretakerAppointments");
  if (caretakerAppointmentsEl) {
    if (appointments && appointments.length > 0) {
      caretakerAppointmentsEl.innerHTML = appointments.map(apt => `
        <div style="background: #f7fafc; padding: 16px; border-radius: 12px; margin-bottom: 12px; border-left: 4px solid #667eea;">
          <div style="display: flex; justify-content: space-between; align-items: start;">
            <div>
              <h4 style="margin: 0 0 8px 0; color: #2d3748;">${apt.title}</h4>
              <p style="margin: 0 0 6px 0; color: #718096; font-size: 13px;">
                <i class="fas fa-calendar"></i> ${new Date(apt.date).toLocaleDateString()}
              </p>
              <p style="margin: 0; color: #718096; font-size: 13px;">
                <i class="fas fa-clock"></i> ${apt.time}
              </p>
              ${apt.doctor_name ? `<p style="margin: 4px 0 0 0; color: #718096; font-size: 13px;"><i class="fas fa-user-md"></i> ${apt.doctor_name}</p>` : ''}
            </div>
          </div>
        </div>
      `).join("");
    } else {
      caretakerAppointmentsEl.innerHTML = '<p style="color: #718096; text-align: center;">No upcoming appointments.</p>';
    }
  }

  // Display in family member view
  const familyAppointmentsEl = document.getElementById("familyAppointments");
  if (familyAppointmentsEl) {
    if (appointments && appointments.length > 0) {
      familyAppointmentsEl.innerHTML = appointments.map(apt => `
        <div style="background: #f7fafc; padding: 16px; border-radius: 12px; margin-bottom: 12px; border-left: 4px solid #667eea;">
          <div style="display: flex; justify-content: space-between; align-items: start;">
            <div>
              <h4 style="margin: 0 0 8px 0; color: #2d3748;">${apt.title}</h4>
              <p style="margin: 0 0 6px 0; color: #718096; font-size: 13px;">
                <i class="fas fa-calendar"></i> ${new Date(apt.date).toLocaleDateString()}
              </p>
              <p style="margin: 0; color: #718096; font-size: 13px;">
                <i class="fas fa-clock"></i> ${apt.time}
              </p>
              ${apt.doctor_name ? `<p style="margin: 4px 0 0 0; color: #718096; font-size: 13px;"><i class="fas fa-user-md"></i> ${apt.doctor_name}</p>` : ''}
            </div>
          </div>
        </div>
      `).join("");
    } else {
      familyAppointmentsEl.innerHTML = '<p style="color: #718096; text-align: center;">No upcoming appointments.</p>';
    }
  }
}

// ===============================
// MEDICINE CALENDAR WITH CLICK FUNCTIONALITY
// ===============================
function generateMedicineCalendarWithClick(calendarSelector, monthYearSelector) {
  const calendarEl = document.querySelector(calendarSelector);
  const monthYearEl = document.querySelector(monthYearSelector);
  
  if (!calendarEl || !monthYearEl) return;
  
  let currentMonth = new Date().getMonth();
  let currentYear = new Date().getFullYear();
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  
  async function renderCalendar() {
    calendarEl.innerHTML = "";
    monthYearEl.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    const isCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;

    // Fetch medicine logs once per month render
    const user = JSON.parse(sessionStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("currentUser"));
    const patientId = user ? user.id : null;
    const url = patientId
      ? `http://localhost:3000/api/tasks/medicine-logs/month/${currentYear}/${String(currentMonth + 1).padStart(2, "0")}?patient_id=${patientId}`
      : `http://localhost:3000/api/tasks/medicine-logs/month/${currentYear}/${String(currentMonth + 1).padStart(2, "0")}`;

    let logs = [];
    try {
      const res = await fetch(url);
      logs = await res.json();
      if (!Array.isArray(logs)) logs = [];
    } catch {
      logs = [];
    }

    // Build a quick status map: dateStr -> taken/missed
    const statusByDate = {};
    for (const log of logs) {
      if (!log?.date) continue;
      if (!statusByDate[log.date]) statusByDate[log.date] = [];
      statusByDate[log.date].push(log);
    }

    // Empty cells
    for (let i = 0; i < firstDay; i++) {
      const emptyDiv = document.createElement("div");
      emptyDiv.className = "day other-month";
      calendarEl.appendChild(emptyDiv);
    }

    // Days
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const div = document.createElement("div");
      div.className = "day";
      div.textContent = d;
      div.style.cursor = "pointer";

      if (isCurrentMonth && d === today.getDate()) {
        div.classList.add("today");
      }

      // Apply saved color (only up to today)
      if (dateStr <= todayStr) {
        const logsForDate = statusByDate[dateStr] || [];
        if (logsForDate.length) {
          const allTaken = logsForDate.every(l => l.taken === "yes");
          div.classList.add(allTaken ? "taken" : "not-taken");
        } else {
          // Fallback to local storage (works even when no task exists for that date)
          const local = getLocalMedicineStatus(dateStr);
          if (local === "taken") div.classList.add("taken");
          if (local === "missed") div.classList.add("not-taken");
        }
      }

      div.onclick = async () => {
        if (dateStr > todayStr) {
          alert("You can mark medicine status only up to today.");
          return;
        }

        const action = confirm(
          `Mark medicine for ${new Date(dateStr).toLocaleDateString()}?\nOK = Taken\nCancel = Missed`
        );

        // Immediate UI feedback: OK -> green, Cancel -> red
        div.classList.remove("taken", "not-taken");
        div.classList.add(action ? "taken" : "not-taken");
        setLocalMedicineStatus(dateStr, action ? "taken" : "missed");

        await saveMedicineStatus(dateStr, action);
        // Re-render to ensure it matches backend saved state
        renderCalendar();
      };

      calendarEl.appendChild(div);
    }

    // Remaining cells
    const totalCells = firstDay + daysInMonth;
    const remainingCells = 7 - (totalCells % 7);
    if (remainingCells < 7) {
      for (let i = 0; i < remainingCells; i++) {
        const emptyDiv = document.createElement("div");
        emptyDiv.className = "day other-month";
        calendarEl.appendChild(emptyDiv);
      }
    }
  }

  renderCalendar();
  
  // Month navigation
  const prevBtn = document.querySelector(monthYearSelector).parentElement.querySelector('[title="Previous Month"]');
  const nextBtn = document.querySelector(monthYearSelector).parentElement.querySelector('[title="Next Month"]');
  
  if (prevBtn) {
    prevBtn.onclick = () => {
      currentMonth--;
      if (currentMonth < 0) { currentMonth = 11; currentYear--; }
      renderCalendar();
    };
  }
  
  if (nextBtn) {
    nextBtn.onclick = () => {
      currentMonth++;
      if (currentMonth > 11) { currentMonth = 0; currentYear++; }
      renderCalendar();
    };
  }
}

// ===============================
// MONTH NAVIGATION
// ===============================
function changeMonth(direction) {
  if (direction === "prev") {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
  } else {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
  }
  generateCalendar();
}

// NOTE: The Patient medicine calendar uses the backend-driven
// `generateMedicineCalendarWithClick()` implementation (not the enhanced one).
// So we do not attach month navigation handlers for the enhanced calendar.

// ===============================
// INITIAL LOAD
// ===============================
// generateCalendar(); // disabled: using backend-driven medicine calendar

// ===============================
// REMINDER FUNCTIONALITY
// ===============================
let reminders = JSON.parse(localStorage.getItem("medicineReminders")) || [];
let notificationCheckInterval = null;

// ===============================
// NOTIFICATION PERMISSION
// ===============================
function requestNotificationPermission() {
  if (!("Notification" in window)) {
    updateNotificationStatus();
    return;
  }

  if (Notification.permission === "default") {
    Notification.requestPermission().then(() => {
      updateNotificationStatus();
    });
  } else {
    updateNotificationStatus();
  }
}

function updateNotificationStatus() {
  const statusEl = document.getElementById("notificationStatus");
  if (!statusEl) return;

  if (!("Notification" in window)) {
    statusEl.innerHTML = "❌ Not supported";
    statusEl.style.color = "#e53e3e";
    return;
  }

  if (Notification.permission === "granted") {
    statusEl.innerHTML = "✅ Enabled";
    statusEl.style.color = "#48bb78";
  } else if (Notification.permission === "denied") {
    statusEl.innerHTML = "🚫 Blocked";
    statusEl.style.color = "#e53e3e";
  } else {
    statusEl.innerHTML = "⚠ Click to enable";
    statusEl.style.color = "#f6ad55";
    statusEl.style.cursor = "pointer";
    statusEl.onclick = requestNotificationPermission;
  }
}

// ===============================
// VIEW SWITCHING
// ===============================
function showDashboard() {
  console.log("📊 showDashboard() called");
  
  // Hide other main views
  hideAllViews();
  document.getElementById("dashboardView").style.display = "block";
  
  // Show appropriate role view and load its data
  const role = getCurrentUserRole();
  console.log("🎯 Showing dashboard for role:", role);
  hideAllRoleViews();
  
  if (role === "Patient") {
    const el = document.getElementById("patientView");
    if (el) {
      el.style.display = "block";
      console.log("✅ Patient view displayed");
      // Load patient dashboard data
      loadPatientDashboard();
    }
    // Setup sidebar for patient
    setupPatientView();
  } else if (role === "Caretaker") {
    const el = document.getElementById("caretakerDashboardView");
    if (el) {
      el.style.display = "block";
      console.log("✅ Caretaker view displayed");
      // Load caretaker dashboard data
      loadCaretakerDashboard();
    }
    // Setup sidebar for caretaker
    setupCaretakerView();
  } else if (role === "Family Member") {
    const el = document.getElementById("familyDashboardView");
    if (el) {
      el.style.display = "block";
      console.log("✅ Family Member view displayed");
      // Load family dashboard data
      loadFamilyDashboard();
    }
    // Setup sidebar for family member
    setupFamilyMemberView();
  }
  
  updateSidebarActive("dashboard");
}

function showReminderForm() {
  // Ensure only reminder UI is visible
  hideAllRoleViews();
  hideAllViews();
  document.getElementById("reminderView").style.display = "block";
  updateSidebarActive("reminder");
  displayActiveReminders();
}

function updateSidebarActive(active) {
  document.querySelectorAll(".sidebar div").forEach(el =>
    el.classList.remove("active")
  );

  if (active === "dashboard") {
    document.getElementById("dashboardBtn")?.classList.add("active");
  }
  if (active === "reminder") {
    document.getElementById("setReminderBtn")?.classList.add("active");
  }
}

// ===============================
// FORM HELPERS
// ===============================
function updateTaskTypeLabel() {
  const taskType = document.querySelector("input[name='taskType']:checked")?.value;
  const titleLabel = document.getElementById("titleLabel");
  const titleInput = document.getElementById("taskTitle");

  if (!taskType) return;

  const map = {
    Medicine: ["💊 Medicine Name", "Enter medicine name"],
    Exercise: ["🏃 Exercise Name", "Walk / Yoga"],
    "Check BP": ["❤️ Task Name", "Check Blood Pressure"]
  };

  titleLabel.innerHTML = map[taskType][0];
  titleInput.placeholder = map[taskType][1];
}

function updateTimeInput() {
  const period = document.getElementById("timePeriod").value;
  const timeInput = document.getElementById("taskTime");

  if (period === "morning") timeInput.value = "09:00";
  if (period === "evening") timeInput.value = "18:00";
}

// ===============================
// CREATE REMINDER (BACKEND)
// ===============================
async function handleTaskSubmit(event) {
  event.preventDefault();
  const user = checkAuth();
  if (!user) return;

  const patientIdEl = document.getElementById("patientId");

  const payload = {
    title: document.getElementById("taskTitle").value.trim(),
    type: document.querySelector("input[name='taskType']:checked")?.value,
    time: document.getElementById("taskTime").value,
    date: document.getElementById("taskDate").value,
    frequency: document.getElementById("taskFrequency").value,
    // patientId is optional; input is currently commented out in HTML.
    patient_id: patientIdEl ? (patientIdEl.value || null) : null,
    created_by: user.id
  };

  if (!payload.title || !payload.time || !payload.date) {
    alert("Please fill all required fields");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error("Failed");

    alert(`Reminder set: ${payload.title} at ${payload.time}`);
    document.getElementById("reminderForm").reset();
    displayActiveReminders();

    // If the current user is a caretaker, refresh caretaker dashboard widgets
    try {
      const role = currentUserRole || getCurrentUserRole();
      if (role === "Caretaker") {
        // Refresh lists shown on caretaker dashboard so the new reminder appears
        loadTodaysTasks();
        loadMedicineChecklist();
        loadCaretakerAlerts();
        loadCaretakerAppointments();
      }
    } catch (e) {
      console.warn("Could not refresh caretaker dashboard after creating reminder", e);
    }

  } catch (err) {
    alert("Server error. Check backend.");
  }
}

// ===============================
// CARETAKER STATUS MANAGEMENT
// ===============================
async function handleCaretakerStatusSubmit(event) {
  event.preventDefault();
  console.log("📋 Submitting caretaker daily status...");

  const user = JSON.parse(sessionStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("currentUser"));
  if (!user || !user.id) {
    alert("Please log in to save status.");
    return;
  }

  const attendance = document.querySelector('input[name="attendance"]:checked')?.value;
  const healthStatus = document.getElementById("healthStatus").value;
  const tasksCompleted = parseInt(document.getElementById("tasksCompleted").value) || 0;
  const tasksPending = parseInt(document.getElementById("tasksPending").value) || 0;
  const notes = document.getElementById("statusNotes").value.trim();

  if (!attendance) {
    alert("Please mark your attendance.");
    return;
  }

  try {
    // Save attendance
    const today = new Date().toISOString().split("T")[0];
    const attendanceRes = await fetch("http://localhost:3000/api/messages/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caretaker_id: user.id,
        attendance_date: today,
        is_present: attendance
      })
    });

    // Save status
    const statusRes = await fetch("http://localhost:3000/api/messages/caretaker-status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caretaker_id: user.id,
        patient_health_status: healthStatus,
        tasks_completed: tasksCompleted,
        tasks_pending: tasksPending,
        notes: notes || null
      })
    });

    if (attendanceRes.ok && statusRes.ok) {
      console.log("✅ Status saved successfully");
      showNotification("✅ Daily status saved successfully!");
      
      // Clear form
      document.getElementById("caretakerStatusForm").reset();
      
      // Log activity for family to see (includes notes + stats)
      logActivity(
        user.id,
        "daily_status_update",
        `Attendance: ${attendance === 'yes' ? 'present' : 'absent'} | Health: ${healthStatus} | Completed: ${tasksCompleted} | Pending: ${tasksPending}${notes ? ` | Notes: ${notes}` : ""}`,
        null
      );
    } else {
      alert("Error saving status. Please try again.");
    }
  } catch (err) {
    console.error("❌ Error submitting status:", err);
    alert("Server error. Check backend.");
  }
}

// Log activity to be shown on family dashboard
function logActivity(userId, actionType, actionDescription, taskId) {
  fetch("http://localhost:3000/api/messages/activities", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: userId,
      action_type: actionType,
      action_description: actionDescription,
      related_task_id: taskId
    })
  }).catch(err => console.error("Error logging activity:", err));
}

// ===============================
// DISPLAY ACTIVE REMINDERS
// ===============================
async function displayActiveReminders() {
  const list = document.getElementById("activeRemindersList");
  if (!list) return;

  list.innerHTML = "Loading...";

  try {
    const res = await fetch("http://localhost:3000/api/tasks");
    const tasks = await res.json();

    if (!tasks.length) {
      list.innerHTML = "No reminders";
      return;
    }

    list.innerHTML = tasks.map(t => `
      <div class="reminder-item">
        <strong>${t.title}</strong><br>
        ⏰ ${formatTime(t.time)} | 📅 ${t.date}
        <button onclick="deleteReminder(${t.id})">Delete</button>
      </div>
    `).join("");

  } catch {
    list.innerHTML = "Backend not running";
  }
}

// ===============================
// DELETE REMINDER
// ===============================
async function deleteReminder(id) {
  if (!confirm("Delete reminder?")) return;

  await fetch(`http://localhost:3000/api/tasks/${id}`, { method: "DELETE" });
  displayActiveReminders();
}

// ===============================
// NOTIFICATION CHECKER
// ===============================
function minutesSinceMidnight(date) {
  return date.getHours() * 60 + date.getMinutes();
}

function parseTimeToMinutes(hhmm) {
  if (!hhmm) return null;

  // Common backend formats:
  // - "09:00"
  // - "09:00:00"
  // - ISO datetime: "2026-03-27T09:00:00.000Z"
  if (typeof hhmm === "string") {
    const s = hhmm.trim();

    // ISO datetime
    if (s.includes("T")) {
      const d = new Date(s);
      if (!Number.isNaN(d.getTime())) return minutesSinceMidnight(d);
    }

    // HH:MM(:SS)
    const parts = s.split(":");
    if (parts.length >= 2) {
      const h = Number(parts[0]);
      const m = Number(parts[1]);
      if (Number.isFinite(h) && Number.isFinite(m)) return h * 60 + m;
    }
  }

  return null;
}

function toISODate(date) {
  if (!date) return null;

  // If it's already YYYY-MM-DD, keep it as-is (avoids timezone shifting).
  if (typeof date === "string") {
    const s = date.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  }

  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function sameOrAfterDate(aISO, bISO) {
  // ISO date strings compare lexicographically
  return aISO && bISO && aISO >= bISO;
}

function shouldNotifyForTaskToday(task, now) {
  const todayISO = toISODate(now);
  const startISO = toISODate(task.date);
  if (!todayISO || !startISO) return false;

  // Not started yet
  if (!sameOrAfterDate(todayISO, startISO)) return false;

  const freq = String(task.frequency || "daily").toLowerCase();
  if (freq === "daily") return true;

  if (freq === "weekly") {
    const [y, mo, d] = startISO.split("-").map(Number);
    const startDow = new Date(y, mo - 1, d).getDay();
    return now.getDay() === startDow;
  }

  // Unknown frequency: treat as one-time on the start date
  return todayISO === startISO;
}

function sendTaskNotification(task) {
  const type = String(task.type || "").toLowerCase();
  const title = String(task.title || "Reminder").trim();

  const heading =
    type === "medicine" ? "Medicine Reminder" :
    type === "exercise" ? "Walk Reminder" :
    "Reminder";

  const body =
    type === "medicine" ? `It's time for medicine: ${title}` :
    type === "exercise" ? `It's time for walk: ${title}` :
    `It's time: ${title}`;

  // Always show an in-app popup so users still see it even if
  // browser notifications are blocked/disabled.
  showNotification(type === "medicine" ? `It's time for medicine: ${title}` :
    type === "exercise" ? `It's time for walk: ${title}` :
    `It's time: ${title}`);

  // Also try native browser notifications when available.
  try {
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      new Notification(heading, { body });
    }
  } catch (e) {
    // Ignore; in-app notification already shown
  }
}

async function checkAndSendBackendNotifications() {
  if (!("fetch" in window)) return;

  const now = new Date();
  const nowMins = minutesSinceMidnight(now);
  const todayISO = toISODate(now);

  try {
    const res = await fetch("http://localhost:3000/api/tasks");
    const tasks = await res.json();
    if (!Array.isArray(tasks) || !tasks.length) return;

    for (const t of tasks) {
      const taskTimeMins = parseTimeToMinutes(t.time);
      if (taskTimeMins == null) continue;

      // Fire when current minute matches task minute
      if (taskTimeMins !== nowMins) continue;

      if (!shouldNotifyForTaskToday(t, now)) continue;

      // Prevent repeated notifications for the same occurrence
      const key = `notified_task_${t.id || t.title}_${todayISO}_${t.time}`;
      if (localStorage.getItem(key) === "1") continue;

      sendTaskNotification(t);
      localStorage.setItem(key, "1");
    }
  } catch (e) {
    // Backend not running or blocked; don't spam console
  }
}

function startNotificationChecking() {
  if (notificationCheckInterval) return;
  // Run immediately, then frequently (more reliable)
  checkAndSendBackendNotifications();
  notificationCheckInterval = setInterval(checkAndSendBackendNotifications, 10000);
}

function cleanupOldNotificationFlags() {
  Object.keys(localStorage)
    .filter(k => k.startsWith("notified_"))
    .forEach(k => localStorage.removeItem(k));
}

// ===============================
// CARETAKER FUNCTIONALITY
// ===============================
let caretakers = JSON.parse(localStorage.getItem("caretakers")) || [];

function showCaretakerView() {
  const role = getCurrentUserRole();

  // If a Caretaker is logged in, open the caretaker management view
  if (role === "Caretaker") {
    hideAllViews();
    const caretakerView = document.getElementById("caretakerView");

    if (!caretakerView) {
      console.error("caretakerView element not found");
      return;
    }

    caretakerView.style.display = "block";
    updateSidebarActive("caretaker");
    displayCaretakers();
    return;
  }

  // If a Family Member is logged in, use the Caretaker sidebar item
  // to focus the "Appoint Caretaker" section inside the family dashboard.
  if (role === "Family Member") {
    hideAllViews();
    const familyView = document.getElementById("familyMemberView");
    if (familyView) {
      familyView.style.display = "block";
      updateSidebarActive("family");
      // Ensure family dashboard content is initialized
      loadFamilyDashboard();

      // Scroll to the appoint caretaker form if present
      const appointSection = document.getElementById("appointCaretakerForm") || document.getElementById("caretakerActivities");
      if (appointSection && typeof appointSection.scrollIntoView === "function") {
        appointSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
    return;
  }

  console.warn("Access blocked: unsupported role tried to open Caretaker view", role);
}

function handleCaretakerSubmit(event) {
  event.preventDefault();

  const caretaker = {
    id: Date.now(),
    name: document.getElementById("caretakerName").value.trim(),
    relation: document.getElementById("caretakerRelation").value,
    phone: document.getElementById("caretakerPhone").value.trim(),
    email: document.getElementById("caretakerEmail").value.trim(),
    status: "Active",
    createdAt: new Date().toISOString()
  };

  caretakers.push(caretaker);
  localStorage.setItem("caretakers", JSON.stringify(caretakers));

  alert(`Caretaker ${caretaker.name} added successfully!`);
  document.getElementById("caretakerForm").reset();
  displayCaretakers();
}

function displayCaretakers() {
  const list = document.getElementById("caretakerList");

  if (!caretakers.length) {
    list.innerHTML = `
      <p style="color:#718096;text-align:center;padding:20px;">
        No caretakers added yet.
      </p>`;
    return;
  }

  list.innerHTML = caretakers.map(caretaker => `
    <div class="caretaker-item">
      <h3>👩‍⚕️ ${caretaker.name}</h3>
      <p>Relation: ${caretaker.relation}</p>
      <p>Phone: ${caretaker.phone}</p>
      ${caretaker.email ? `<p>Email: ${caretaker.email}</p>` : ""}
      <p>Status:
        <span class="status-badge ${caretaker.status === "Active" ? "status-active" : "status-inactive"}">
          ${caretaker.status}
        </span>
      </p>

      <p style="margin-top:10px;">
        ✔ Can mark medicine &nbsp;&nbsp;
        ✔ View health status &nbsp;&nbsp;
        ✔ Receive alerts
      </p>

      <button onclick="deleteCaretaker(${caretaker.id})" class="delete-reminder-btn">
        Remove
      </button>
    </div>
  `).join("");
}

function deleteCaretaker(id) {
  if (!confirm("Are you sure you want to remove this caretaker?")) return;

  caretakers = caretakers.filter(c => c.id !== id);
  localStorage.setItem("caretakers", JSON.stringify(caretakers));
  displayCaretakers();
}
// ===============================
// FAMILY MEMBER FUNCTIONALITY
// ===============================
let familyMembers = JSON.parse(localStorage.getItem("familyMembers")) || [];

function showFamilyMemberView() {
  hideAllViews();
  const familyView = document.getElementById("familyMemberView");

  if (!familyView) {
    console.error("familyMemberView element not found");
    return;
  }

  familyView.style.display = "block";
  updateSidebarActive("family");
  displayFamilyMembers();
  displayHealthSummary();
  loadFamilyDashboard();
}

function handleFamilyMemberSubmit(event) {
  event.preventDefault();

  const familyMember = {
    id: Date.now(),
    name: document.getElementById("familyName").value.trim(),
    relation: document.getElementById("familyRelation").value,
    location: document.getElementById("familyLocation").value.trim(),
    accessLevel: "Read-only",
    lastLogin: new Date().toLocaleDateString(),
    createdAt: new Date().toISOString()
  };

  familyMembers.push(familyMember);
  localStorage.setItem("familyMembers", JSON.stringify(familyMembers));

  alert(`Family member ${familyMember.name} added successfully!`);
  document.getElementById("familyMemberForm").reset();
  displayFamilyMembers();
}

function displayFamilyMembers() {
  const list = document.getElementById("familyMemberList");

  if (!familyMembers.length) {
    list.innerHTML = `
      <p style="color:#718096;text-align:center;padding:20px;">
        No family members added yet.
      </p>`;
    return;
  }

  list.innerHTML = familyMembers.map(member => `
    <div class="family-item">
      <h3>👤 ${member.name}</h3>
      <p>Relation: ${member.relation}</p>
      ${member.location ? `<p>📍 ${member.location}</p>` : ""}
      <p>Access: ${member.accessLevel}</p>
      <p>Last Login: ${member.lastLogin}</p>

      <p style="margin-top:10px;color:#48bb78;">
        ✔ View health reports &nbsp;&nbsp;
        ✔ View appointments &nbsp;&nbsp;
        ❌ Cannot edit data
      </p>

      <button onclick="deleteFamilyMember(${member.id})" class="delete-reminder-btn">
        Remove
      </button>
    </div>
  `).join("");
}

function deleteFamilyMember(id) {
  if (!confirm("Are you sure you want to remove this family member?")) return;

  familyMembers = familyMembers.filter(f => f.id !== id);
  localStorage.setItem("familyMembers", JSON.stringify(familyMembers));
  displayFamilyMembers();
}
function displayHealthSummary() {
  const summary = document.getElementById("healthSummary");
  if (!summary) return;

  summary.innerHTML = `
    <div style="
      background: linear-gradient(135deg,#f7fafc,#edf2f7);
      border-radius:12px;
      padding:20px;
    ">
      <p style="color:#718096;margin-bottom:12px;">
        Health summary (last 7 days)
      </p>
      <p style="font-weight:500;">
        📊 View health status, appointments, and medicine calendar from Dashboard
      </p>
      <p style="color:#718096;font-size:13px;">
        Family members have read-only access.
      </p>
    </div>
  `;
}
// ===============================
// HEALTH RECORDS STORAGE
// ===============================
let doctorVisits = JSON.parse(localStorage.getItem("doctorVisits")) || [];
let prescriptions = JSON.parse(localStorage.getItem("prescriptions")) || [];
let testReports = JSON.parse(localStorage.getItem("testReports")) || [];

// Backward compatibility: handle older localStorage formats
if (!Array.isArray(prescriptions)) prescriptions = [];
if (!Array.isArray(testReports)) testReports = [];
function showHealthRecordsView() {
  hideAllViews();
  const view = document.getElementById("healthRecordsView");

  if (!view) {
    console.error("healthRecordsView not found");
    return;
  }

  view.style.display = "block";
  updateSidebarActive("records");
  displayAllRecords();
}

function showRecordTab(tabName, btn) {
  document.querySelectorAll(".record-tab-content").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".record-tab").forEach(b => b.classList.remove("active"));

  document.getElementById(`${tabName}Tab`).classList.add("active");
  btn.classList.add("active");
}
function handleDoctorVisitSubmit(e) {
  e.preventDefault();

  const visitDateEl = document.getElementById('visitDate');
  const visitTimeEl = document.getElementById('visitTime');
  const doctorNameEl = document.getElementById('doctorName');
  const visitReasonEl = document.getElementById('visitReason');
  const visitNotesEl = document.getElementById('visitNotes');
  const doctorVisitFormEl = document.getElementById('doctorVisitForm');

  if (!visitDateEl || !doctorNameEl || !visitReasonEl) {
    alert("Error: Form fields not found");
    return;
  }

  const visit = {
    id: Date.now(),
    date: visitDateEl.value,
    time: visitTimeEl.value || null,
    doctorName: doctorNameEl.value.trim(),
    reason: visitReasonEl.value.trim(),
    notes: visitNotesEl.value.trim(),
    createdAt: new Date().toISOString()
  };

  doctorVisits.push(visit);
  localStorage.setItem("doctorVisits", JSON.stringify(doctorVisits));

  // Also save to backend appointments table
  fetch("http://localhost:3000/api/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      doctor_name: visit.doctorName,
      appointment_date: visit.date,
      appointment_time: visit.time || "Not specified",
      reason: visit.reason
    })
  }).then(res => {
    if (!res.ok) console.error("Backend error:", res.status);
    else console.log("Appointment saved to backend");
  }).catch(err => {
    console.log("Backend not available, appointment saved locally:", err);
  });

  alert("Doctor visit recorded successfully!");
  if (doctorVisitFormEl) doctorVisitFormEl.reset();

  displayDoctorVisits();
  displayHealthTimeline();
  displayAppointments();
  displayAppointmentsForElement("familyAppointments");
}

function displayDoctorVisits() {
  const list = document.getElementById("doctorVisitsList");

  if (!doctorVisits.length) {
    list.innerHTML = `<p>No doctor visits recorded.</p>`;
    return;
  }

  list.innerHTML = doctorVisits
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .map(v => `
      <div class="record-item">
        <h4>👨‍⚕️ ${v.doctorName}</h4>
        <p>📅 ${new Date(v.date).toLocaleDateString()}</p>
        ${v.time ? `<p>⏰ ${v.time}</p>` : ""}
        <p>❓ ${v.reason}</p>
        ${v.notes ? `<p>📝 ${v.notes}</p>` : ""}
        <button onclick="deleteDoctorVisit(${v.id})">Delete</button>
      </div>
    `).join("");
}

function deleteDoctorVisit(id) {
  if (!confirm("Delete this visit?")) return;

  doctorVisits = doctorVisits.filter(v => v.id !== id);
  localStorage.setItem("doctorVisits", JSON.stringify(doctorVisits));

  displayDoctorVisits();
  displayHealthTimeline();
  displayAppointments();
  displayAppointmentsForElement("familyAppointments");
}
function handlePrescriptionSubmit(e) {
  e.preventDefault();

  const p = {
    id: Date.now(),
    medicineName: prescriptionMedicine.value.trim(),
    dosage: prescriptionDosage.value.trim(),
    duration: prescriptionDuration.value.trim(),
    doctor: prescriptionDoctor.value.trim(),
    createdAt: new Date().toISOString()
  };

  prescriptions.push(p);
  localStorage.setItem("prescriptions", JSON.stringify(prescriptions));

  alert("Prescription added");
  prescriptionForm.reset();

  displayPrescriptions();
  // Update patient dashboard section if visible
  displayPatientPrescriptions();
  displayHealthTimeline();
}

function displayPrescriptions() {
  const list = document.getElementById("prescriptionsList");

  if (!prescriptions.length) {
    list.innerHTML = `<p>No prescriptions recorded.</p>`;
    return;
  }

  list.innerHTML = prescriptions.map(p => `
    <div class="record-item">
      <h4>💊 ${p.medicineName}</h4>
      <p>Dosage: ${p.dosage}</p>
      <p>Duration: ${p.duration}</p>
      <p>Doctor: ${p.doctor}</p>
      <button onclick="deletePrescription(${p.id})">Delete</button>
    </div>
  `).join("");
}

function deletePrescription(id) {
  if (!confirm("Delete this prescription?")) return;

  prescriptions = prescriptions.filter(p => p.id !== id);
  localStorage.setItem("prescriptions", JSON.stringify(prescriptions));

  displayPrescriptions();
  displayHealthTimeline();
}
function handleTestReportSubmit(e) {
  e.preventDefault();

  const t = {
    id: Date.now(),
    date: testDate.value,
    testType: testType.value,
    result: testResult.value.trim(),
    notes: testNotes.value.trim()
  };

  testReports.push(t);
  localStorage.setItem("testReports", JSON.stringify(testReports));

  alert("Test report saved");
  testReportForm.reset();

  displayTestReports();
  // Update patient dashboard section if visible
  displayPatientTestReports();
  displayHealthTimeline();
}

function displayTestReports() {
  const list = document.getElementById("testReportsList");

  if (!testReports.length) {
    list.innerHTML = `<p>No test reports recorded.</p>`;
    return;
  }

  list.innerHTML = testReports.map(t => `
    <div class="record-item">
      <h4>🧪 ${t.testType}</h4>
      <p>📅 ${new Date(t.date).toLocaleDateString()}</p>
      <p>Result: ${t.result}</p>
      ${t.notes ? `<p>Notes: ${t.notes}</p>` : ""}
      <button onclick="deleteTestReport(${t.id})">Delete</button>
    </div>
  `).join("");
}

function displayPatientPrescriptions() {
  const list = document.getElementById("allPrescriptionsList");
  if (!list) return;

  if (!prescriptions.length) {
    list.innerHTML = `<p style="color: #718096; text-align: center; padding: 20px;">No prescriptions recorded.</p>`;
    return;
  }

  const sorted = [...prescriptions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const recent = sorted.slice(0, 6);

  list.innerHTML = recent.map(p => `
    <div class="record-item">
      <h4>💊 ${p.medicineName}</h4>
      <p>Dosage: ${p.dosage}</p>
      <p>Duration: ${p.duration}</p>
      <p>Doctor: ${p.doctor}</p>
    </div>
  `).join("");
}

function displayPatientTestReports() {
  const list = document.getElementById("allTestReportsList");
  if (!list) return;

  if (!testReports.length) {
    list.innerHTML = `<p style="color: #718096; text-align: center; padding: 20px;">No test reports recorded.</p>`;
    return;
  }

  const sorted = [...testReports].sort((a, b) => new Date(b.date) - new Date(a.date));
  const recent = sorted.slice(0, 6);

  list.innerHTML = recent.map(t => `
    <div class="record-item">
      <h4>🧪 ${t.testType}</h4>
      <p>📅 ${new Date(t.date).toLocaleDateString()}</p>
      <p>Result: ${t.result}</p>
      ${t.notes ? `<p>Notes: ${t.notes}</p>` : ""}
    </div>
  `).join("");
}

function deleteTestReport(id) {
  if (!confirm("Delete this report?")) return;

  testReports = testReports.filter(t => t.id !== id);
  localStorage.setItem("testReports", JSON.stringify(testReports));

  displayTestReports();
  displayHealthTimeline();
}
function displayHealthTimeline() {
  const timeline = document.getElementById("healthTimeline");

  const all = [
    ...doctorVisits.map(v => ({ ...v, type: "Visit", date: v.date })),
    ...prescriptions.map(p => ({ ...p, type: "Prescription", date: p.createdAt })),
    ...testReports.map(t => ({ ...t, type: "Test", date: t.date }))
  ];

  if (!all.length) {
    timeline.innerHTML = `<p>No health records yet.</p>`;
    return;
  }

  all.sort((a, b) => new Date(b.date) - new Date(a.date));

  timeline.innerHTML = all.map(r => `
    <div class="timeline-item">
      <strong>${r.type}</strong>
      <p>${new Date(r.date).toLocaleDateString()}</p>
    </div>
  `).join("");
}
function displayAllRecords() {
  displayDoctorVisits();
  displayPrescriptions();
  displayTestReports();
  displayHealthTimeline();
}

function hideAllViews() {
  ["dashboardView", "reminderView", "caretakerView", "familyMemberView", "healthRecordsView"]
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
}  

// ===============================
// PATIENT DASHBOARD
// ===============================
function loadPatientDashboard() {
  displayMotivationMessage();
  displayAppointments();
  displayPatientPrescriptions();
  displayPatientTestReports();
}

const motivationMessages = [
  "Every step forward is progress. You're doing great!",
  "Small daily improvements lead to big results.",
  "You are stronger than you think.",
  "Healing takes time. Stay positive.",
  "Every medicine taken is a step toward better health.",
  "Progress, not perfection. Keep going!"
];

function displayMotivationMessage() {
  const el = document.getElementById("motivationMessage");
  if (!el) return;

  const msg = motivationMessages[Math.floor(Math.random() * motivationMessages.length)];
  el.innerHTML = `<p>"${msg}"</p>`;
}

// ===============================
// CARETAKER DASHBOARD
// ===============================
// // ===============================
// LOGIN FUNCTION
// ===============================
function loginUser(role) {
  if (role === "caretaker") {
    showCaretakerDashboard(); // ✅ AUTO LOAD DASHBOARD
  }
}


// ===============================
// SHOW CARETAKER DASHBOARD (MAIN FIX)
// ===============================
function showCaretakerDashboard() {

  // Hide all views
  document.querySelectorAll(".role-view").forEach(view => {
    view.style.display = "none";
  });

  // Show caretaker dashboard
  const dashboard = document.getElementById("caretakerDashboardView");
  if (dashboard) {
    dashboard.style.display = "block";
  }

  // Stop previous interval (important)
  if (window.caretakerMessagesInterval) {
    clearInterval(window.caretakerMessagesInterval);
  }

  // Load dashboard data
  loadCaretakerDashboard();
}


// ===============================
// CARETAKER DASHBOARD LOADER
// ===============================
function loadCaretakerDashboard() {
  loadTodaysTasks();
  loadMedicineChecklist();
  loadCaretakerAlerts();
  loadCaretakerAppointments();

  // Refresh alerts every 30 sec
  window.caretakerMessagesInterval = setInterval(() => {
    loadCaretakerAlerts();
  }, 30000);
}


// ===============================
// LOAD TODAY'S TASKS
// ===============================
async function loadTodaysTasks() {
  const el = document.getElementById("todaysTasks");
  if (!el) return;

  el.innerHTML = "<p>Loading tasks...</p>";

  try {
    const res = await fetch("http://localhost:3000/api/tasks/today");
    const tasks = await res.json();

    if (!tasks.length) {
      el.innerHTML = "<p>No tasks for today.</p>";
      return;
    }

    el.innerHTML = tasks.map(task => {
      const icon =
        task.type === "Medicine" ? "fa-pills" :
        task.type === "Exercise" ? "fa-running" :
        "fa-heartbeat";

      const checked = task.status === "done" ? "checked" : "";

      return `
        <div class="task-item ${task.status}">
          <input type="checkbox"
                 ${checked}
                 onchange="toggleTaskStatus(${task.id}, this.checked)">
          <label>
            <i class="fas ${icon}"></i>
            ${task.title} at ${formatTime(task.time)}
          </label>
        </div>
      `;
    }).join("");

  } catch (err) {
    console.error(err);
    el.innerHTML = "<p>Error loading tasks</p>";
  }
}


// ===============================
// UPDATE TASK STATUS
// ===============================
async function toggleTaskStatus(taskId, done) {
  try {
    await fetch(`http://localhost:3000/api/tasks/${taskId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: done ? "done" : "pending" })
    });

    loadTodaysTasks();
  } catch (err) {
    console.error("Task update failed", err);
  }
}


// ===============================
// LOAD MEDICINE CHECKLIST
// ===============================
async function loadMedicineChecklist() {
  const el = document.getElementById("medicineChecklist");
  if (!el) return;

  el.innerHTML = "<p>Loading medicines...</p>";

  try {
    const res = await fetch("http://localhost:3000/api/tasks/today");
    const tasks = await res.json();

    const meds = tasks.filter(t => t.type === "Medicine");

    if (!meds.length) {
      el.innerHTML = "<p>No medicines today.</p>";
      return;
    }

    el.innerHTML = meds.map(task => `
      <div class="checklist-item">
        <h4>${task.title}</h4>
        <p>${formatTime(task.time)}</p>
        <button onclick="markMedicineTaken(${task.id})">Taken</button>
        <button onclick="markMedicineMissed(${task.id})">Missed</button>
      </div>
    `).join("");

  } catch (err) {
    console.error(err);
    el.innerHTML = "<p>Error loading medicines</p>";
  }
}


// ===============================
// MEDICINE ACTIONS
// ===============================
async function markMedicineTaken(taskId) {
  const user = checkAuth();
  if (!user) return;

  await fetch("http://localhost:3000/api/tasks/medicine-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task_id: taskId,
      date: new Date().toISOString().split("T")[0],
      taken: "yes",
      marked_by: user.id
    })
  });

  loadMedicineChecklist();
  loadCaretakerAlerts();
}

async function markMedicineMissed(taskId) {
  const user = checkAuth();
  if (!user) return;

  await fetch("http://localhost:3000/api/tasks/medicine-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      task_id: taskId,
      date: new Date().toISOString().split("T")[0],
      taken: "no",
      marked_by: user.id
    })
  });

  loadMedicineChecklist();
  loadCaretakerAlerts();
}


// ===============================
// LOAD ALERTS
// ===============================
async function loadCaretakerAlerts() {
  const el = document.getElementById("caretakerAlerts");
  if (!el) return;

  try {
    const res = await fetch("http://localhost:3000/api/tasks/today");
    const tasks = await res.json();

    const pending = tasks.filter(t => t.status === "pending");

    if (!pending.length) {
      el.innerHTML = "<p>No alerts 🎉</p>";
      return;
    }

    el.innerHTML = pending.map(t => `
      <div class="alert-item warning">
        ⚠️ ${t.title} is still pending
      </div>
    `).join("");

  } catch (err) {
    console.error(err);
    el.innerHTML = "<p>Error loading alerts</p>";
  }
}


// ===============================
// LOAD APPOINTMENTS
// ===============================
function loadCaretakerAppointments() {
  const main = document.getElementById("appointmentsList");
  const care = document.getElementById("caretakerAppointments");

  if (main && care) {
    care.innerHTML = main.innerHTML;
  }
}

// ===============================
// FAMILY MEMBER DASHBOARD
// ===============================
function loadFamilyDashboard() {
  loadWeeklyHealthSummary();
  displayAppointmentsForElement("familyAppointments");

  setupFamilyCalendar();
  loadCaretakerActivities?.();
  loadCaretakersForMessaging?.();

  const dateInput = document.getElementById("familyAppointmentDate");
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split("T")[0];
  }

  if (window.familyActivitiesInterval) {
    clearInterval(window.familyActivitiesInterval);
  }

  window.familyActivitiesInterval = setInterval(() => {
    loadCaretakerActivities?.();
    loadFamilyMedicineData();
  }, 30000);
}
async function handleFamilyAppointmentSubmit(event) {
  event.preventDefault();

  const user = checkAuth();
  if (!user) return;

  const date = document.getElementById("familyAppointmentDate").value;
  const time = document.getElementById("familyAppointmentTime").value;
  const doctorName = document.getElementById("familyAppointmentDoctor").value.trim();
  const reason = document.getElementById("familyAppointmentReason").value.trim();

  if (!date || !time || !doctorName || !reason) {
    alert("Please fill all fields");
    return;
  }

  const visits = JSON.parse(localStorage.getItem("doctorVisits")) || [];
  visits.push({
    id: Date.now(),
    date,
    time,
    doctorName,
    reason,
    notes: `Added by ${user.name} (Family Member)`
  });

  localStorage.setItem("doctorVisits", JSON.stringify(visits));

  try {
    await fetch("http://localhost:3000/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        doctor_name: doctorName,
        appointment_date: date,
        appointment_time: time,
        reason
      })
    });
  } catch {
    console.log("Backend not available, saved locally");
  }

  alert("Appointment added successfully");
  event.target.reset();
  displayAppointments();
}
function loadWeeklyHealthSummary() {
  const el = document.getElementById("weeklyHealthSummary");
  if (!el) return;

  const medicineData = JSON.parse(localStorage.getItem("medicineData") || "{}");
  let taken = 0, missed = 0;

  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (medicineData[key] === "taken") taken++;
    if (medicineData[key] === "missed") missed++;
  }

  const visits = JSON.parse(localStorage.getItem("doctorVisits")) || [];
  const adherence = taken + missed > 0 ? Math.round((taken / (taken + missed)) * 100) : 0;

  el.innerHTML = `
    <div class="summary-stats">
      <div><h3>${taken}</h3><p>Medicines Taken</p></div>
      <div><h3>${missed}</h3><p>Medicines Missed</p></div>
      <div><h3>${visits.length}</h3><p>Doctor Visits</p></div>
      <div><h3>${adherence}%</h3><p>Adherence</p></div>
    </div>
    <p class="readonly-note">Read-only access for family members</p>
  `;
}
let familyCurrentMonth = new Date().getMonth();
let familyCurrentYear = new Date().getFullYear();
let familyMedicineData = {};

function setupFamilyCalendar() {
  console.log("🏥 Setting up family calendar...");
  
  document.getElementById("prevMonthFamily")?.addEventListener("click", () => {
    familyCurrentMonth--;
    if (familyCurrentMonth < 0) {
      familyCurrentMonth = 11;
      familyCurrentYear--;
    }
    generateFamilyCalendar();
  });

  document.getElementById("nextMonthFamily")?.addEventListener("click", () => {
    familyCurrentMonth++;
    if (familyCurrentMonth > 11) {
      familyCurrentMonth = 0;
      familyCurrentYear++;
    }
    generateFamilyCalendar();
  });

  loadFamilyMedicineData();
}

async function loadFamilyMedicineData() {
  try {
    const res = await fetch("http://localhost:3000/api/tasks/medicine-logs/all");
    const logs = await res.json();

    familyMedicineData = {};
    logs.forEach(log => {
      const d = new Date(log.date + 'T00:00:00Z'); // Ensure UTC parsing
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
      if (log.taken === "yes") familyMedicineData[key] = "taken";
      else if (!familyMedicineData[key]) familyMedicineData[key] = "missed";
    });

    console.log("✅ Loaded medicine data:", familyMedicineData);
    generateFamilyCalendar();
  } catch (err) {
    console.error("❌ Error loading medicine data:", err);
    generateFamilyCalendar();
  }
}
function generateFamilyCalendar() {
  const cal = document.getElementById("medicineCalendarFamily");
  const label = document.getElementById("monthYearFamily");
  if (!cal) {
    console.error("❌ medicineCalendarFamily element not found");
    return;
  }

  console.log("📅 Generating family calendar for:", monthNames[familyCurrentMonth], familyCurrentYear);

  cal.innerHTML = "";
  label.textContent = `${monthNames[familyCurrentMonth]} ${familyCurrentYear}`;

  const firstDay = new Date(familyCurrentYear, familyCurrentMonth, 1).getDay();
  const days = new Date(familyCurrentYear, familyCurrentMonth + 1, 0).getDate();

  for (let i = 0; i < firstDay; i++) cal.appendChild(document.createElement("div"));

  for (let d = 1; d <= days; d++) {
    const key = `${familyCurrentYear}-${String(familyCurrentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const div = document.createElement("div");
    div.className = "day";
    div.textContent = d;
    
    const today = new Date();
    if (today.getFullYear() === familyCurrentYear && today.getMonth() === familyCurrentMonth && today.getDate() === d) {
      div.classList.add("today");
    }

    if (familyMedicineData[key] === "taken") div.classList.add("taken");
    if (familyMedicineData[key] === "missed") div.classList.add("not-taken");

    // Add click handler for interactive medicine status update
    div.style.cursor = "pointer";
    div.addEventListener("click", () => {
      console.log("📌 Clicked date:", key);
      showMedicineStatusDialog(key, d, familyCurrentMonth + 1, familyCurrentYear);
    });

    cal.appendChild(div);
  }
  
  console.log("✅ Calendar generated with", days, "days");
}

// Show dialog to update medicine status for a specific date
function showMedicineStatusDialog(dateKey, day, month, year) {
  console.log("💊 Opening medicine status dialog for:", dateKey);
  
  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const currentStatus = familyMedicineData[dateKey] || "not-set";
  
  // Create modal dialog
  const modal = document.createElement("div");
  modal.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  `;
  
  const dialog = document.createElement("div");
  dialog.style.cssText = `
    background: white;
    border-radius: 20px;
    padding: 32px;
    max-width: 400px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    text-align: center;
  `;
  
  const title = document.createElement("h3");
  title.textContent = `Medicine Status for ${new Date(dateStr).toLocaleDateString('en-US', {weekday: 'short', month: 'short', day: 'numeric'})}`;
  title.style.cssText = "color: #2d3748; margin: 0 0 24px 0; font-size: 18px;";
  dialog.appendChild(title);
  
  // Create button container
  const buttonContainer = document.createElement("div");
  buttonContainer.style.cssText = "display: flex; gap: 12px; margin-bottom: 16px;";
  
  // Button 1: Medicine Taken
  const takenBtn = document.createElement("button");
  takenBtn.innerHTML = '<i class="fas fa-check-circle"></i> Taken';
  takenBtn.style.cssText = `
    flex: 1;
    padding: 12px 16px;
    border: 2px solid ${currentStatus === 'taken' ? '#667eea' : '#e2e8f0'};
    background: ${currentStatus === 'taken' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'white'};
    color: ${currentStatus === 'taken' ? 'white' : '#2d3748'};
    border-radius: 12px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
  `;
  takenBtn.onmouseover = (e) => {
    if (currentStatus !== 'taken') {
      e.target.style.background = '#f7fafc';
      e.target.style.borderColor = '#cbd5e0';
    }
  };
  takenBtn.onmouseout = (e) => {
    if (currentStatus !== 'taken') {
      e.target.style.background = 'white';
      e.target.style.borderColor = '#e2e8f0';
    }
  };
  takenBtn.onclick = () => updateFamilyMedicineStatus(dateKey, dateStr, true, modal);
  buttonContainer.appendChild(takenBtn);
  
  // Button 2: Medicine Missed
  const missedBtn = document.createElement("button");
  missedBtn.innerHTML = '<i class="fas fa-times-circle"></i> Missed';
  missedBtn.style.cssText = `
    flex: 1;
    padding: 12px 16px;
    border: 2px solid ${currentStatus === 'missed' ? '#f56565' : '#e2e8f0'};
    background: ${currentStatus === 'missed' ? '#f56565' : 'white'};
    color: ${currentStatus === 'missed' ? 'white' : '#2d3748'};
    border-radius: 12px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
  `;
  missedBtn.onmouseover = (e) => {
    if (currentStatus !== 'missed') {
      e.target.style.background = '#fed7d7';
      e.target.style.borderColor = '#fc8181';
    }
  };
  missedBtn.onmouseout = (e) => {
    if (currentStatus !== 'missed') {
      e.target.style.background = 'white';
      e.target.style.borderColor = '#e2e8f0';
    }
  };
  missedBtn.onclick = () => updateFamilyMedicineStatus(dateKey, dateStr, false, modal);
  buttonContainer.appendChild(missedBtn);
  
  dialog.appendChild(buttonContainer);
  
  // Cancel button
  const cancelBtn = document.createElement("button");
  cancelBtn.innerHTML = '<i class="fas fa-times"></i> Cancel';
  cancelBtn.style.cssText = `
    width: 100%;
    padding: 10px 16px;
    border: none;
    background: #e2e8f0;
    color: #2d3748;
    border-radius: 12px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.3s ease;
  `;
  cancelBtn.onmouseover = (e) => { e.target.background = '#cbd5e0'; };
  cancelBtn.onmouseout = (e) => { e.target.background = '#e2e8f0'; };
  cancelBtn.onclick = () => modal.remove();
  dialog.appendChild(cancelBtn);
  
  modal.appendChild(dialog);
  document.body.appendChild(modal);
  modal.onclick = (e) => {
    if (e.target === modal) modal.remove();
  };
}

// Update medicine status in database
function updateFamilyMedicineStatus(dateKey, dateStr, taken, modal) {
  const user = JSON.parse(sessionStorage.getItem("user")) || JSON.parse(sessionStorage.getItem("currentUser"));
  
  // Get all tasks for this date
  fetch(`http://localhost:3000/api/tasks/date/${dateStr}`)
    .then(res => res.json())
    .then(tasks => {
      if (tasks && tasks.length > 0) {
        // Log medicine for each task on this date
        let completed = 0;
        tasks.forEach(task => {
          fetch("http://localhost:3000/api/tasks/medicine-log", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              task_id: task.id,
              date: dateStr,
              taken: taken ? "yes" : "no",
              marked_by: user.id
            })
          })
          .then(res => res.json())
          .then(data => {
            completed++;
            console.log("✅ Medicine logged:", data);
            
            // Update local state and close dialog when all are saved
            if (completed === tasks.length) {
              familyMedicineData[dateKey] = taken ? "taken" : "missed";
              generateFamilyCalendar();
              modal.remove();
              showNotification(`Medicine status updated to "${taken ? 'Taken' : 'Missed'}" for ${new Date(dateStr).toLocaleDateString()}`);
            }
          })
          .catch(err => {
            console.error("❌ Error logging medicine:", err);
            modal.remove();
            alert("Error updating medicine status. Please try again.");
          });
        });
      } else {
        console.log("No tasks found for this date");
        modal.remove();
        alert("No medicine tasks scheduled for this date.");
      }
    })
    .catch(err => {
      console.error("❌ Error fetching tasks:", err);
      modal.remove();
      alert("Error fetching tasks. Please try again.");
    });
}

// Show notification message
function showNotification(message) {
  const notification = document.createElement("div");
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    z-index: 1001;
    animation: slideIn 0.3s ease;
  `;
  notification.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// ===============================
// HEADER USER INFO
// ===============================
function displayUserInfo() {
  const user = checkAuth();
  const userNameEl = document.getElementById("userName");
  if (!userNameEl) return;

  if (!user) {
    userNameEl.textContent = "Guest";
    return;
  }

  userNameEl.textContent = user.name || user.email || "User";
}

function displayAppointmentsForElement(id) {
  const el = document.getElementById(id);
  if (!el) return;

  fetch("http://localhost:3000/api/appointments")
    .then(res => res.json())
    .catch(() => [])
    .then(backendAppointments => {

      const doctorVisits = JSON.parse(localStorage.getItem("doctorVisits")) || [];
      const allAppointments = [];

      // Backend appointments
      if (Array.isArray(backendAppointments)) {
        backendAppointments.forEach(app => {
          allAppointments.push({
            doctorName: app.doctor_name,
            date: app.appointment_date,
            time: app.appointment_time,
            reason: app.reason || 'Scheduled'
          });
        });
      }

      // Local future visits
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      doctorVisits.forEach(visit => {
        const visitDate = new Date(visit.date);
        visitDate.setHours(0, 0, 0, 0);

        if (visitDate >= today) {
          allAppointments.push({
            doctorName: visit.doctorName,
            date: visit.date,
            time: visit.time || "Scheduled",
            reason: visit.reason
          });
        }
      });

      // Sort by date
      allAppointments.sort((a, b) => new Date(a.date) - new Date(b.date));

      if (allAppointments.length === 0) {
        el.innerHTML = "<p style='color: #718096; text-align: center; padding: 20px;'>No upcoming appointments.</p>";
        return;
      }

      el.innerHTML = allAppointments.map(app => {
        const dateStr = new Date(app.date).toLocaleDateString("en-US", {
          weekday: "short",
          year: "numeric",
          month: "short",
          day: "numeric"
        });

        const timeStr = app.time && app.time.includes(":") ? formatTime(app.time) : app.time;

        return `
          <p style="padding:12px;background:#edf2f7;border-radius:10px;margin-bottom:10px;border-left:4px solid #667eea">
            <strong>👨‍⚕️ ${app.doctorName}</strong><br>
            📅 ${dateStr}
            ${timeStr ? `<br>⏰ ${timeStr}` : ''}
            ${app.reason ? `<br>ℹ️ ${app.reason}` : ''}
          </p>
        `;
      }).join("");
    });
}
async function loadCaretakerActivities() {
  const activitiesEl = document.getElementById("caretakerActivities");
  if (!activitiesEl) return;
  activitiesEl.innerHTML = `<p class="loading">Loading activities...</p>`;

  try {
    const user = checkAuth();
    const familyId = user?.id;
    const roleNow = currentUserRole || getCurrentUserRole();
    const isFamily = roleNow === "Family Member" && familyId;

    // For family member: fetch appointed caretakers, then fetch today's status+attendance
    // and merge with any activity rows.
    let rows = [];
    let statusRows = [];

    if (isFamily) {
      const caretakersRes = await fetch(`http://localhost:3000/api/messages/family-caretakers/${familyId}`);
      const caretakers = await caretakersRes.json();
      const caretakerIds = (caretakers || []).map(c => c.caretaker_id).filter(Boolean);

      if (!caretakerIds.length) {
        activitiesEl.innerHTML = `<p class="empty">No caretakers appointed yet.</p>`;
        return;
      }

      const [activitiesRes, statusRes] = await Promise.all([
        fetch(`http://localhost:3000/api/messages/activities-for-family/${familyId}`),
        fetch("http://localhost:3000/api/messages/caretaker-status-batch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caretaker_ids: caretakerIds })
        })
      ]);

      if (activitiesRes.ok) {
        rows = await activitiesRes.json();
      }
      if (statusRes.ok) {
        statusRows = await statusRes.json();
      }
    } else {
      const res = await fetch("http://localhost:3000/api/messages/activities-with-attendance");
      if (!res.ok) throw new Error("Failed to fetch activities with attendance");
      rows = await res.json();
    }

    // Group rows by caretaker id
    const caretakers = {};
    rows.forEach(r => {
      const id = r.caretaker_id || r.id;
      if (!caretakers[id]) {
        caretakers[id] = {
          id,
          name: r.user_name,
          is_present: r.is_present === 'yes',
          attendance_marked_at: r.attendance_marked_at,
          patient_health_status: r.patient_health_status || 'unknown',
          tasks_completed: r.tasks_completed || 0,
          tasks_pending: r.tasks_pending || 0,
          notes: r.notes || '',
          activities: []
        };
      }

      if (r.action_type) {
        caretakers[id].activities.push({
          action_type: r.action_type,
          action_description: r.action_description,
          created_at: r.activity_created_at,
          task_title: r.task_title
        });
      }
    });

    // Merge in statusRows (so family can see status even if no activity rows exist)
    (statusRows || []).forEach(s => {
      const id = s.id;
      if (!id) return;
      if (!caretakers[id]) {
        caretakers[id] = {
          id,
          name: s.name,
          is_present: s.is_present === "yes",
          attendance_marked_at: s.attendance_time,
          patient_health_status: s.patient_health_status || "unknown",
          tasks_completed: s.tasks_completed || 0,
          tasks_pending: s.tasks_pending || 0,
          notes: s.notes || "",
          activities: []
        };
      } else {
        caretakers[id].is_present = s.is_present === "yes";
        caretakers[id].patient_health_status = s.patient_health_status || caretakers[id].patient_health_status;
        caretakers[id].tasks_completed = s.tasks_completed ?? caretakers[id].tasks_completed;
        caretakers[id].tasks_pending = s.tasks_pending ?? caretakers[id].tasks_pending;
        caretakers[id].notes = s.notes || caretakers[id].notes;
        caretakers[id].attendance_marked_at = s.attendance_time || caretakers[id].attendance_marked_at;
      }
    });

    const list = Object.values(caretakers);
    if (!list.length) {
      activitiesEl.innerHTML = `<p class="empty">No caretaker activities.</p>`;
      return;
    }

    activitiesEl.innerHTML = list.map(c => {
      const presenceBadge = c.is_present ? `<span style="color:#48bb78;font-weight:600">✅ Present</span>` : `<span style="color:#e53e3e;font-weight:600">❌ Absent</span>`;
      const healthStatus = c.patient_health_status || 'unknown';
      const healthBadge = healthStatus === 'good' ? '🟢 Good' : 
                          healthStatus === 'fair' ? '🟡 Fair' : 
                          healthStatus === 'poor' ? '🔴 Poor' : '⚪ Unknown';
      
      // Count today's completed tasks (task_completed or medicine_given)
      const completed = c.activities.filter(a => a.action_type === 'task_completed' || a.action_type === 'medicine_given');

      const activityItems = c.activities.slice(0,5).map(a => {
        const dt = a.created_at ? new Date(a.created_at).toLocaleString() : '';
        return `<div style="padding:8px 0;border-top:1px solid #f1f5f9;margin-top:8px;">
                  <strong>${a.task_title || ''}</strong>
                  <p style="margin:6px 0;color:#4a5568">${a.action_description}</p>
                  <small style="color:#718096">${dt}</small>
                </div>`;
      }).join('');

      return `
        <div style="background:#f7fafc;padding:12px;border-radius:10px;margin-bottom:12px;border-left: 4px solid #667eea;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
            <div>
              <strong style="font-size:16px">👩‍⚕️ ${c.name}</strong>
              <div style="margin-top:6px;display:flex;gap:12px;font-size:13px;">
                <span>${presenceBadge}</span>
                <span>Patient Health: ${healthBadge}</span>
              </div>
            </div>
            <div style="text-align:right;font-size:13px;color:#718096;background:white;padding:8px 12px;border-radius:8px;">
              <div>Completed: <strong style="color:#667eea">${c.tasks_completed || 0}</strong></div>
              <div>Pending: <strong style="color:#ed8936">${c.tasks_pending || 0}</strong></div>
            </div>
          </div>
          ${c.notes ? `<div style="background:white;padding:8px;border-radius:6px;margin-bottom:8px;font-size:13px;border-left:2px solid #667eea;padding-left:10px;"><strong>Notes:</strong> ${c.notes}</div>` : ''}
          ${activityItems || '<p style="color:#718096;margin-top:8px;">No recent actions</p>'}
        </div>
      `;
    }).join('');

  } catch (err) {
    activitiesEl.innerHTML = `
      <p class="error">Error loading activities: ${err.message}</p>
    `;
  }
}
async function loadCaretakersForMessaging() {
  const select = document.getElementById("caretakerSelect");
  if (!select) return;

  try {
    const res = await fetch("http://localhost:3000/api/users");
    const users = await res.json();

    const caretakers = users.filter(u => u.user_type === "Caretaker");

    select.innerHTML = `
      <option value="">Select caretaker</option>
      ${caretakers.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}
    `;
  } catch {
    select.innerHTML = `<option>Error loading caretakers</option>`;
  }
}

async function appointCaretakerByEmail(e) {
  e.preventDefault();
  const email = document.getElementById('familyCaretakerEmail')?.value?.trim();
  const user = checkAuth();
  if (!user) return alert('Login required');
  if (!email) return alert('Enter caretaker email');

  try {
    const res = await fetch('http://localhost:3000/api/messages/family-caretakers-by-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ family_member_id: user.id, caretaker_email: email })
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed');
    }
    alert('Caretaker appointed successfully!');
    document.getElementById('appointCaretakerForm').reset();
    // Refresh activities to show the appointed caretaker's activities
    setTimeout(() => loadCaretakerActivities(), 500);
  } catch (err) {
    console.error(err);
    alert(`Error: ${err.message}`);
  }
}
async function sendMessageToCaretaker(e) {
  e.preventDefault();
  const user = checkAuth();
  if (!user) return;

  const to = document.getElementById("caretakerSelect").value;
  const msg = document.getElementById("messageText").value.trim();

  if (!to || !msg) {
    alert("Select caretaker and enter message");
    return;
  }

  await fetch("http://localhost:3000/api/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      from_user_id: user.id,
      to_user_id: to,
      message: msg
    })
  });

  alert("Message sent");
  e.target.reset();
}
async function loadCaretakerMessages() {
  const box = document.getElementById("caretakerMessages");
  const badge = document.getElementById("unreadMessageCount");
  const user = checkAuth();
  if (!box || !user) return;

  const res = await fetch(`http://localhost:3000/api/messages?user_id=${user.id}`);
  const msgs = await res.json();

  const received = msgs.filter(m => m.to_user_id == user.id);
  const unread = received.filter(m => m.read_status === "unread");

  badge.style.display = unread.length ? "inline-block" : "none";
  badge.textContent = unread.length;

  if (!received.length) {
    box.innerHTML = `<p>No messages</p>`;
    return;
  }

  box.innerHTML = received.map(m => `
    <div class="message ${m.read_status}">
      <strong>${m.from_user_name}</strong>
      <p>${m.message}</p>
      <small>${new Date(m.created_at).toLocaleString()}</small>
    </div>
  `).join("");
}
document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Dashboard page loaded - initializing...");
  
  const user = checkAuth();
  if (!user) {
    console.log("❌ No user found, redirecting to login");
    return;
  }

  console.log("✅ User authenticated:", user.name, "Type:", user.user_type);

  // Display user info in header
  displayUserInfo();
  
  // Request notification permission
  requestNotificationPermission();
  cleanupOldNotificationFlags();
  startNotificationChecking();

  // AUTOMATICALLY show the Dashboard with the correct role-based content
  // For Caretaker, force-show caretaker dashboard widgets immediately (no click needed)
  const role = getCurrentUserRole();
  console.log("🎯 Auto-loading dashboard for user role:", role);
  if (role === "Caretaker") {
    // Ensure dashboard view container is visible
    hideAllViews();
    document.getElementById("dashboardView").style.display = "block";

    // Ensure only caretaker dashboard content is visible
    hideAllRoleViews();
    const caretakerEl = document.getElementById("caretakerDashboardView");
    if (caretakerEl) caretakerEl.style.display = "block";

    setupCaretakerView();
    loadCaretakerDashboard();

    // No "Dashboard" button is shown for caretakers; highlight "Set Reminder"
    updateSidebarActive("reminder");
  } else {
    // This reuses the existing showDashboard() function that's triggered by the Dashboard button
    showDashboard(); // This will show the correct dashboard view and set the button as active
  }

  // Initialize calendars
  if (document.getElementById("medicineCalendar")) {
    generateMedicineCalendarWithClick("#medicineCalendar", "#monthYear");
  }
  
  // Initialize calendars for other roles if they exist
  if (document.getElementById("medicineCalendarFamily")) {
    generateMedicineCalendarWithClick("#medicineCalendarFamily", "#monthYearFamily");
  }
  
  // Fetch and display upcoming appointments
  fetchUpcomingAppointments();
  
  console.log("✅ Dashboard initialization complete - Dashboard view should be visible");
});

// Refresh appointments when localStorage changes (e.g., added from appointments.html)
window.addEventListener('storage', (e) => {
  if (!e.key) return;
  if (e.key === 'doctorVisits' || e.key === 'appointments_updated') {
    try {
      displayAppointments();
      displayAppointmentsInAll?.([]);
    } catch (err) {
      console.warn('Error refreshing appointments after storage event', err);
    }
  }
});

// Also refresh appointments when page becomes visible (user returns to dashboard)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    displayAppointments();
  }
});

// ===============================
// LOGOUT & SESSION FUNCTIONS
// ===============================
function logout() {
  if (confirm("Are you sure you want to logout?")) {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("currentUser");
    sessionStorage.removeItem("userRole");
    localStorage.clear();
    window.location.href = "login.html";
  }
}







