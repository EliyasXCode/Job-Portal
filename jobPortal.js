// PrepJobs Job Portal and Resume Analyzer Engine

let selectedJobId = null;

// Initialize Job Portal
function initJobPortal() {
    // Bind Job filters
    document.getElementById("job-search-input").addEventListener("input", filterAndRenderJobs);
    document.getElementById("filter-department").addEventListener("change", filterAndRenderJobs);
    document.getElementById("filter-experience").addEventListener("change", filterAndRenderJobs);
    document.querySelectorAll(".job-type-filter").forEach(cb => {
        cb.addEventListener("change", filterAndRenderJobs);
    });
    document.getElementById("reset-filters-btn").addEventListener("click", resetFilters);
    document.getElementById("sort-jobs").addEventListener("change", filterAndRenderJobs);

    // Bind Apply Form actions
    document.getElementById("job-apply-form").addEventListener("submit", handleApplySubmit);
    document.getElementById("close-apply-modal").addEventListener("click", () => toggleModal("job-apply-modal", false));
    document.getElementById("cancel-apply-btn").addEventListener("click", () => toggleModal("job-apply-modal", false));
    document.getElementById("generate-cover-btn").addEventListener("click", autoGenerateCoverLetter);

    // Bind Resume Analyzer triggers
    document.getElementById("resume-analyzer-trigger").addEventListener("click", () => {
        toggleModal("resume-analyzer-modal", true);
        // Pre-fill job desc if a job description exists
        if (selectedJobId) {
            const job = jobsDb.find(j => j.id === selectedJobId);
            if (job) {
                document.getElementById("analyzer-job-desc").value = `${job.title} at ${job.company}\n\nRequirements:\n${job.reqs.join("\n")}\n\nDescription:\n${job.desc}`;
            }
        }
    });
    document.getElementById("close-resume-modal").addEventListener("click", () => toggleModal("resume-analyzer-modal", false));
    document.getElementById("run-analyzer-btn").addEventListener("click", calculateATSScore);

    // Initial render
    filterAndRenderJobs();
}

// Modal Toggle Helper
function toggleModal(modalId, show) {
    const modal = document.getElementById(modalId);
    if (show) {
        modal.classList.remove("hidden");
    } else {
        modal.classList.add("hidden");
    }
}

