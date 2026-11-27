const STORAGE_KEYS = {
    subjects: "studyflow_subjects",
    assignments: "studyflow_assignments",
    sessions: "studyflow_sessions",
    settings: "studyflow_settings"
};

const defaultSubjects = [
    {
        id: 1,
        name: "Mathematics",
        difficulty: 3,
        completed: 4,
        total: 10,
        examDate: getDateAfterDays(12)
    },
    {
        id: 2,
        name: "Programming",
        difficulty: 2,
        completed: 7,
        total: 10,
        examDate: getDateAfterDays(20)
    },
    {
        id: 3,
        name: "Physics",
        difficulty: 2,
        completed: 3,
        total: 10,
        examDate: getDateAfterDays(8)
    }
];

let subjects = loadData(STORAGE_KEYS.subjects, defaultSubjects);
let assignments = loadData(STORAGE_KEYS.assignments, []);
let sessions = loadData(STORAGE_KEYS.sessions, []);
let settings = loadData(STORAGE_KEYS.settings, {
    name: "Student",
    course: "B.Tech CSE",
    studyDuration: "25",
    breakDuration: "5",
    darkMode: false
});

let currentAssignmentFilter = "all";

document.addEventListener("DOMContentLoaded", initialize);

function initialize() {
    setupNavigation();
    setupMobileMenu();
    setupModals();
    setupForms();
    setupSearch();
    setupFilters();
    setupSettings();
    applySettings();
    renderAll();
}

function loadData(key, fallback) {
    try {
        const data = localStorage.getItem(key);

        if (data) {
            return JSON.parse(data);
        }
    } catch (error) {
        console.error("Storage error:", error);
    }

    return JSON.parse(JSON.stringify(fallback));
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getDateAfterDays(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
}

function formatDate(dateString) {
    if (!dateString) {
        return "No date";
    }

    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function formatShortDate(dateString) {
    if (!dateString) {
        return {
            day: "--",
            month: "---"
        };
    }

    const date = new Date(`${dateString}T00:00:00`);

    return {
        day: date.getDate(),
        month: date.toLocaleDateString("en-IN", {
            month: "short"
        }).toUpperCase()
    };
}

function getDaysUntil(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(`${dateString}T00:00:00`);

    return Math.ceil((target - today) / 86400000);
}

function getProgress(subject) {
    if (!subject.total || subject.total <= 0) {
        return 0;
    }

    return Math.min(
        100,
        Math.max(
            0,
            Math.round((subject.completed / subject.total) * 100)
        )
    );
}

function getPriority(subject) {
    const days = getDaysUntil(subject.examDate);

    let urgency = 0;

    if (days < 0) {
        urgency = 0;
    } else if (days <= 2) {
        urgency = 5;
    } else if (days <= 5) {
        urgency = 4;
    } else if (days <= 10) {
        urgency = 3;
    } else if (days <= 20) {
        urgency = 2;
    } else {
        urgency = 1;
    }

    const difficulty = Number(subject.difficulty);

    const progress = getProgress(subject);

    let pendingScore = 0;

    if (progress < 30) {
        pendingScore = 2;
    } else if (progress <= 70) {
        pendingScore = 1;
    }

    const total = urgency + difficulty + pendingScore;

    if (total >= 7) {
        return {
            score: total,
            label: "High",
            className: "priority-high"
        };
    }

    if (total >= 4) {
        return {
            score: total,
            label: "Medium",
            className: "priority-medium"
        };
    }

    return {
        score: total,
        label: "Low",
        className: "priority-low"
    };
}

function setupNavigation() {
    const navLinks = document.querySelectorAll(".nav-link");

    navLinks.forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();

            const sectionId = link.dataset.section;

            showSection(sectionId);

            closeMobileSidebar();
        });
    });

    document.querySelectorAll("[data-open-section]").forEach(button => {
        button.addEventListener("click", () => {
            showSection(button.dataset.openSection);
        });
    });
}

