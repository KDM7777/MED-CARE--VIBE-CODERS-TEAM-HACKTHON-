/* ========================================
   MedCare - Smart Medicine Reminder
   Core Application Logic
   ======================================== */

// Sample medicine data
let medicines = [
    {
        id: 1,
        name: "Metformin",
        dosage: "500mg",
        totalDoses: 30,
        remainingDoses: 28,
        schedule: ["morning", "night"],
        emoji: "💊"
    },
    {
        id: 2,
        name: "Lisinopril",
        dosage: "10mg",
        totalDoses: 30,
        remainingDoses: 5,
        schedule: ["morning"],
        emoji: "💊"
    },
    {
        id: 3,
        name: "Vitamin D3",
        dosage: "1000 IU",
        totalDoses: 60,
        remainingDoses: 45,
        schedule: ["afternoon"],
        emoji: "☀️"
    }
];

// Caregiver data
let caregiverData = {
    adherenceRate: 95,
    dosesToday: { taken: 3, total: 4 },
    streak: 7
};

// DOM Elements
const medicineGrid = document.getElementById('medicineGrid');
const addMedicineBtn = document.getElementById('addMedicineBtn');
const addMedicineModal = document.getElementById('addMedicineModal');
const closeModalBtn = document.getElementById('closeModal');
const addMedicineForm = document.getElementById('addMedicineForm');
const supportBtn = document.getElementById('supportBtn');
const supportModal = document.getElementById('supportModal');
const closeSupportModalBtn = document.getElementById('closeSupportModal');
const alertsContainer = document.getElementById('alertsContainer');
const uploadArea = document.getElementById('uploadArea');
const prescriptionInput = document.getElementById('prescriptionInput');
const uploadPreview = document.getElementById('uploadPreview');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    renderMedicines();
    renderReminders();
    checkRefillAlerts();
    updateCaregiverStats();
    initUploadHandlers();
    initAnimations();
    initDarkMode();
    initMagneticButtons();
    initSmoothTransitions();
});

// Dark Mode Toggle
function initDarkMode() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme') || 'light';

    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.textContent = '☀️';
    }

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');

        if (currentTheme === 'dark') {
            document.body.removeAttribute('data-theme');
            themeToggle.textContent = '🌙';
            localStorage.setItem('theme', 'light');
            showNotification('☀️ Light mode activated');
        } else {
            document.body.setAttribute('data-theme', 'dark');
            themeToggle.textContent = '☀️';
            localStorage.setItem('theme', 'dark');
            showNotification('🌙 Dark mode activated');
        }

        // Smooth transition animation
        document.body.style.transition = 'background 0.4s ease, color 0.4s ease';
    });
}

// Magnetic Button Effects
function initMagneticButtons() {
    const magneticElements = document.querySelectorAll('.upload-btn, .add-medicine-btn, .take-dose-btn, .submit-btn, .caregiver-btn, .alert-action, .floating-support-btn');

    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            el.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) scale(1.02)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = 'translate(0, 0) scale(1)';
            el.style.transition = 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        });

        el.addEventListener('mouseenter', () => {
            el.style.transition = 'transform 0.1s ease';
        });
    });
}

// Smooth Page Transitions
function initSmoothTransitions() {
    // Add fade-in animation to sections on scroll
    const sections = document.querySelectorAll('section');

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        observer.observe(section);
    });

    // Add CSS for animation
    const style = document.createElement('style');
    style.textContent = `
        section.animate-in {
            animation: fadeSlideIn 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
    `;
    document.head.appendChild(style);
}

// Render medicine cards
function renderMedicines() {
    medicineGrid.innerHTML = '';

    medicines.forEach((medicine, index) => {
        const card = createMedicineCard(medicine);
        card.style.animationDelay = `${index * 0.2}s`;
        medicineGrid.appendChild(card);
    });
}

