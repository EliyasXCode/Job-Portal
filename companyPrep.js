// PrepJobs Company Guides Engine

let activeCompanyId = null;

// Initialize Company Module
function initCompanyPrep() {
    // Sub-tab selectors
    document.querySelectorAll(".company-tabs .c-tab").forEach(tab => {
        tab.addEventListener("click", () => {
            document.querySelectorAll(".company-tabs .c-tab").forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            
            const contentId = tab.getAttribute("data-ctab");
            document.querySelectorAll(".company-tab-content").forEach(c => c.classList.remove("active"));
            document.getElementById(`ctab-${contentId}`).classList.add("active");
        });
    });

    // Back to companies list button
    document.querySelector(".back-to-companies-btn").addEventListener("click", () => {
        document.getElementById("company-profile-view").classList.add("hidden");
        document.getElementById("companies-grid-container").classList.remove("hidden");
    });

    // Render grid
    renderCompanyGrid();
}

// Renders lists of hiring firms on the grid
function renderCompanyGrid() {
    const container = document.getElementById("companies-grid-container");
    container.innerHTML = "";

    companiesDb.forEach(comp => {
        const card = document.createElement("div");
        card.className = "company-card glass-card";
        card.onclick = () => selectCompany(comp.id);
        card.innerHTML = `
            <div class="comp-logo-circle" style="background-color:rgba(255,255,255,0.02); border:1px solid ${comp.logoColor}; color:${comp.logoColor}; font-weight:800;">
                ${comp.logo}
            </div>
            <h3>${comp.name}</h3>
            <p>${comp.industry}</p>
            <span class="badge" style="border:1px solid ${comp.logoColor}; color:${comp.logoColor}; font-weight:600;">Prep Guide Ready</span>
        `;
        container.appendChild(card);
    });
}

// Selects and displays specific firm specs
function selectCompany(companyId) {
    activeCompanyId = companyId;
    const comp = companiesDb.find(c => c.id === companyId);
    if (!comp) return;

    // Switch panels
    document.getElementById("companies-grid-container").classList.add("hidden");
    const view = document.getElementById("company-profile-view");
    view.classList.remove("hidden");

    // Banner details
    document.getElementById("comp-profile-name").textContent = comp.name;
    document.getElementById("comp-profile-industry").textContent = comp.industry;
    
    const logoEl = document.getElementById("comp-profile-logo");
    logoEl.textContent = comp.logo;
    logoEl.style.borderColor = comp.logoColor;
    logoEl.style.color = comp.logoColor;

    // Reset subtabs
    document.querySelectorAll(".company-tabs .c-tab").forEach((t, idx) => {
        if (idx === 0) t.classList.add("active");
        else t.classList.remove("active");
    });
    
    document.querySelectorAll(".company-tab-content").forEach((c, idx) => {
        if (idx === 0) c.classList.add("active");
        else c.classList.remove("active");
    });

    // Populate Tab 1: Pattern
    const patternTab = document.getElementById("ctab-pattern");
    patternTab.innerHTML = `
        <h3 style="margin-bottom:12px; font-size:15px;">Recruitment Workflow Timeline</h3>
        <div class="pattern-timeline">
            ${comp.pattern.map(p => `
                <div class="timeline-step">
                    <div class="step-num" style="background:${comp.logoColor}">${p.round}</div>
                    <div class="step-details glass-card">
                        <h4>${p.title}</h4>
                        <p style="color:var(--text-secondary); font-size:13px; line-height:1.5;">${p.detail}</p>
                    </div>
                </div>
            `).join("")}
        </div>
        <hr class="panel-divider">
        <h3 style="margin-bottom:12px; font-size:15px;">Core Syllabus Areas</h3>
        <div class="job-tags">
            ${comp.syllabus.map(s => `<span class="job-tag tag-cyan" style="border: 1px solid rgba(0, 255, 255, 0.15);">${s}</span>`).join("")}
        </div>
    `;

    // Populate Tab 2: Eligibility
    const eligibilityTab = document.getElementById("ctab-eligibility");
    eligibilityTab.innerHTML = `
        <h3 style="margin-bottom:12px; font-size:15px;">Academic Requirements</h3>
        <table class="eligibility-table">
            <tr>
                <td>Academic Cutoff</td>
                <td style="color:var(--text-secondary);">${comp.eligibility.gpa}</td>
            </tr>
            <tr>
                <td>Qualifications</td>
                <td style="color:var(--text-secondary);">${comp.eligibility.degrees}</td>
            </tr>
            <tr>
                <td>Backlogs Allowance</td>
                <td style="color:var(--text-secondary);">${comp.eligibility.backlogs}</td>
            </tr>
        </table>
    `;

    // Populate Tab 3: Experiences
    const expTab = document.getElementById("ctab-experiences");
    expTab.innerHTML = `
        <h3 style="margin-bottom:12px; font-size:15px;">Shared Interview Logs</h3>
        <input type="text" class="experiences-search" id="exp-search-box" placeholder="Filter questions by role or keyword (e.g. Graph)..." oninput="filterExperiences()">
        <div class="exp-cards-list" id="exp-cards-container">
            <!-- Populated dynamically -->
        </div>
    `;
    renderExperiencesList(comp.experiences);
}

// Renders candidate logs list
function renderExperiencesList(experiences) {
    const container = document.getElementById("exp-cards-container");
    if (!container) return;

    container.innerHTML = "";
    if (experiences.length === 0) {
        container.innerHTML = `<p class="empty-state">No candidate logs found matching filter.</p>`;
        return;
    }

    experiences.forEach(exp => {
        const card = document.createElement("div");
        card.className = "exp-card glass-card";
        card.innerHTML = `
            <div class="exp-meta">
                <span>By <strong>${exp.candidate}</strong> (${exp.role})</span>
                <span>${exp.date}</span>
            </div>
            <div class="exp-title"><i class="fa-solid fa-quote-left"></i> Interview Insights</div>
            <p class="exp-content" style="color:var(--text-secondary); white-space:pre-line; font-size:13px; line-height:1.5;">${exp.content}</p>
        `;
        container.appendChild(card);
    });
}

// Filters candidate log inputs
function filterExperiences() {
    const comp = companiesDb.find(c => c.id === activeCompanyId);
    if (!comp) return;

    const query = document.getElementById("exp-search-box").value.toLowerCase();
    const filtered = comp.experiences.filter(exp => {
        return exp.candidate.toLowerCase().includes(query) ||
               exp.role.toLowerCase().includes(query) ||
               exp.content.toLowerCase().includes(query);
    });

    renderExperiencesList(filtered);
}

// Expose selection trigger globally
window.initCompanyPrep = initCompanyPrep;
window.selectCompany = selectCompany;
window.filterExperiences = filterExperiences;
