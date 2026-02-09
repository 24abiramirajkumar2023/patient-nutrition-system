/**
 * Data Management Module
 * Handles specific LocalStorage operations for the Patient Nutrition System
 */

const KEYS = {
  DOCTORS: 'pms_doctors',
  PATIENTS: 'pms_patients',
  SESSION: 'pms_session'
};

// Initialize Storage if empty
function initStorage() {
  if (!localStorage.getItem(KEYS.DOCTORS)) localStorage.setItem(KEYS.DOCTORS, JSON.stringify([]));
  if (!localStorage.getItem(KEYS.PATIENTS)) localStorage.setItem(KEYS.PATIENTS, JSON.stringify([]));
}

// --- Doctor Operations ---
function registerDoctor(doctorObj) {
  const doctors = JSON.parse(localStorage.getItem(KEYS.DOCTORS));
  if (doctors.find(d => d.id === doctorObj.id)) {
    return { success: false, message: "Doctor ID already exists" };
  }
  doctors.push(doctorObj);
  localStorage.setItem(KEYS.DOCTORS, JSON.stringify(doctors));
  return { success: true };
}

function loginDoctor(id, password) {
  const doctors = JSON.parse(localStorage.getItem(KEYS.DOCTORS));
  const doctor = doctors.find(d => d.id === id && d.password === password);
  if (doctor) {
    setSession({ type: 'doctor', ...doctor });
    return { success: true };
  }
  return { success: false, message: "Invalid Credentials" };
}

// --- Patient Operations ---
function addPatient(patientObj) {
  const patients = JSON.parse(localStorage.getItem(KEYS.PATIENTS));
  if (patients.find(p => p.id === patientObj.id)) {
    return { success: false, message: "Patient ID already exists" };
  }
  patients.push(patientObj);
  localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
  return { success: true };
}

function loginPatient(id) {
  const patients = JSON.parse(localStorage.getItem(KEYS.PATIENTS));
  const patient = patients.find(p => p.id === id);
  if (patient) {
    setSession({ type: 'patient', ...patient });
    return { success: true };
  }
  return { success: false, message: "Patient ID not found" };
}

function getPatientsByDoctor(doctorId) {
  const patients = JSON.parse(localStorage.getItem(KEYS.PATIENTS));
  return patients.filter(p => p.doctorId === doctorId);
}

function updatePatientTracker(patientId, date, medicineIndex, isTaken) {
  const patients = JSON.parse(localStorage.getItem(KEYS.PATIENTS));
  const patientIndex = patients.findIndex(p => p.id === patientId);

  if (patientIndex > -1) {
    if (!patients[patientIndex].tracker) patients[patientIndex].tracker = {};
    if (!patients[patientIndex].tracker[date]) patients[patientIndex].tracker[date] = [];

    // Toggle medicine taken status
    // WE STORE OBJECT: { completedIndices: [0, 1], percentage: 50 }
    let dailyRecord = patients[patientIndex].tracker[date] || { completedIndices: [], percentage: 0 };

    // Handle legacy array format if exists (migration)
    if (Array.isArray(dailyRecord)) {
      dailyRecord = { completedIndices: dailyRecord, percentage: 0 };
    }

    let completedIndices = dailyRecord.completedIndices || [];

    if (isTaken) {
      if (!completedIndices.includes(medicineIndex)) completedIndices.push(medicineIndex);
    } else {
      completedIndices = completedIndices.filter(i => i !== medicineIndex);
    }

    // Calculate Percentage
    const totalMeds = patients[patientIndex].medicines ? patients[patientIndex].medicines.length : 0;
    const percentage = totalMeds === 0 ? 0 : Math.round((completedIndices.length / totalMeds) * 100);

    patients[patientIndex].tracker[date] = {
      completedIndices: completedIndices,
      percentage: percentage
    };

    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
    // Update session if it's the current patient
    const session = getSession();
    if (session && session.id === patientId) {
      session.tracker = patients[patientIndex].tracker;
      setSession(session);
    }
  }
}

// --- Session Management ---
function setSession(userObj) {
  localStorage.setItem(KEYS.SESSION, JSON.stringify(userObj));
}

function getSession() {
  return JSON.parse(localStorage.getItem(KEYS.SESSION));
}

function logout() {
  localStorage.removeItem(KEYS.SESSION);
  window.location.href = 'index.html';
}

function checkAuth(requiredRole) {
  const session = getSession();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }
  if (requiredRole && session.type !== requiredRole) {
    alert("Unauthorized access");
    window.location.href = 'index.html';
  }
  return session;
}

// Initialize on load
initStorage();