// Create medicine card element
function createMedicineCard(medicine) {
    const card = document.createElement('div');
    card.className = 'medicine-card';
    card.dataset.id = medicine.id;

    const remainingClass = getRemainingClass(medicine.remainingDoses);
    const scheduleHTML = medicine.schedule.map(s =>
        `<span class="schedule-badge">${getScheduleEmoji(s)} ${capitalize(s)}</span>`
    ).join('');

    card.innerHTML = `
        <div class="medicine-header">
            <span class="medicine-emoji">${medicine.emoji}</span>
            <div class="medicine-info">
                <h3>${medicine.name}</h3>
                <p class="medicine-dosage">${medicine.dosage}</p>
            </div>
        </div>
        <div class="medicine-schedule">${scheduleHTML}</div>
        <div class="medicine-remaining">
            <span class="remaining-label"><strong>Remaining Doses</strong></span>
            <span class="remaining-count ${remainingClass}">${medicine.remainingDoses}</span>
        </div>
        <button class="take-dose-btn" onclick="takeDose(${medicine.id})" ${medicine.remainingDoses === 0 ? 'disabled' : ''}>
            ✅ <span class="keyword-green"><strong>Take Dose</strong></span>
        </button>
    `;

    return card;
}

// Get remaining count CSS class
function getRemainingClass(count) {
    if (count <= 3) return 'critical';
    if (count <= 7) return 'low';
    return '';
}

// Get schedule emoji
function getScheduleEmoji(schedule) {
    const emojis = { morning: '🌅', afternoon: '☀️', night: '🌙' };
    return emojis[schedule] || '⏰';
}

// Capitalize string
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Take dose action
function takeDose(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    if (!medicine || medicine.remainingDoses <= 0) return;

    const card = document.querySelector(`.medicine-card[data-id="${medicineId}"]`);

    // Trigger gravity drop animation
    card.classList.add('dose-taken');

    setTimeout(() => {
        medicine.remainingDoses--;
        caregiverData.dosesToday.taken++;

        // Update UI
        card.classList.remove('dose-taken');
        card.classList.add('dose-complete');

        setTimeout(() => {
            card.classList.remove('dose-complete');
            renderMedicines();
            checkRefillAlerts();
            updateCaregiverStats();
        }, 100);
    }, 600);

    showNotification(`✅ ${medicine.name} dose recorded!`);
}

// Render reminders in schedule cards
function renderReminders() {
    const morningMeds = document.getElementById('morningMeds');
    const afternoonMeds = document.getElementById('afternoonMeds');
    const nightMeds = document.getElementById('nightMeds');

    morningMeds.innerHTML = '';
    afternoonMeds.innerHTML = '';
    nightMeds.innerHTML = '';

    medicines.forEach(med => {
        med.schedule.forEach(time => {
            const item = document.createElement('div');
            item.className = 'reminder-medicine-item';
            item.innerHTML = `<span>${med.emoji} ${med.name}</span><span>${med.dosage}</span>`;

            if (time === 'morning') morningMeds.appendChild(item);
            else if (time === 'afternoon') afternoonMeds.appendChild(item);
            else if (time === 'night') nightMeds.appendChild(item);
        });
    });
}

// Check and display refill alerts
function checkRefillAlerts() {
    alertsContainer.innerHTML = '';

    const lowMedicines = medicines.filter(m => m.remainingDoses <= 7);

    if (lowMedicines.length === 0) {
        alertsContainer.innerHTML = `
            <div class="no-alerts">
                <span class="no-alerts-icon">✅</span>
                <p>All medicines are well stocked!</p>
            </div>
        `;
        return;
    }

    lowMedicines.forEach(med => {
        const isUrgent = med.remainingDoses <= 3;
        const daysLeft = Math.ceil(med.remainingDoses / (med.schedule.length || 1));

        const alert = document.createElement('div');
        alert.className = `alert-card ${isUrgent ? 'urgent' : ''}`;
        alert.innerHTML = `
            <span class="alert-icon">🔔</span>
            <div class="alert-content">
                <h4 class="alert-title"><span class="keyword-orange"><strong>Refill Alert</strong></span>: ${med.name}</h4>
                <p class="alert-message">Only ${med.remainingDoses} doses left (~${daysLeft} days)</p>
            </div>
            <button class="alert-action" onclick="orderRefill(${med.id})">Order Refill</button>
        `;
        alertsContainer.appendChild(alert);
    });
}

// Order refill action
function orderRefill(medicineId) {
    const medicine = medicines.find(m => m.id === medicineId);
    showNotification(`📦 Refill request sent for ${medicine.name}!`);
}