// Filter and Render logic
function filterAndRenderJobs() {
    const searchVal = document.getElementById("job-search-input").value.toLowerCase();
    const deptVal = document.getElementById("filter-department").value;
    const expVal = document.getElementById("filter-experience").value;
    const sortVal = document.getElementById("sort-jobs").value;

    // Checked job types
    const activeTypes = Array.from(document.querySelectorAll(".job-type-filter:checked")).map(cb => cb.value);

    let filtered = jobsDb.filter(job => {
        // Search term check
        const matchesSearch = job.title.toLowerCase().includes(searchVal) || 
                              job.company.toLowerCase().includes(searchVal) ||
                              job.desc.toLowerCase().includes(searchVal);

        // Department check
        const matchesDept = (deptVal === "all") || (job.dept === deptVal);

        // Experience check
        const matchesExp = (expVal === "all") || (job.exp === expVal);

        // Job type check (Full-time, Internship, etc.)
        let matchesType = activeTypes.includes(job.type);
        if (activeTypes.includes("Remote Only") && !job.location.toLowerCase().includes("remote")) {
            matchesType = false;
        }

        return matchesSearch && matchesDept && matchesExp && matchesType;
    });

    // Sort
    if (sortVal === "salary") {
        // Sort highest base value (simple regex parsing)
        filtered.sort((a, b) => {
            const valA = parseInt(a.salary.replace(/[^0-9]/g, '')) || 0;
            const valB = parseInt(b.salary.replace(/[^0-9]/g, '')) || 0;
            return valB - valA;
        });
    }

    // Render counts
    document.getElementById("job-results-count").textContent = filtered.length;

    // Render Cards
    const container = document.getElementById("job-cards-list");
    container.innerHTML = "";

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="glass-card text-center py-8">
                <i class="fa-solid fa-face-frown" style="font-size:32px; color:var(--text-muted); margin-bottom:12px;"></i>
                <p>No jobs match your search parameters. Try clearing some filters!</p>
            </div>
        `;
        return;
    }

    filtered.forEach(job => {
        const isApplied = state.appliedJobs.includes(job.id);
        const isBookmarked = state.bookmarkedJobs.includes(job.id);

        const card = document.createElement("div");
        card.className = "job-card";
        card.innerHTML = `
            <div class="job-card-top">
                <div class="job-company-details">
                    <div class="company-logo-lg">${job.logo}</div>
                    <div class="job-title-wrapper">
                        <h2>${job.title}</h2>
                        <div class="company-sub">
                            <span><strong>${job.company}</strong></span>
                            <span>•</span>
                            <span><i class="fa-solid fa-location-dot"></i> ${job.location}</span>
                        </div>
                    </div>
                </div>
                <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" onclick="toggleBookmark('${job.id}', this)" title="${isBookmarked ? 'Bookmarked' : 'Bookmark'}">
                    <i class="fa-${isBookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
                </button>
            </div>

            <p style="font-size: 13.5px; color: var(--text-secondary); line-height: 1.5;">${job.desc}</p>

            <div class="job-tags">
                <span class="job-tag tag-cyan"><i class="fa-solid fa-clock"></i> ${job.type}</span>
                <span class="job-tag tag-violet"><i class="fa-solid fa-briefcase"></i> ${job.exp} Level</span>
                <span class="job-tag tag-amber"><i class="fa-solid fa-coins"></i> ${job.salary}</span>
            </div>

            <div class="job-card-bottom">
                <div class="job-meta-specs">
                    <span>Posted ${job.posted}</span>
                </div>
                <div class="job-actions">
                    <button class="secondary-btn" onclick="openJobDetails('${job.id}')">View Details</button>
                    <button class="${isApplied ? 'secondary-btn' : 'primary-btn'}" id="apply-btn-${job.id}" onclick="openApplyModal('${job.id}')" ${isApplied ? 'disabled' : ''}>
                        ${isApplied ? '<i class="fa-solid fa-circle-check" style="color:var(--accent-green)"></i> Applied' : 'Apply Now'}
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Reset filters helper
function resetFilters() {
    document.getElementById("job-search-input").value = "";
    document.getElementById("filter-department").value = "all";
    document.getElementById("filter-experience").value = "all";
    document.querySelectorAll(".job-type-filter").forEach((cb, idx) => {
        cb.checked = idx < 2; // Keep first two checked
    });
    filterAndRenderJobs();
}

// Bookmark toggler
function toggleBookmark(jobId, btnEl) {
    const idx = state.bookmarkedJobs.indexOf(jobId);
    if (idx > -1) {
        state.bookmarkedJobs.splice(idx, 1);
        btnEl.classList.remove("active");
        btnEl.innerHTML = `<i class="fa-regular fa-bookmark"></i>`;
        showToast("Removed from bookmarks");
    } else {
        state.bookmarkedJobs.push(jobId);
        btnEl.classList.add("active");
        btnEl.innerHTML = `<i class="fa-solid fa-bookmark"></i>`;
        showToast("Saved to bookmarks");
    }
    saveState("bookmarkedJobs");
}

// Opens job description modal with details
function openJobDetails(jobId) {
    selectedJobId = jobId;
    const job = jobsDb.find(j => j.id === jobId);
    if (!job) return;

    // We can render details directly in a detail viewer overlay or simple Alert dialog.
    // Let's create an elegant Details Modal dynamically!
    let detailsModal = document.getElementById("job-details-modal");
    if (!detailsModal) {
        detailsModal = document.createElement("div");
        detailsModal.id = "job-details-modal";
        detailsModal.className = "modal-overlay";
        document.body.appendChild(detailsModal);
    }
    
    const isApplied = state.appliedJobs.includes(job.id);

    detailsModal.innerHTML = `
        <div class="modal-box glass-card modal-lg">
            <div class="modal-header">
                <h2>Job Specifications</h2>
                <button class="close-modal-btn" onclick="document.getElementById('job-details-modal').remove()"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="modal-body" style="display:flex; flex-direction:column; gap:20px;">
                <div style="display:flex; align-items:center; gap:20px;">
                    <div class="company-logo-lg" style="width:64px; height:64px; font-size:28px;">${job.logo}</div>
                    <div>
                        <h2 style="font-size:22px; font-weight:700;">${job.title}</h2>
                        <p style="color:var(--text-secondary);">${job.company} • ${job.location}</p>
                    </div>
                </div>

                <div class="job-tags">
                    <span class="job-tag tag-cyan">${job.type}</span>
                    <span class="job-tag tag-violet">${job.exp} Experience</span>
                    <span class="job-tag tag-amber">${job.salary}</span>
                </div>

                <div>
                    <h3 style="font-size:15px; margin-bottom:8px;">About the Role</h3>
                    <p style="font-size:13.5px; color:var(--text-secondary); line-height:1.6;">${job.desc}</p>
                </div>

                <div>
                    <h3 style="font-size:15px; margin-bottom:8px;">Key Requirements</h3>
                    <ul style="padding-left:20px; font-size:13.5px; color:var(--text-secondary); display:flex; flex-direction:column; gap:6px;">
                        ${job.reqs.map(r => `<li>${r}</li>`).join("")}
                    </ul>
                </div>

                <div>
                    <h3 style="font-size:15px; margin-bottom:8px;">Primary Responsibilities</h3>
                    <ul style="padding-left:20px; font-size:13.5px; color:var(--text-secondary); display:flex; flex-direction:column; gap:6px;">
                        ${job.resps.map(r => `<li>${r}</li>`).join("")}
                    </ul>
                </div>

                <div>
                    <h3 style="font-size:15px; margin-bottom:8px;">Compensation & Benefits</h3>
                    <ul style="padding-left:20px; font-size:13.5px; color:var(--text-secondary); display:flex; flex-direction:column; gap:6px;">
                        ${job.benefits.map(b => `<li>${b}</li>`).join("")}
                    </ul>
                </div>

                <div class="form-actions" style="margin-top:20px; border-top:1px solid var(--glass-border); padding-top:20px;">
                    <button class="secondary-btn" onclick="document.getElementById('job-details-modal').remove()">Close Details</button>
                    <button class="${isApplied ? 'secondary-btn' : 'primary-btn'}" onclick="document.getElementById('job-details-modal').remove(); openApplyModal('${job.id}')" ${isApplied ? 'disabled' : ''}>
                        ${isApplied ? 'Applied' : 'Apply Now'}
                    </button>
                </div>
            </div>
        </div>
    `;
    detailsModal.classList.remove("hidden");
}

// Opens the apply form modal
function openApplyModal(jobId) {
    selectedJobId = jobId;
    const job = jobsDb.find(j => j.id === jobId);
    if (!job) return;

    document.getElementById("apply-job-title").textContent = `${job.title} at ${job.company}`;
    toggleModal("job-apply-modal", true);
}

// Auto-generates cover letter based on job requirements
function autoGenerateCoverLetter() {
    const job = jobsDb.find(j => j.id === selectedJobId);
    if (!job) return;

    const name = document.getElementById("apply-name").value || "Candidate";
    
    const coverText = `Dear Hiring Team at ${job.company},\n\nI am writing to express my enthusiastic interest in the ${job.title} position. With my background in ${job.dept} development and alignment with your key requirements, including ${job.reqs[0] || 'software scaling'}, I am confident that I can add value to your team immediately.\n\nI would love the opportunity to discuss how my technical expertise can translate to success for ${job.company}.\n\nSincerely,\n${name}`;
    
    document.getElementById("apply-cover").value = coverText;
    showToast("Cover Letter Auto-Generated!");
}

// Handles form submission for application
function handleApplySubmit(e) {
    e.preventDefault();
    if (!selectedJobId) return;

    state.appliedJobs.push(selectedJobId);
    saveState("appliedJobs");

    // Update buttons
    filterAndRenderJobs();
    toggleModal("job-apply-modal", false);

    // Reset Form
    document.getElementById("job-apply-form").reset();

    // Award XP
    awardPoints(100, "Successfully applied for a job");
    showToast("Application submitted successfully!");
    
    // Check if checklist item needs update (Item 0: Upload Resume/Apply)
    const checklistItems = document.querySelectorAll(".checklist-interactive li");
    if (checklistItems.length > 0 && !checklistItems[0].classList.contains("checked")) {
        checklistItems[0].click();
    }
}

// ATS Resume score calculator simulation
function calculateATSScore() {
    const resumeText = document.getElementById("analyzer-resume").value;
    const jobDesc = document.getElementById("analyzer-job-desc").value;

    if (!resumeText || !jobDesc) {
        showToast("Please fill in both textareas to analyze!");
        return;
    }

    // Keyword matching parser
    const commonKeywords = [
        "React", "Node", "JavaScript", "Python", "SQL", "DBMS", "Operating Systems", 
        "Computer Networks", "TypeScript", "HTML", "CSS", "Git", "Docker", "AWS", 
        "C++", "Java", "REST APIs", "System Design", "Agile", "Testing", "Kubernetes", 
        "Data Structures", "Algorithms", "Logical Reasoning", "Quantitative"
    ];

    const matched = [];
    const missing = [];

    commonKeywords.forEach(kw => {
        const regex = new RegExp(`\\b${kw}\\b`, "i");
        const inJob = regex.test(jobDesc);
        const inResume = regex.test(resumeText);

        if (inJob) {
            if (inResume) {
                matched.push(kw);
            } else {
                missing.push(kw);
            }
        }
    });

    // Score calculation
    let score = 50; // base score
    if (matched.length + missing.length > 0) {
        score = Math.round((matched.length / (matched.length + missing.length)) * 100);
    }
    
    // Min max constraints
    score = Math.max(25, Math.min(score, 98));

    // Render results
    const resultBox = document.getElementById("analyzer-result-box");
    const scoreVal = document.getElementById("ats-score-value");
    const verdictTitle = document.getElementById("ats-verdict-title");
    const verdictDesc = document.getElementById("ats-verdict-desc");
    const tipsList = document.getElementById("ats-tips-list");

    scoreVal.textContent = `${score}%`;
    resultBox.classList.remove("hidden");

    let verdict = "Needs Improvement";
    let desc = "Your resume has a weak keyword alignment with the job description. Try adding missing skills.";
    if (score >= 80) {
        verdict = "Excellent Match!";
        desc = "High compatibility score. Your resume is well-suited for this applicant tracking filter.";
    } else if (score >= 60) {
        verdict = "Strong Match";
        desc = "Good alignment, but can be optimized by adding key terms specified in the job description.";
    }

    verdictTitle.textContent = verdict;
    verdictDesc.textContent = desc;

    // Render keyword tags
    const tagsContainer = document.querySelector(".keyword-tags");
    tagsContainer.innerHTML = "";
    matched.forEach(kw => {
        tagsContainer.innerHTML += `<span class="tag tag-matched"><i class="fa-solid fa-circle-check"></i> ${kw}</span>`;
    });
    missing.forEach(kw => {
        tagsContainer.innerHTML += `<span class="tag tag-missing"><i class="fa-solid fa-circle-xmark"></i> ${kw}</span>`;
    });

    // Render tips list
    tipsList.innerHTML = "";
    if (missing.length > 0) {
        missing.slice(0, 3).forEach(kw => {
            tipsList.innerHTML += `<li>Incorporate the term <strong>${kw}</strong> organically inside your skills or experience sections.</li>`;
        });
    }
    tipsList.innerHTML += `<li>Structure your projects using action verbs (e.g., 'Implemented', 'Designed', 'Optimized').</li>`;
    tipsList.innerHTML += `<li>Ensure file output is in text-readable formats (PDF or DOCX).</li>`;

    // Award Points
    awardPoints(50, "Completed ATS Resume Analysis");
}

// Expose functions globally for dynamic elements
window.initJobPortal = initJobPortal;
window.openJobDetails = openJobDetails;
window.openApplyModal = openApplyModal;
window.toggleBookmark = toggleBookmark;
window.switchTab = switchTab;
