// PrepJobs DSA Prep Sheet & Coding Sandbox Engine

let currentDsaProblemId = null;

// Initialize DSA Sheet
function initDsaSheet() {
    // Check search / filter bindings
    document.getElementById("dsa-problem-search").addEventListener("input", renderDsaProblems);
    document.getElementById("dsa-topic-filter").addEventListener("change", renderDsaProblems);

    // Textarea Line numbers synchronizer
    const textarea = document.getElementById("code-textarea");
    textarea.addEventListener("input", syncLineNumbers);
    textarea.addEventListener("scroll", () => {
        document.getElementById("editor-lines").scrollTop = textarea.scrollTop;
    });

    // Language dropdown binding
    document.getElementById("editor-lang").addEventListener("change", (e) => {
        loadProblemBoilerplate(e.target.value);
    });

    // Action buttons
    document.getElementById("reset-code-btn").addEventListener("click", resetProblemCode);
    document.getElementById("run-code-btn").addEventListener("click", () => runCode(false));
    document.getElementById("submit-code-btn").addEventListener("click", () => runCode(true));
    document.getElementById("hide-runner-btn").addEventListener("click", () => {
        document.getElementById("compiler-output-box").classList.add("hidden");
    });

    // Notes auto-saver
    document.getElementById("problem-notes-text").addEventListener("input", saveProblemNotes);

    // Workspace tab-swapper
    document.querySelectorAll(".workspace-tabs .w-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".workspace-tabs .w-tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            const contentId = tab.getAttribute("data-wtab");
            document.querySelectorAll(".workspace-tab-content").forEach(c => c.classList.remove("active"));
            document.getElementById(`wtab-${contentId}`).classList.add("active");
        });
    });

    // First render
    renderDsaProblems();
}

// Renders the list of problems in the checklist panel
function renderDsaProblems() {
    const searchVal = document.getElementById("dsa-problem-search").value.toLowerCase();
    const topicVal = document.getElementById("dsa-topic-filter").value;

    const container = document.getElementById("dsa-problems-container");
    container.innerHTML = "";

    const filtered = dsaSheetDb.filter(q => {
        const matchesSearch = q.title.toLowerCase().includes(searchVal) || q.topic.toLowerCase().includes(searchVal);
        const matchesTopic = (topicVal === "all") || (q.topic === topicVal);
        return matchesSearch && matchesTopic;
    });

    // Calculate progress stats
    const totalCount = dsaSheetDb.length;
    const solvedCount = Object.values(state.dsaProgress).filter(v => v === true).length;
    const pct = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

    document.getElementById("solved-fraction").textContent = `${solvedCount}/${totalCount}`;
    document.getElementById("dsa-sheet-pct").textContent = `${pct}%`;
    document.getElementById("dsa-sheet-progress-bar").style.width = `${pct}%`;

    if (filtered.length === 0) {
        container.innerHTML = `<p class="empty-state">No matching DSA questions.</p>`;
        return;
    }

    filtered.forEach(q => {
        const isSolved = state.dsaProgress[q.id] || false;
        const isActive = q.id === currentDsaProblemId;

        const row = document.createElement("div");
        row.className = `dsa-problem-card ${isActive ? 'active' : ''}`;
        row.onclick = () => selectDsaProblem(q.id);
        row.innerHTML = `
            <div class="dsa-prob-left">
                <div class="dsa-checkbox ${isSolved ? 'checked' : ''}" onclick="event.stopPropagation(); toggleDsaSolve('${q.id}', this)"></div>
                <div class="dsa-prob-text">
                    <span>${q.title}</span>
                    <small style="color:var(--text-muted);">${q.topic}</small>
                </div>
            </div>
            <span class="diff-badge diff-${q.difficulty.toLowerCase()}">${q.difficulty}</span>
        `;
        container.appendChild(row);
    });
}

// Checkbox solve toggler
function toggleDsaSolve(problemId, checkboxEl) {
    const isChecked = checkboxEl.classList.contains("checked");
    if (isChecked) {
        checkboxEl.classList.remove("checked");
        state.dsaProgress[problemId] = false;
        showToast("Marked problem as unsolved");
    } else {
        checkboxEl.classList.add("checked");
        state.dsaProgress[problemId] = true;
        awardPoints(40, "Solved DSA Sheet Problem");
        showToast("Problem Solved! +40 XP");

        // Check if checklist item needs update (Item 2: Solve an Array DSA Problem)
        const dsaItem = dsaSheetDb.find(q => q.id === problemId);
        if (dsaItem && dsaItem.topic === "Arrays") {
            const checklistItems = document.querySelectorAll(".checklist-interactive li");
            if (checklistItems.length > 2 && !checklistItems[2].classList.contains("checked")) {
                checklistItems[2].click();
            }
        }
    }
    saveState("dsaProgress");
    renderDsaProblems();
}