// Update caregiver statistics
function updateCaregiverStats() {
    document.getElementById('adherenceRate').textContent = `${caregiverData.adherenceRate}%`;
    document.getElementById('dosesToday').textContent = `${caregiverData.dosesToday.taken}/${caregiverData.dosesToday.total}`;
    document.getElementById('streak').textContent = `${caregiverData.streak} days`;
}

// Modal handlers
addMedicineBtn.addEventListener('click', () => {
    addMedicineModal.classList.add('active');
});

closeModalBtn.addEventListener('click', () => {
    addMedicineModal.classList.remove('active');
});

supportBtn.addEventListener('click', () => {
    supportModal.classList.add('active');
});

closeSupportModalBtn.addEventListener('click', () => {
    supportModal.classList.remove('active');
});

// Close modals on outside click
window.addEventListener('click', (e) => {
    if (e.target === addMedicineModal) addMedicineModal.classList.remove('active');
    if (e.target === supportModal) supportModal.classList.remove('active');
});

// Add medicine form handler
addMedicineForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('medicineName').value;
    const dosage = document.getElementById('dosage').value;
    const totalDoses = parseInt(document.getElementById('totalDoses').value);
    const scheduleInputs = document.querySelectorAll('input[name="schedule"]:checked');
    const schedule = Array.from(scheduleInputs).map(input => input.value);

    const newMedicine = {
        id: Date.now(),
        name,
        dosage,
        totalDoses,
        remainingDoses: totalDoses,
        schedule,
        emoji: '💊'
    };

    medicines.push(newMedicine);
    renderMedicines();
    renderReminders();
    checkRefillAlerts();

    addMedicineForm.reset();
    addMedicineModal.classList.remove('active');

    showNotification(`💊 ${name} added successfully!`);
});

// Upload handlers
function initUploadHandlers() {
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        handleFile(e.dataTransfer.files[0]);
    });

    prescriptionInput.addEventListener('change', (e) => {
        handleFile(e.target.files[0]);
    });
}

// Handle prescription file
function handleFile(file) {
    if (!file) return;

    uploadPreview.classList.remove('hidden');
    uploadPreview.innerHTML = `
        <p>📄 <strong>${file.name}</strong> uploaded successfully!</p>
        <p style="color: var(--health-green); margin-top: 10px;">✅ Prescription received. A new medicine entry form will open for you to add details.</p>
    `;

    showNotification('📄 Prescription uploaded! Add your medicines.');

    setTimeout(() => {
        addMedicineModal.classList.add('active');
    }, 1500);
}

// Initialize animations
function initAnimations() {
    // Stagger animation for initial load
    const cards = document.querySelectorAll('.medicine-card');
    cards.forEach((card, i) => {
        card.style.animationDelay = `${i * 0.15}s`;
    });
}

// Show notification toast
function showNotification(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 100px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #2F80ED, #56CCF2);
        color: white;
        padding: 18px 36px;
        border-radius: 16px;
        font-weight: 600;
        box-shadow: 0 10px 40px rgba(47, 128, 237, 0.3);
        z-index: 1001;
        animation: fadeSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        toast.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// Caregiver button handlers
document.getElementById('shareReportBtn').addEventListener('click', () => {
    showNotification('📊 Adherence report shared with caregiver!');
});

document.getElementById('addCaregiverBtn').addEventListener('click', () => {
    const email = prompt('Enter caregiver email:');
    if (email) {
        showNotification(`👨‍⚕️ Caregiver ${email} added!`);
    }
});

// Motivational quotes rotation
const quotes = [
    "Your health matters every day ❤️",
    "Right medicine, right time, right health 💊",
    "Taking care of yourself is the best investment 🌟",
    "One dose at a time, one day at a time ⏰",
    "Your wellness journey continues today 🌈"
];

// Rotate quotes every 10 seconds
let quoteIndex = 0;
setInterval(() => {
    const quoteEl = document.querySelector('.quote');
    if (quoteEl) {
        quoteIndex = (quoteIndex + 1) % quotes.length;
        quoteEl.style.opacity = '0';
        setTimeout(() => {
            quoteEl.textContent = `"${quotes[quoteIndex]}"`;
            quoteEl.style.opacity = '1';
        }, 300);
    }
}, 10000);
