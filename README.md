# PrepJobs — All-in-One Job Portal & Preparation Hub

PrepJobs is a high-fidelity, client-side web application designed to consolidate job searching, academic syllabus checks, core Computer Science preparation, aptitude testing, and coding exercises into a single unified workspace.

Built with **Vanilla HTML5, CSS3, and JavaScript**, the app features a sleek modern dark-mode aesthetic with glassmorphism panels, responsive sidebars, micro-animations, and full state persistence using the browser's `localStorage` (meaning zero databases or API setups are required to get started!).

---

## Key Features

### 💼 Job Portal
* **Live Search & Filter**: Search jobs by keywords and filter by department (Frontend, Backend, DevOps, Data Science) and experience level (Entry, Mid, Senior).
* **Interactive Apply System**: Read detailed job profiles, requirements, and benefits. Apply using a simulated form with an **AI Cover Letter Auto-Generator** that writes a tailored cover letter matching the job specifications.
* **Resume ATS Match Analyzer**: Paste your resume text alongside a target job description to run an ATS check. Returns an alignment score (%), keyword gap analysis (identifying missing skills), and specific bullet-point improvement tips.

### 🧠 Preparation Hub
* **Interactive Aptitude Quizzes**: Categorized into Quantitative (Percentages, Ratios, Speed & Work), Logical (Series, Coding-Decoding, Relations), and Verbal sections. Features active timers, instant grading alerts, and step-by-step mathematical explanations.
* **CS Core Subjects Cheat Sheets**: Review essential, Q&A-style cheat sheets for Database Management (DBMS), Operating Systems (OS), Computer Networks (CN), and System Design basics.
* **HR Interview Simulator Bot**: A conversational roleplay chatbot ("Sarah, HR Specialist") that guides you through behavioral/values interviews. Evaluates your answers against communication, problem-solving, and leadership/teamwork criteria and provides feedback logs.

### 💻 Dedicated DSA Topic-wise Prep Sheet
* **Checklist Tracker**: A curated list of handpicked DSA questions categorized by topic (Arrays, Strings, Linked Lists, Trees, Graphs, DP).
* **Monospaced Code Sandbox**: Write code in multiple languages (C++, Java, Python, JavaScript) inside a customized monospaced editor featuring synchronous line numbering.
* **Simulated JS Compiler**: Run your JavaScript code directly in the browser against test cases to see console output logs and verify correctness before submitting.
* **Problem Notes Logger**: A dedicated text pane for saving personal notes, optimal approach formulas, or time complexities for each question. Saves automatically as you type.

### 🏢 Companies Recruitment Profiles
* Detailed exam syllabus guides, recruitment round stages (OA, technical panels, HR rounds), and academic eligibility guidelines for firms like **Google, Amazon, TCS (Ninja/Digital), and Infosys**.
* Searchable and filterable candidate log of past interview experiences.

---

## Tech Stack
* **Markup**: Semantic HTML5 structures.
* **Styling**: Vanilla CSS3 Custom Properties (Dark mode by default, glassmorphic filters, CSS flexbox/grid layout systems, fade-in keyframes).
* **Logic**: Standard Vanilla JavaScript (ES6+ modular controllers, events mapping, data schemas).
* **Data Layer**: Browser-native `localStorage` for state synchronization across reloads.
* **Icons & Fonts**: Google Fonts (Outfit & Fira Code) and FontAwesome CDN.

---

## Local Development & Installation

Since this project has no external Node modules or build compilers, you can launch it with zero setup:

1. Clone this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/prep-jobs-portal.git
   ```
2. Navigate to the project folder and double-click `index.html` (or open it with any web browser).

---

## Deploying to Vercel (Step-by-Step)

Vercel is optimized to host static web projects for free with automatic SSL and continuous deployment.

### Step 1: Create a GitHub Repository
1. Log in to your GitHub account and click **New Repository**.
2. Name your repository (e.g. `prep-jobs-portal`) and set it to **Public**. Leave other options unchecked.
3. Open your terminal in the project directory (`C:\Users\samir mulla\.gemini\antigravity\scratch\job_prep_portal`) and run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of PrepJobs portal"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY_NAME.git
   git push -u origin main
   ```

### Step 2: Import into Vercel
1. Go to [vercel.com](https://vercel.com/) and log in (sign up using your GitHub account).
2. On your Vercel Dashboard, click **Add New** > **Project**.
3. Locate your repository (`prep-jobs-portal`) under the imported GitHub list and click **Import**.
4. In the **Configure Project** settings:
   * **Framework Preset**: Leave as **Other** (Vercel automatically detects static HTML/CSS files).
   * **Root Directory**: `./` (default).
   * **Build and Output Settings**: Leave completely blank (no build commands are needed for static files).
5. Click **Deploy**. Vercel will build and launch your site in under 30 seconds and provide you with a public `vercel.app` URL!