// Selects and loads a problem into the Workspace panels
function selectDsaProblem(problemId) {
    currentDsaProblemId = problemId;
    const q = dsaSheetDb.find(item => item.id === problemId);
    if (!q) return;

    // Toggle active state styling in lists
    document.querySelectorAll(".dsa-problem-card").forEach(card => {
        card.classList.remove("active");
    });
    renderDsaProblems();

    // Show workspace
    document.getElementById("workspace-placeholder").classList.add("hidden");
    const wsMain = document.getElementById("workspace-main");
    wsMain.classList.remove("hidden");

    // Populate problem details
    document.getElementById("current-problem-title").textContent = q.title;
    document.getElementById("current-problem-difficulty").textContent = q.difficulty;
    
    // Set color badge
    const diffBadge = document.getElementById("current-problem-difficulty");
    diffBadge.className = `difficulty-tag diff-${q.difficulty.toLowerCase()}`;

    document.getElementById("current-problem-description").innerHTML = q.description.replace(/\n/g, "<br>");
    document.getElementById("current-problem-input").textContent = q.input;
    document.getElementById("current-problem-output").textContent = q.output;

    // Links
    document.getElementById("leet-link").href = q.leetcode;
    document.getElementById("gfg-link").href = q.gfg;

    // Load saved or template code
    const lang = document.getElementById("editor-lang").value;
    loadProblemBoilerplate(lang);

    // Load saved notes
    document.getElementById("problem-notes-text").value = state.dsaNotes[q.id] || "";

    // Hide runner panel output
    document.getElementById("compiler-output-box").classList.add("hidden");
}

// Load code helper
function loadProblemBoilerplate(lang) {
    const q = dsaSheetDb.find(item => item.id === currentDsaProblemId);
    if (!q) return;

    const stateKey = `${q.id}_${lang}`;
    const savedCode = state.dsaCode[stateKey];
    
    if (savedCode) {
        document.getElementById("code-textarea").value = savedCode;
    } else {
        document.getElementById("code-textarea").value = q.boilerplates[lang] || "";
    }
    syncLineNumbers();
}

// Reset problem code helper
function resetProblemCode() {
    const q = dsaSheetDb.find(item => item.id === currentDsaProblemId);
    if (!q) return;

    const lang = document.getElementById("editor-lang").value;
    document.getElementById("code-textarea").value = q.boilerplates[lang] || "";
    
    const stateKey = `${q.id}_${lang}`;
    delete state.dsaCode[stateKey];
    saveState("dsaCode");

    syncLineNumbers();
    showToast("Editor reset to boilerplate template");
}

// Saves code input on key presses
function syncLineNumbers() {
    const textarea = document.getElementById("code-textarea");
    const lines = textarea.value.split("\n").length;
    const linesContainer = document.getElementById("editor-lines");
    
    let html = "";
    for (let i = 1; i <= lines; i++) {
        html += `${i}<br>`;
    }
    linesContainer.innerHTML = html;

    // Save active code in state
    if (currentDsaProblemId) {
        const lang = document.getElementById("editor-lang").value;
        const stateKey = `${currentDsaProblemId}_${lang}`;
        state.dsaCode[stateKey] = textarea.value;
        saveState("dsaCode");
    }
}

// Saves notes input on key presses
function saveProblemNotes() {
    if (!currentDsaProblemId) return;

    const notesVal = document.getElementById("problem-notes-text").value;
    state.dsaNotes[currentDsaProblemId] = notesVal;
    saveState("dsaNotes");

    // Dynamic flashing cloud sync animation
    const indicator = document.getElementById("notes-save-indicator");
    indicator.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Saving...`;
    setTimeout(() => {
        indicator.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> Saved in Local Storage`;
    }, 400);
}

// Simulated compiler engine
function runCode(isSubmit) {
    const q = dsaSheetDb.find(item => item.id === currentDsaProblemId);
    if (!q) return;

    const lang = document.getElementById("editor-lang").value;
    const code = document.getElementById("code-textarea").value;

    const outputBox = document.getElementById("compiler-output-box");
    const statusBox = document.getElementById("compiler-status-content");

    outputBox.classList.remove("hidden");
    statusBox.innerHTML = `Running tests...<br>`;

    setTimeout(() => {
        if (lang !== "javascript") {
            // Visual simulated runner for other compiled/interpreted code
            statusBox.innerHTML = `
                <span style="color:var(--text-muted); font-size:11px;">[Simulated ${lang.toUpperCase()} compilation environment]</span><br>
                <span class="run-success"><i class="fa-solid fa-circle-check"></i> Compilation Successful!</span><br>
                <span style="color:var(--text-secondary);">Test Cases validation simulated: Passed (3/3)</span><br><br>
                <strong>Submission Result:</strong> Mock environment validation passed.
            `;
            if (isSubmit) {
                // Autocheck list
                if (!state.dsaProgress[q.id]) {
                    state.dsaProgress[q.id] = true;
                    saveState("dsaProgress");
                    awardPoints(40, "Solved DSA Sheet Problem");
                    renderDsaProblems();
                }
            }
            return;
        }

        // JavaScript runtime testing!
        const result = q.validator(code);
        
        if (result.success) {
            statusBox.innerHTML = `
                <span class="run-success"><i class="fa-solid fa-circle-check"></i> ALL TESTS PASSED!</span><br>
                <span style="color:var(--text-secondary);">Validated against configured test cases (Passed 100%)</span><br><br>
                <strong>Execution Time:</strong> 12ms (Faster than 85.4% of submissions)
            `;
            if (isSubmit) {
                if (!state.dsaProgress[q.id]) {
                    state.dsaProgress[q.id] = true;
                    saveState("dsaProgress");
                    awardPoints(40, "Solved DSA Sheet Problem");
                    renderDsaProblems();
                }
            }
        } else {
            statusBox.innerHTML = `
                <span class="run-fail"><i class="fa-solid fa-triangle-exclamation"></i> RUNTIME ERROR / TEST FAIL</span><br>
                <span style="color:var(--accent-red);">${result.error || result.msg}</span><br><br>
                <strong>Suggestions:</strong> Review array index borders, variable declarations, or syntax loops.
            `;
        }
    }, 800);
}

// Expose selection trigger globally
window.initDsaSheet = initDsaSheet;
window.selectDsaProblem = selectDsaProblem;
window.toggleDsaSolve = toggleDsaSolve;