function showSection(sectionId) {
    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.remove("active-section");
    });

    const target = document.getElementById(sectionId);

    if (target) {
        target.classList.add("active-section");
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionId
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function setupMobileMenu() {
    const menuBtn = document.getElementById("menuBtn");
    const sidebar = document.getElementById("sidebar");

    if (!menuBtn || !sidebar) {
        return;
    }

    menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
    });

    document.addEventListener("click", event => {
        if (
            window.innerWidth <= 850 &&
            sidebar.classList.contains("open") &&
            !sidebar.contains(event.target) &&
            !menuBtn.contains(event.target)
        ) {
            sidebar.classList.remove("open");
        }
    });
}

function closeMobileSidebar() {
    const sidebar = document.getElementById("sidebar");

    if (sidebar) {
        sidebar.classList.remove("open");
    }
}

function setupModals() {
    const subjectModal = document.getElementById("subjectModal");
    const assignmentModal = document.getElementById("assignmentModal");
    const sessionModal = document.getElementById("sessionModal");

    document.getElementById("addSubjectBtn")?.addEventListener("click", () => {
        openModal(subjectModal);
    });

    document.getElementById("dashboardAddSubject")?.addEventListener("click", () => {
        openModal(subjectModal);
    });

    document.getElementById("closeSubjectModal")?.addEventListener("click", () => {
        closeModal(subjectModal);
    });

    document.getElementById("cancelSubject")?.addEventListener("click", () => {
        closeModal(subjectModal);
    });

    document.getElementById("addAssignmentBtn")?.addEventListener("click", () => {
        populateAssignmentSubjects();
        openModal(assignmentModal);
    });

    document.getElementById("closeAssignmentModal")?.addEventListener("click", () => {
        closeModal(assignmentModal);
    });

    document.getElementById("cancelAssignment")?.addEventListener("click", () => {
        closeModal(assignmentModal);
    });

    document.getElementById("addSessionBtn")?.addEventListener("click", () => {
        populateSessionSubjects();
        openModal(sessionModal);
    });

    document.getElementById("closeSessionModal")?.addEventListener("click", () => {
        closeModal(sessionModal);
    });

    document.getElementById("cancelSession")?.addEventListener("click", () => {
        closeModal(sessionModal);
    });

    document.querySelectorAll(".modal").forEach(modal => {
        modal.addEventListener("click", event => {
            if (event.target === modal) {
                closeModal(modal);
            }
        });
    });
}

function openModal(modal) {
    if (modal) {
        modal.classList.add("show");
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.remove("show");
    }
}

function setupForms() {
    const subjectForm = document.getElementById("subjectForm");
    const assignmentForm = document.getElementById("assignmentForm");
    const sessionForm = document.getElementById("sessionForm");

    subjectForm?.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("subjectName").value.trim();
        const difficulty = Number(
            document.getElementById("difficulty").value
        );
        const completed = Number(
            document.getElementById("topicsCompleted").value
        );
        const total = Number(
            document.getElementById("totalTopics").value
        );
        const examDate = document.getElementById("examDate").value;

        if (!name || !examDate || total <= 0) {
            showToast("Please enter valid subject details.");
            return;
        }

        if (completed > total) {
            showToast("Completed topics cannot exceed total topics.");
            return;
        }

        const newSubject = {
            id: Date.now(),
            name,
            difficulty,
            completed,
            total,
            examDate
        };

        subjects.push(newSubject);

        saveData(STORAGE_KEYS.subjects, subjects);

        subjectForm.reset();

        document.getElementById("difficulty").value = "2";
        document.getElementById("topicsCompleted").value = "0";
        document.getElementById("totalTopics").value = "10";

        closeModal(document.getElementById("subjectModal"));

        renderAll();

        showToast(`${name} added successfully.`);
    });

    assignmentForm?.addEventListener("submit", event => {
        event.preventDefault();

        const title = document.getElementById("assignmentTitle").value.trim();
        const type = document.getElementById("assignmentType").value;
        const subject = document.getElementById("assignmentSubject").value;
        const dueDate = document.getElementById("assignmentDue").value;

        if (!title || !dueDate) {
            showToast("Please enter all assignment details.");
            return;
        }

        assignments.push({
            id: Date.now(),
            title,
            type,
            subject,
            dueDate,
            completed: false
        });

        saveData(STORAGE_KEYS.assignments, assignments);

        assignmentForm.reset();

        closeModal(document.getElementById("assignmentModal"));

        renderAll();

        showToast("Assignment added successfully.");
    });

    sessionForm?.addEventListener("submit", event => {
        event.preventDefault();

        const subject = document.getElementById("sessionSubject").value;
        const day = document.getElementById("sessionDay").value;
        const time = document.getElementById("sessionTime").value;
        const duration = Number(
            document.getElementById("sessionDuration").value
        );

        if (!subject || !time) {
            showToast("Please enter session details.");
            return;
        }

        sessions.push({
            id: Date.now(),
            subject,
            day,
            time,
            duration
        });

        saveData(STORAGE_KEYS.sessions, sessions);

        sessionForm.reset();

        closeModal(document.getElementById("sessionModal"));

        renderAll();

        showToast("Study session added.");
    });
}

