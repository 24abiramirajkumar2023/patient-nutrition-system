function doctorLogin() {

  const id = document.getElementById("did").value.trim();
  const pw = document.getElementById("dpw").value.trim();

  const doctors = getDoctors();
  const doctor = doctors.find(
    d => d.id === id && d.password === pw
  );

  if (!doctor) {
    alert("Invalid Doctor ID or Password");
    return;
  }

  setSession({
    role: "doctor",
    id: doctor.id,
    name: doctor.name,
    qualification: doctor.qualification,
    achievements: doctor.achievements
  });

  window.location.href = "doctorDashboard.html";
}

function patientLogin() {

  const id = document.getElementById("pid").value.trim();

  const patients = getPatients();
  const patient = patients.find(p => p.id === id);

  if (!patient) {
    alert("Patient ID Not Found");
    return;
  }

  setSession({
    role: "patient",
    id: patient.id
  });

  window.location.href = "patientDashboard.html";
}

function protect(role) {

  const user = getSession();

  if (!user || user.role !== role) {
    alert("Unauthorized Access");
    window.location.href = "index.html";
  }
}
