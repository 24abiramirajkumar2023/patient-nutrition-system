const session = checkAuth('doctor');

document.getElementById('docName').innerText = session.name || session.fullName;
document.getElementById('docQual').innerText = session.qualification;
document.getElementById('docExp').innerText = `${session.experience} Years Experience`;
document.getElementById('docHosp').innerText = session.hospital;

function loadDashboard() {
    const patients = getPatientsByDoctor(session.id);

    // Stats
    document.getElementById('totalPatients').innerText = patients.length;

    // Active Patients (mock logic: all are active for now, or check end date)
    document.getElementById('activePatients').innerText = patients.length;

    // Completed Today (Check tracker for today's date)
    const today = new Date().toISOString().split('T')[0];
    let completedCount = 0;

    patients.forEach(p => {
        if (p.tracker && p.tracker[today] && p.tracker[today].percentage === 100) {
            completedCount++;
        }
    });
    document.getElementById('completedToday').innerText = completedCount;

    // Table
    const tbody = document.getElementById('patientTableBody');
    tbody.innerHTML = '';

    patients.forEach(p => {
        // Calculate recovery (mock: simple avg of completion % over all tracked days)
        let recovery = 0;
        let daysTracked = 0;
        if (p.tracker) {
            const values = Object.values(p.tracker);
            if (values.length > 0) {
                const sum = values.reduce((acc, curr) => acc + (curr.percentage || 0), 0);
                recovery = Math.round(sum / values.length);
            }
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.disease}</td>
            <td>
                <div class="progress-box" style="margin:0; height:8px;">
                    <div class="progress" style="width:${recovery}%"></div>
                </div>
                <small>${recovery}% Recovery</small>
            </td>
            <td>Action</td> 
        `;
        tbody.appendChild(tr);
    });
}

loadDashboard();