function setupFilters() {
    document.querySelectorAll(".filter-btn").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".filter-btn").forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            currentAssignmentFilter = button.dataset.filter;

            renderAssignments();
        });
    });

    document.getElementById("assignmentFilter")?.addEventListener("change", renderAssignments);
}

function renderAll() {
    updateGreeting();
    renderSubjects();
    renderAssignments();
    renderTimetable();
    renderDashboard();
    renderProgress();
    populateAssignmentSubjects();
    populateSessionSubjects();
    updateProfile();
}

function renderSubjects() {
    const container = document.getElementById("subjectsContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (subjects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-book-open"></i>
                <h3>No subjects added yet</h3>
                <p>Add your first subject to start planning your studies.</p>
            </div>
        `;

        updateSubjectSummary();

        return;
    }

    subjects.forEach(subject => {
        const progress = getProgress(subject);
        const priority = getPriority(subject);

        const card = document.createElement("div");

        card.className = "subject-card";

        card.innerHTML = `
            <div class="subject-top">
                <div class="subject-icon">
                    <i class="fas fa-book"></i>
                </div>

                <span class="priority-badge ${priority.className}">
                    ${priority.label}
                </span>
            </div>

            <h3>${escapeHTML(subject.name)}</h3>

            <div class="subject-meta">
                <span>${subject.completed}/${subject.total} topics</span>
                <span>${getExamText(subject.examDate)}</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill" style="width:${progress}%"></div>
            </div>

            <div class="subject-bottom">
                <span>${progress}% completed</span>

                <button class="delete-btn" data-delete-subject="${subject.id}" title="Delete subject">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        container.appendChild(card);
    });

    document.querySelectorAll("[data-delete-subject]").forEach(button => {
        button.addEventListener("click", () => {
            deleteSubject(Number(button.dataset.deleteSubject));
        });
    });

    updateSubjectSummary();
}

function updateSubjectSummary() {
    const count = subjects.length;

    const highPriority = subjects.filter(subject => {
        return getPriority(subject).label === "High";
    }).length;

    const average = count
        ? Math.round(
            subjects.reduce(
                (sum, subject) => sum + getProgress(subject),
                0
            ) / count
        )
        : 0;

    setText("subjectCount", count);
    setText("subjectPageCount", count);
    setText("highPriorityCount", highPriority);
    setText("averageProgress", `${average}%`);
}

function deleteSubject(id) {
    const subject = subjects.find(item => item.id === id);

    if (!subject) {
        return;
    }

    const confirmed = confirm(`Delete ${subject.name}?`);

    if (!confirmed) {
        return;
    }

    subjects = subjects.filter(item => item.id !== id);

    assignments = assignments.filter(
        item => item.subject !== subject.name
    );

    sessions = sessions.filter(
        item => item.subject !== subject.name
    );

    saveData(STORAGE_KEYS.subjects, subjects);
    saveData(STORAGE_KEYS.assignments, assignments);
    saveData(STORAGE_KEYS.sessions, sessions);

    renderAll();

    showToast("Subject deleted.");
}

function getExamText(date) {
    const days = getDaysUntil(date);

    if (days < 0) {
        return "Exam passed";
    }

    if (days === 0) {
        return "Exam today";
    }

    if (days === 1) {
        return "Exam tomorrow";
    }

    return `Exam in ${days} days`;
}

