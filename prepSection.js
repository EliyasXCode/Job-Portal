// PrepJobs Preparation Hub Engine: Aptitude, Core CS Subjects, and HR Simulator

// State values
let activeAptitudeModule = "quant-pct";
let currentQuizIndex = 0;
let quizScore = 0;
let quizTimerVal = 60;
let quizTimerId = null;

let currentHRMode = "general";
let currentHRIndex = 0;
let hrScores = { comm: 0, prob: 0, lead: 0 };
let hrFeedbackLogs = [];

// 1. INITIALIZE PREP HUB
function initPrepSection() {
    // Sub-tab Navigation
    document.querySelectorAll("#prep-tab .sub-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            const subviewId = tab.getAttribute("data-subtab");
            switchSubview(subviewId, tab);
        });
    });

    // Aptitude Module Links
    document.querySelectorAll(".module-link").forEach(link => {
        link.addEventListener("click", () => {
            document.querySelectorAll(".module-link").forEach(l => l.classList.remove("active"));
            link.classList.add("active");
            activeAptitudeModule = link.getAttribute("data-module");
            loadAptitudeModule();
        });
    });

    // CS Core Cards binding
    document.querySelectorAll(".subject-card").forEach(card => {
        card.addEventListener("click", () => {
            const subject = card.getAttribute("data-subject");
            openSubjectDetails(subject);
        });
    });
    
    document.querySelector(".back-to-grid-btn").addEventListener("click", () => {
        document.getElementById("subject-detail-panel").classList.add("hidden");
        document.querySelector(".tech-subjects-grid").classList.remove("hidden");
    });

    // HR Simulator triggers
    document.getElementById("start-hr-btn").addEventListener("click", startHRInterview);
    document.getElementById("quit-hr-btn").addEventListener("click", quitHRInterview);
    document.getElementById("restart-hr-btn").addEventListener("click", resetHRIntro);

    // Initial renders
    loadAptitudeModule();
}

// Subview router
function switchSubview(subviewId, tabEl) {
    document.querySelectorAll("#prep-tab .sub-tab").forEach(t => t.classList.remove("active"));
    tabEl.classList.add("active");

    document.querySelectorAll("#prep-tab .sub-view").forEach(view => {
        if (view.id === `${subviewId}-subview`) {
            view.classList.add("active");
        } else {
            view.classList.remove("active");
        }
    });

    // Cancel active quiz timers if swapping away from aptitude
    if (subviewId !== "aptitude" && quizTimerId) {
        clearInterval(quizTimerId);
    }
}

// 2. APTITUDE ENGINE
function loadAptitudeModule() {
    const data = aptitudeDb[activeAptitudeModule];
    if (!data) return;

    // Load Notes
    const notesView = document.getElementById("aptitude-notes-view");
    notesView.innerHTML = `
        <h2>${data.title} Study Notes</h2>
        <p>${data.notes}</p>
        <div class="formula-grid">
            ${data.formulas.map(f => `
                <div class="formula-card">
                    <strong>${f.name}</strong>
                    <p class="font-mono" style="color:var(--accent-cyan); font-weight:600;">${f.formula}</p>
                </div>
            `).join("")}
        </div>
    `;

    // Reset and Load Quiz
    currentQuizIndex = 0;
    quizScore = 0;
    loadQuizQuestion();
}

