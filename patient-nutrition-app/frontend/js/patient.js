const session = checkAuth('patient');

// UI Elements
document.getElementById('pNameDisplay').innerText = session.name;
document.getElementById('currentDate').innerText = new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
document.getElementById('pid').innerText = session.id;
document.getElementById('pdisease').innerText = session.disease;
document.getElementById('docId').innerText = session.doctorId;
const fp = session.foodPlan;
const fpContainer = document.getElementById('foodPlan');

if (fp && typeof fp === 'object') {
    let html = '';
    const renderCat = (title, items) => {
        if (items && items.length > 0) {
            html += `<div style="margin-bottom: 8px;"><strong style="color:var(--primary);">${title}:</strong> ${items.join(', ')}</div>`;
        }
    };
    renderCat('Breakfast', fp.breakfast);
    renderCat('Lunch', fp.lunch);
    renderCat('Dinner', fp.dinner);
    renderCat('Snacks', fp.snacks);

    if (html === '') html = 'No specific food plan assigned.';
    fpContainer.innerHTML = html;
} else {
    fpContainer.innerText = fp || "No specific food plan assigned.";
}

// Logic
const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
let todaysTracker = (session.tracker && session.tracker[today]) ? session.tracker[today] : [];

function renderMedicines() {
    const list = document.getElementById('medicineList');
    list.innerHTML = '';

    if (!session.medicines || session.medicines.length === 0) {
        list.innerHTML = '<p>No medicines assigned.</p>';
        return;
    }

    session.medicines.forEach((med, index) => {
        const isTaken = todaysTracker.includes(index);

        const item = document.createElement('div');
        item.style.display = 'flex';
        item.style.alignItems = 'center';
        item.style.padding = '15px';
        item.style.borderBottom = '1px solid var(--border)';
        item.style.transition = 'background 0.2s';
        if (isTaken) item.style.background = '#F0FDF4';

        item.innerHTML = `
            <div style="margin-right: 15px;">
                <input type="checkbox" id="med-${index}" ${isTaken ? 'checked' : ''} 
                    onchange="toggleMedicine(${index}, this.checked)"
                    style="width: 20px; height: 20px; cursor: pointer;">
            </div>
            <div style="flex-grow: 1;">
                <div style="font-weight: 600; font-size: 1.1rem; ${isTaken ? 'text-decoration: line-through; color: var(--text-light);' : ''}">${med.name}</div>
                <div style="color: var(--text-light); font-size: 0.9rem;">
                    ${med.dosage} • ${med.time} • ${med.timing}
                </div>
            </div>
            <div style="background: #E0F2FE; color: #0284C7; padding: 4px 10px; border-radius: 20px; font-size: 0.8rem; font-weight: 600;">
                ${med.duration}
            </div>
        `;
        list.appendChild(item);
    });

    updateProgress();
}

function toggleMedicine(index, isChecked) {
    // Update local tracker array
    if (isChecked) {
        if (!todaysTracker.includes(index)) todaysTracker.push(index);
    } else {
        todaysTracker = todaysTracker.filter(i => i !== index);
    }

    // Save to DB (LocalStorage via data.js)
    updatePatientTracker(session.id, today, index, isChecked);

    // Refresh UI
    renderMedicines();
}

function updateProgress() {
    const total = session.medicines.length;
    const taken = todaysTracker.length;
    let percent = total === 0 ? 0 : Math.round((taken / total) * 100);

    // Update Percentage in Tracker for Doctor to see
    // We need to 'hack' the updatePatientTracker slightly or assume it calculates it?
    // Actually data.js updatePatientTracker just stores the array. 
    // We should probably store the percentage too if the doctor dashboard relies on it.
    // Enhanced Approach: Let's manually get patients, update the specific day object with percentage.
    const patients = JSON.parse(localStorage.getItem('pms_patients'));
    const pIdx = patients.findIndex(p => p.id === session.id);
    if (pIdx > -1) {
        if (!patients[pIdx].tracker) patients[pIdx].tracker = {};
        if (!patients[pIdx].tracker[today]) patients[pIdx].tracker[today] = []; // Note: In data.js it stores ARRAY. 
        // Wait, data.js implementation: "tracker[date] = dailyDate" where dailyDate is array of indices.
        // But Doctor.js reads: "p.tracker[today].percentage". This is a MISMATCH.
        // Correcting Fix: I should save the object structure { completed: [indices], percentage: X } OR adapt Doctor.js.
        // Let's adapt Helper:
        patients[pIdx].tracker[today] = {
            completedIndices: todaysTracker,
            percentage: percent
        };
        localStorage.setItem('pms_patients', JSON.stringify(patients));
    }

    // UI Updates
    document.getElementById('dailyProgress').innerText = `${percent}%`;
    document.getElementById('progressBar').style.width = `${percent}%`;
}

renderMedicines();