function renderDashboard() {
    const subjectCount = subjects.length;

    const studyMinutes = sessions.reduce(
        (sum, session) => sum + Number(session.duration || 0),
        0
    );

    const studyHours = studyMinutes / 60;

    setText(
        "studyHours",
        studyHours % 1 === 0
            ? `${studyHours}h`
            : `${studyHours.toFixed(1)}h`
    );

    setText("subjectCount", subjectCount);

    const pendingAssignments = assignments.filter(
        assignment => !assignment.completed
    ).length;

    setText("assignmentCount", pendingAssignments);

    setText("streakCount", calculateStreak());

    renderTodayPlan();
    renderDeadlines();
    updateWeeklyProgress();
}

function renderTodayPlan() {
    const container = document.getElementById("todayPlan");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (subjects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <h3>Your study plan is empty</h3>
                <p>Add subjects to generate a study plan.</p>
            </div>
        `;

        return;
    }

    const sorted = [...subjects].sort(
        (a, b) => getPriority(b).score - getPriority(a).score
    );

    sorted.slice(0, 4).forEach(subject => {
        const priority = getPriority(subject);

        const item = document.createElement("div");

        item.className = "plan-item";

        item.innerHTML = `
            <div class="plan-icon">
                <i class="fas fa-book"></i>
            </div>

            <div class="plan-info">
                <strong>${escapeHTML(subject.name)}</strong>
                <span>${getProgress(subject)}% completed · ${getSuggestedMinutes(subject)} min suggested</span>
            </div>

            <span class="priority-badge ${priority.className}">
                ${priority.label}
            </span>
        `;

        container.appendChild(item);
    });
}

function getSuggestedMinutes(subject) {
    const priority = getPriority(subject);

    if (priority.label === "High") {
        return 50;
    }

    if (priority.label === "Medium") {
        return 35;
    }

    return 25;
}

function renderDeadlines() {
    const container = document.getElementById("deadlineList");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const deadlines = assignments
        .filter(item => !item.completed)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 4);

    if (deadlines.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-check-circle"></i>
                <h3>No upcoming deadlines</h3>
                <p>You are all caught up.</p>
            </div>
        `;

        return;
    }

    deadlines.forEach(item => {
        const date = formatShortDate(item.dueDate);

        const element = document.createElement("div");

        element.className = "deadline-item";

        element.innerHTML = `
            <div class="date-box">
                <strong>${date.day}</strong>
                <span>${date.month}</span>
            </div>

            <div class="deadline-info">
                <strong>${escapeHTML(item.title)}</strong>
                <span>${escapeHTML(item.subject || "Academic task")}</span>
            </div>
        `;

        container.appendChild(element);
    });
}