function loadQuizQuestion() {
    const data = aptitudeDb[activeAptitudeModule];
    const quizView = document.getElementById("aptitude-quiz-view");
    
    if (quizTimerId) clearInterval(quizTimerId);

    if (currentQuizIndex >= data.questions.length) {
        // Render Final Score Card
        const finalPct = Math.round((quizScore / data.questions.length) * 100);
        quizView.innerHTML = `
            <div style="text-align:center; padding: 24px 0;">
                <i class="fa-solid fa-square-poll-vertical" style="font-size:48px; color:var(--accent-violet); margin-bottom:12px;"></i>
                <h3 style="font-size:20px;">Quiz Completed!</h3>
                <p style="font-size:14px; color:var(--text-secondary); margin-bottom:16px;">You scored <strong>${quizScore} out of ${data.questions.length}</strong> (${finalPct}%)</p>
                <div class="progress-bar-track" style="margin: 0 auto 24px auto; max-width:200px;">
                    <div class="progress-bar-fill" style="width: ${finalPct}%"></div>
                </div>
                <button class="primary-btn" onclick="loadAptitudeModule()">Retake Practice</button>
            </div>
        `;
        
        // Save history & award points
        state.quizHistory.push({
            module: activeAptitudeModule,
            title: data.title,
            score: quizScore,
            total: data.questions.length,
            scorePercentage: finalPct
        });
        saveState("quizHistory");
        awardPoints(finalPct, `Completed ${data.title} Aptitude practice`);

        // Check if checklist item needs update (Item 1: Complete 1st Aptitude)
        const checklistItems = document.querySelectorAll(".checklist-interactive li");
        if (checklistItems.length > 1 && !checklistItems[1].classList.contains("checked")) {
            checklistItems[1].click();
        }
        return;
    }

    const q = data.questions[currentQuizIndex];
    quizView.innerHTML = `
        <div class="quiz-header" style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <span style="font-size:12px; font-weight:600; color:var(--text-muted);">Question ${currentQuizIndex + 1} of ${data.questions.length}</span>
            <span class="quiz-timer" id="timer-box"><i class="fa-solid fa-clock"></i> 60s</span>
        </div>
        <div class="quiz-q-box">
            <p class="quiz-question">${q.text}</p>
            <div class="quiz-options">
                ${q.options.map((opt, idx) => `
                    <button class="quiz-opt-btn" onclick="selectQuizOption(${idx}, this)">
                        <span>${opt}</span>
                    </button>
                `).join("")}
            </div>
        </div>
        <div id="quiz-result-explain" class="hidden">
            <div class="quiz-explanation">
                <strong><i class="fa-solid fa-circle-info"></i> Explanation:</strong>
                <p style="margin-top:6px; white-space:pre-line;">${q.explanation}</p>
            </div>
            <button class="primary-btn mt-4" style="float:right;" onclick="nextQuizQuestion()">Next Question <i class="fa-solid fa-arrow-right"></i></button>
        </div>
    `;

    // Start timer countdown
    quizTimerVal = 60;
    quizTimerId = setInterval(() => {
        quizTimerVal--;
        const timerBox = document.getElementById("timer-box");
        if (timerBox) {
            timerBox.textContent = `${quizTimerVal}s`;
            if (quizTimerVal <= 10) {
                timerBox.style.color = "var(--accent-red)";
            }
        }
        if (quizTimerVal <= 0) {
            clearInterval(quizTimerId);
            // Times out, show correct answer automatically
            selectQuizOption(-1);
        }
    }, 1000);
}

function selectQuizOption(selectedIdx, btnEl) {
    if (quizTimerId) clearInterval(quizTimerId);

    const data = aptitudeDb[activeAptitudeModule];
    const q = data.questions[currentQuizIndex];
    const optionBtns = document.querySelectorAll(".quiz-options .quiz-opt-btn");

    // Disable all options
    optionBtns.forEach(btn => btn.disabled = true);

    if (selectedIdx === q.correctIndex) {
        if (btnEl) btnEl.classList.add("correct");
        quizScore++;
        showToast("Correct Answer! +10 XP");
    } else {
        if (btnEl) btnEl.classList.add("incorrect");
        // Highlight correct option
        optionBtns[q.correctIndex].classList.add("correct");
        showToast("Incorrect Answer!");
    }

    // Show Explanation
    document.getElementById("quiz-result-explain").classList.remove("hidden");
}

function nextQuizQuestion() {
    currentQuizIndex++;
    loadQuizQuestion();
}

// 3. CORE CS SUBJECTS
function openSubjectDetails(subjectId) {
    const data = csCoreDb[subjectId];
    if (!data) return;

    document.querySelector(".tech-subjects-grid").classList.add("hidden");
    const detailPanel = document.getElementById("subject-detail-panel");
    const content = document.getElementById("subject-detail-content");

    content.innerHTML = `
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:12px;">
            <div class="subject-icon bg-cyan"><i class="fa-solid fa-book"></i></div>
            <h2 style="margin:0;">${data.title}</h2>
        </div>
        <p style="color:var(--text-secondary); margin-bottom:20px;">${data.desc}</p>
        
        <div style="display:flex; flex-direction:column; gap:16px;">
            ${data.questions.map((item, idx) => `
                <div class="qa-card glass-card">
                    <div class="qa-question"><i class="fa-solid fa-circle-question"></i> Q${idx+1}: ${item.q}</div>
                    <div class="qa-answer" style="white-space:pre-line;">${item.a}</div>
                </div>
            `).join("")}
        </div>
    `;

    detailPanel.classList.remove("hidden");
}

// 4. HR SIMULATOR
function resetHRIntro() {
    document.getElementById("hr-report-screen").classList.add("hidden");
    document.getElementById("hr-chat-screen").classList.add("hidden");
    document.getElementById("hr-intro-screen").classList.remove("hidden");
}

function startHRInterview() {
    currentHRMode = document.getElementById("hr-interview-mode").value;
    currentHRIndex = 0;
    hrScores = { comm: 50, prob: 50, lead: 50 }; // base scores out of 100
    hrFeedbackLogs = [];

    document.getElementById("hr-intro-screen").classList.add("hidden");
    document.getElementById("hr-chat-screen").classList.remove("hidden");

    // Clear messages
    const chatBox = document.getElementById("hr-chat-messages");
    chatBox.innerHTML = "";

    // Welcome bot bubble
    appendBotMessage("Hello! Let's get started. I will be evaluating your answers based on key professional parameters. Take your time to review the options.");

    setTimeout(loadHRQuestion, 1500);
}