function renderAssignments() {
    const container = document.getElementById("assignmentList");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    let filtered = [...assignments];

    if (currentAssignmentFilter === "pending") {
        filtered = filtered.filter(item => !item.completed);
    }

    if (currentAssignmentFilter === "completed") {
        filtered = filtered.filter(item => item.completed);
    }

    const typeFilter = document.getElementById("assignmentFilter")?.value || "all";

    if (typeFilter !== "all") {
        filtered = filtered.filter(item => item.type === typeFilter);
    }

    filtered.sort(
        (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
    );

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-list-check"></i>
                <h3>No assignments found</h3>
                <p>Add an assignment to start tracking your tasks.</p>
            </div>
        `;

        updateAssignmentStats();

        return;
    }

    filtered.forEach(item => {
        const row = document.createElement("div");

        row.className = `assignment-row ${item.completed ? "completed" : ""}`;

        row.innerHTML = `
            <input
                type="checkbox"
                class="assignment-check"
                ${item.completed ? "checked" : ""}
                data-toggle-assignment="${item.id}"
            >

            <div class="assignment-info">
                <strong>${escapeHTML(item.title)}</strong>
                <span>${escapeHTML(item.subject || "General")}</span>
            </div>

            <span class="assignment-type">
                ${escapeHTML(item.type)}
            </span>

            <div class="assignment-date">
                ${formatDate(item.dueDate)}
            </div>

            <button class="row-delete" data-delete-assignment="${item.id}" title="Delete">
                <i class="fas fa-trash"></i>
            </button>
        `;

        container.appendChild(row);
    });

    document.querySelectorAll("[data-toggle-assignment]").forEach(input => {
        input.addEventListener("change", () => {
            toggleAssignment(Number(input.dataset.toggleAssignment));
        });
    });

    document.querySelectorAll("[data-delete-assignment]").forEach(button => {
        button.addEventListener("click", () => {
            deleteAssignment(Number(button.dataset.deleteAssignment));
        });
    });

    updateAssignmentStats();
}

function updateAssignmentStats() {
    const total = assignments.length;

    const completed = assignments.filter(
        item => item.completed
    ).length;

    const pending = total - completed;

    setText("totalAssignments", total);
    setText("pendingAssignments", pending);
    setText("completedAssignments", completed);
    setText("assignmentCount", pending);
}

function toggleAssignment(id) {
    const assignment = assignments.find(item => item.id === id);

    if (!assignment) {
        return;
    }

    assignment.completed = !assignment.completed;

    saveData(STORAGE_KEYS.assignments, assignments);

    renderAll();

    showToast(
        assignment.completed
            ? "Assignment completed."
            : "Assignment marked as pending."
    );
}

function deleteAssignment(id) {
    assignments = assignments.filter(item => item.id !== id);

    saveData(STORAGE_KEYS.assignments, assignments);

    renderAll();

    showToast("Assignment deleted.");
}

function populateAssignmentSubjects() {
    const select = document.getElementById("assignmentSubject");

    if (!select) {
        return;
    }

    select.innerHTML = "";

    if (subjects.length === 0) {
        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Add a subject first";

        select.appendChild(option);

        return;
    }

    subjects.forEach(subject => {
        const option = document.createElement("option");

        option.value = subject.name;
        option.textContent = subject.name;

        select.appendChild(option);
    });
}

function populateSessionSubjects() {
    const select = document.getElementById("sessionSubject");

    if (!select) {
        return;
    }

    select.innerHTML = "";

    if (subjects.length === 0) {
        const option = document.createElement("option");

        option.value = "";
        option.textContent = "Add a subject first";

        select.appendChild(option);

        return;
    }

    subjects.forEach(subject => {
        const option = document.createElement("option");

        option.value = subject.name;
        option.textContent = subject.name;

        select.appendChild(option);
    });
}

function renderTimetable() {
    const container = document.getElementById("timetableContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ];

    days.forEach(day => {
        const column = document.createElement("div");

        column.className = "day-column";

        const daySessions = sessions
            .filter(session => session.day === day)
            .sort((a, b) => a.time.localeCompare(b.time));

        column.innerHTML = `
            <div class="day-header">
                <strong>${day}</strong>
                <span>${daySessions.length} session${daySessions.length === 1 ? "" : "s"}</span>
            </div>

            <div class="day-sessions">
                ${
                    daySessions.length
                        ? daySessions.map(session => `
                            <div class="session-card">
                                <strong>${escapeHTML(session.subject)}</strong>
                                <span>${formatTime(session.time)} · ${session.duration} min</span>

                                <div class="session-actions">
                                    <span></span>

                                    <button
                                        data-delete-session="${session.id}"
                                        title="Delete session">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        `).join("")
                        : `
                            <div class="no-session">
                                No study session
                            </div>
                        `
                }
            </div>
        `;

        container.appendChild(column);
    });

    document.querySelectorAll("[data-delete-session]").forEach(button => {
        button.addEventListener("click", () => {
            deleteSession(Number(button.dataset.deleteSession));
        });
    });
}

function formatTime(time) {
    if (!time) {
        return "";
    }

    const [hour, minute] = time.split(":");

    const date = new Date();

    date.setHours(Number(hour));
    date.setMinutes(Number(minute));

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit"
    });
}

function deleteSession(id) {
    sessions = sessions.filter(item => item.id !== id);

    saveData(STORAGE_KEYS.sessions, sessions);

    renderAll();

    showToast("Study session deleted.");
}

function renderProgress() {
    const overall = subjects.length
        ? Math.round(
            subjects.reduce(
                (sum, subject) => sum + getProgress(subject),
                0
            ) / subjects.length
        )
        : 0;

    setText("overallProgressText", `${overall}%`);
    setText("progressDays", sessions.length);

    updateProgressCircle(overall);

    const container = document.getElementById("subjectProgressList");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (subjects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <h3>No progress data</h3>
                <p>Add subjects to see your progress report.</p>
            </div>
        `;

        return;
    }

    subjects.forEach(subject => {
        const progress = getProgress(subject);

        const row = document.createElement("div");

        row.className = "subject-progress-item";

        row.innerHTML = `
            <strong>${escapeHTML(subject.name)}</strong>

            <div class="progress-track">
                <div class="progress-fill" style="width:${progress}%"></div>
            </div>

            <span>${progress}%</span>
        `;

        container.appendChild(row);
    });

    renderAchievements(overall);
}

function updateProgressCircle(progress) {
    const circle = document.querySelector(".progress-circle");

    if (!circle) {
        return;
    }

    const degrees = progress * 3.6;

    circle.style.background = `
        conic-gradient(
            var(--primary) ${degrees}deg,
            ${document.body.classList.contains("dark") ? "#263247" : "#e9edf5"} ${degrees}deg
        )
    `;
}

function renderAchievements(overall) {
    const container = document.getElementById("achievementGrid");

    if (!container) {
        return;
    }

    const achievements = [
        {
            title: "First Step",
            description: "Add your first subject",
            icon: "fa-flag",
            unlocked: subjects.length >= 1
        },
        {
            title: "Planner",
            description: "Create a study session",
            icon: "fa-calendar-check",
            unlocked: sessions.length >= 1
        },
        {
            title: "Consistent",
            description: "Complete 3 sessions",
            icon: "fa-fire",
            unlocked: sessions.length >= 3
        },
        {
            title: "50% Club",
            description: "Reach 50% progress",
            icon: "fa-star",
            unlocked: overall >= 50
        }
    ];

    container.innerHTML = "";

    achievements.forEach(item => {
        const achievement = document.createElement("div");

        achievement.className = "achievement";

        achievement.style.opacity = item.unlocked ? "1" : "0.45";

        achievement.innerHTML = `
            <div class="achievement-icon">
                <i class="fas ${item.icon}"></i>
            </div>

            <h4>${item.title}</h4>

            <p>${item.description}</p>
        `;

        container.appendChild(achievement);
    });
}

function updateWeeklyProgress() {
    const weeklySessions = sessions.filter(session => {
        return isSessionFromCurrentWeek(session);
    });

    const target = 7;

    const percentage = Math.min(
        100,
        Math.round((weeklySessions.length / target) * 100)
    );

    setText("weeklyPercent", `${percentage}%`);

    const progressBar = document.getElementById("weeklyProgress");

    if (progressBar) {
        progressBar.style.width = `${percentage}%`;
    }
}

function isSessionFromCurrentWeek(session) {
    if (!session.date) {
        return false;
    }

    const sessionDate = new Date(`${session.date}T00:00:00`);

    const today = new Date();

    const day = today.getDay();

    const diff = day === 0 ? 6 : day - 1;

    const monday = new Date(today);

    monday.setDate(today.getDate() - diff);
    monday.setHours(0, 0, 0, 0);

    return sessionDate >= monday;
}