function quitHRInterview() {
    resetHRIntro();
    showToast("Interview Simulator ended.");
}

function loadHRQuestion() {
    const data = hrDialogDb[currentHRMode] || hrDialogDb["general"];
    
    if (currentHRIndex >= data.questions.length) {
        finishHRInterview();
        return;
    }

    // Update progress indicator
    document.getElementById("interview-progress-pill").textContent = `Question ${currentHRIndex + 1} of ${data.questions.length}`;

    const q = data.questions[currentHRIndex];
    appendBotMessage(q.question);

    // Populate Option Buttons
    const inputArea = document.getElementById("hr-chat-input-area");
    inputArea.innerHTML = "";
    
    q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.className = "chat-option-btn";
        btn.textContent = opt.text;
        btn.onclick = () => selectHROption(opt);
        inputArea.appendChild(btn);
    });
}

function selectHROption(opt) {
    // Clear options panel to prevent duplicate clicks
    const inputArea = document.getElementById("hr-chat-input-area");
    inputArea.innerHTML = `<span style="font-size:12px; color:var(--text-muted);"><i class="fa-solid fa-spinner fa-spin"></i>Sarah is reviewing your response...</span>`;

    // Append User Answer bubble
    appendUserMessage(opt.text);

    // Update Scores
    hrScores.comm = Math.min(100, hrScores.comm + (opt.score.comm - 10));
    hrScores.prob = Math.min(100, hrScores.prob + (opt.score.prob - 10));
    hrScores.lead = Math.min(100, hrScores.lead + (opt.score.lead - 10));

    // Save logs
    hrFeedbackLogs.push(opt.feedback);

    // Dynamic Bot review delay
    setTimeout(() => {
        appendBotMessage(`Thanks for sharing that response. ${opt.feedback}`);
        
        currentHRIndex++;
        
        setTimeout(() => {
            loadHRQuestion();
        }, 2000);
    }, 1500);
}

function appendBotMessage(text) {
    const chatBox = document.getElementById("hr-chat-messages");
    const msg = document.createElement("div");
    msg.className = "msg msg-bot";
    msg.innerHTML = `
        <div class="interviewer-avatar" style="width:30px; height:30px; font-size:12px;"><i class="fa-solid fa-user-ninja"></i></div>
        <div class="msg-bubble">${text}</div>
    `;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function appendUserMessage(text) {
    const chatBox = document.getElementById("hr-chat-messages");
    const msg = document.createElement("div");
    msg.className = "msg msg-user";
    msg.innerHTML = `<div class="msg-bubble">${text}</div>`;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function finishHRInterview() {
    document.getElementById("hr-chat-screen").classList.add("hidden");
    const reportScreen = document.getElementById("hr-report-screen");
    reportScreen.classList.remove("hidden");

    // Calc overall score
    const avgScore = Math.round((hrScores.comm + hrScores.prob + hrScores.lead) / 3);
    document.getElementById("hr-final-score").textContent = `${avgScore}%`;

    // Render bars
    document.getElementById("dim-comm").style.width = `${hrScores.comm}%`;
    document.getElementById("dim-prob").style.width = `${hrScores.prob}%`;
    document.getElementById("dim-lead").style.width = `${hrScores.lead}%`;

    // Render review checklist
    const logsContainer = document.getElementById("hr-feedback-list");
    logsContainer.innerHTML = "<h3>Recruiter Observations</h3>";
    
    hrFeedbackLogs.forEach((log, idx) => {
        const isGood = log.includes("Great") || log.includes("Excellent") || log.includes("Perfect") || log.includes("Brilliant");
        logsContainer.innerHTML += `
            <div class="feedback-card ${isGood ? 'fb-good' : 'fb-delta'}">
                <strong>Question ${idx+1} Evaluation:</strong>
                <p>${log}</p>
            </div>
        `;
    });

    // Save XP
    awardPoints(150, "Completed HR Mock Interview Simulator");
    
    // Check if checklist item needs update (Item 3: Practice HR Roleplay)
    const checklistItems = document.querySelectorAll(".checklist-interactive li");
    if (checklistItems.length > 3 && !checklistItems[3].classList.contains("checked")) {
        checklistItems[3].click();
    }
}

// Expose elements globally
window.initPrepSection = initPrepSection;
window.loadAptitudeModule = loadAptitudeModule;
window.selectQuizOption = selectQuizOption;
window.nextQuizQuestion = nextQuizQuestion;