function calculateStreak() {
    if (sessions.length === 0) {
        return 0;
    }

    const dates = sessions
        .filter(session => session.date)
        .map(session => session.date);

    const uniqueDates = [...new Set(dates)].sort().reverse();

    if (uniqueDates.length === 0) {
        return 0;
    }

    let streak = 0;

    let current = new Date();

    current.setHours(0, 0, 0, 0);

    for (let i = 0; i < uniqueDates.length; i++) {
        const expected = current.toISOString().split("T")[0];

        if (uniqueDates[i] === expected) {
            streak++;

            current.setDate(current.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}

function setupSettings() {
    const settingsForm = document.getElementById("settingsForm");

    settingsForm?.addEventListener("submit", event => {
        event.preventDefault();

        settings.name =
            document.getElementById("studentName").value.trim() ||
            "Student";

        settings.course =
            document.getElementById("courseName").value.trim() ||
            "B.Tech CSE";

        settings.studyDuration =
            document.getElementById("studyDuration").value;

        settings.breakDuration =
            document.getElementById("breakDuration").value;

        saveData(STORAGE_KEYS.settings, settings);

        updateProfile();
        updateGreeting();

        showToast("Profile settings saved.");
    });

    document.getElementById("studyDuration")?.addEventListener("change", event => {
        settings.studyDuration = event.target.value;

        saveData(STORAGE_KEYS.settings, settings);

        showToast("Study duration updated.");
    });

    document.getElementById("breakDuration")?.addEventListener("change", event => {
        settings.breakDuration = event.target.value;

        saveData(STORAGE_KEYS.settings, settings);

        showToast("Break duration updated.");
    });

    document.getElementById("darkMode")?.addEventListener("change", event => {
        settings.darkMode = event.target.checked;

        saveData(STORAGE_KEYS.settings, settings);

        applyTheme();

        updateProgressCircle(
            subjects.length
                ? Math.round(
                    subjects.reduce(
                        (sum, subject) => sum + getProgress(subject),
                        0
                    ) / subjects.length
                )
                : 0
        );
    });
}

function applySettings() {
    const studentName = document.getElementById("studentName");
    const courseName = document.getElementById("courseName");
    const studyDuration = document.getElementById("studyDuration");
    const breakDuration = document.getElementById("breakDuration");
    const darkMode = document.getElementById("darkMode");

    if (studentName) {
        studentName.value = settings.name;
    }

    if (courseName) {
        courseName.value = settings.course;
    }

    if (studyDuration) {
        studyDuration.value = settings.studyDuration;
    }

    if (breakDuration) {
        breakDuration.value = settings.breakDuration;
    }

    if (darkMode) {
        darkMode.checked = Boolean(settings.darkMode);
    }

    applyTheme();
}

function applyTheme() {
    document.body.classList.toggle(
        "dark",
        Boolean(settings.darkMode)
    );
}

function updateProfile() {
    const name = settings.name || "Student";
    const course = settings.course || "B.Tech CSE";

    setText("profileName", name);
    setText("profileCourse", course);

    const initials = getInitials(name);

    setText("profileAvatar", initials);
    setText("topAvatar", initials);
}

function updateGreeting() {
    const name = settings.name || "Student";

    const hour = new Date().getHours();

    let greeting = "Good evening";

    if (hour < 12) {
        greeting = "Good morning";
    } else if (hour < 17) {
        greeting = "Good afternoon";
    }

    setText(
        "welcomeHeading",
        `${greeting}, ${name} 👋`
    );

    setText(
        "greeting",
        "Plan your study time and stay consistent."
    );
}

function getInitials(name) {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map(word => word[0].toUpperCase())
        .join("") || "S";
}

function setupSearch() {
    const input = document.getElementById("searchInput");

    if (!input) {
        return;
    }

    input.addEventListener("input", () => {
        const query = input.value.toLowerCase().trim();

        if (!query) {
            renderSubjects();

            return;
        }

        const filtered = subjects.filter(subject => {
            return subject.name.toLowerCase().includes(query);
        });

        renderFilteredSubjects(filtered);
    });
}

function renderFilteredSubjects(filteredSubjects) {
    const container = document.getElementById("subjectsContainer");

    if (!container) {
        return;
    }

    container.innerHTML = "";

    if (filteredSubjects.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No subjects found</h3>
                <p>Try another search term.</p>
            </div>
        `;

        return;
    }

    filteredSubjects.forEach(subject => {
        const progress = getProgress(subject);
        const priority = getPriority(subject);

        const card = document.createElement("div");

        card.className = "subject-card";

        card.innerHTML = `
            <div class="subject-top">
                <div class="subject-icon">
                    <i class="fas fa-book"></i>
                </div>

                <span class="priority-badge ${priority.className}">
                    ${priority.label}
                </span>
            </div>

            <h3>${escapeHTML(subject.name)}</h3>

            <div class="subject-meta">
                <span>${subject.completed}/${subject.total} topics</span>
                <span>${getExamText(subject.examDate)}</span>
            </div>

            <div class="progress-track">
                <div class="progress-fill" style="width:${progress}%"></div>
            </div>

            <div class="subject-bottom">
                <span>${progress}% completed</span>

                <button class="delete-btn" data-delete-subject="${subject.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        container.appendChild(card);
    });

    document.querySelectorAll("[data-delete-subject]").forEach(button => {
        button.addEventListener("click", () => {
            deleteSubject(Number(button.dataset.deleteSubject));
        });
    });
}

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");

    if (!toast || !toastMessage) {
        return;
    }

    toastMessage.textContent = message;

    toast.classList.add("show");

    clearTimeout(window.toastTimer);

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}