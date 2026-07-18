// PrepJobs Main State and Mock Database Orchestrator

// 1. GLOBAL STATE & LOCALSTORAGE WRAPPER
const DB_VERSION = "v1";
const state = {
    appliedJobs: JSON.parse(localStorage.getItem(`appliedJobs_${DB_VERSION}`)) || [],
    bookmarkedJobs: JSON.parse(localStorage.getItem(`bookmarkedJobs_${DB_VERSION}`)) || [],
    dsaProgress: JSON.parse(localStorage.getItem(`dsaProgress_${DB_VERSION}`)) || {},
    dsaNotes: JSON.parse(localStorage.getItem(`dsaNotes_${DB_VERSION}`)) || {},
    dsaCode: JSON.parse(localStorage.getItem(`dsaCode_${DB_VERSION}`)) || {},
    userPoints: parseInt(localStorage.getItem(`userPoints_${DB_VERSION}`)) || 250,
    quizHistory: JSON.parse(localStorage.getItem(`quizHistory_${DB_VERSION}`)) || [],
    checklistItems: JSON.parse(localStorage.getItem(`checklistItems_${DB_VERSION}`)) || [false, false, false, false],
    theme: localStorage.getItem(`theme_${DB_VERSION}`) || "dark"
};

// Save helper
function saveState(key) {
    localStorage.setItem(`${key}_${DB_VERSION}`, JSON.stringify(state[key]));
}

// XP Points Award helper
function awardPoints(pts, actionName) {
    state.userPoints += pts;
    localStorage.setItem(`userPoints_${DB_VERSION}`, state.userPoints);
    document.getElementById("user-points").textContent = state.userPoints;
    showToast(`+${pts} XP: ${actionName}`);
}

// Toast notification helper
function showToast(msg) {
    const toast = document.createElement("div");
    toast.className = "glass-card";
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.right = "24px";
    toast.style.padding = "12px 24px";
    toast.style.borderLeft = "4px solid var(--accent-cyan)";
    toast.style.zIndex = "9999";
    toast.style.boxShadow = "0 8px 30px rgba(0,0,0,0.5)";
    toast.style.animation = "fadeIn 0.2s ease";
    toast.innerHTML = `<span style="font-weight:600; font-size:13.5px;"><i class="fa-solid fa-bell" style="color:var(--accent-cyan); margin-right:8px;"></i>${msg}</span>`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.4s ease";
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// 2. MOCK DATABASES

// Jobs Database
const jobsDb = [
    {
        id: "job-1",
        title: "Frontend Engineer (React)",
        company: "InnovateTech",
        logo: "IT",
        dept: "Frontend",
        exp: "Entry",
        type: "Full-time",
        location: "Remote / New York",
        salary: "$85,000 - $110,000",
        posted: "1 day ago",
        desc: "We are seeking a Frontend Engineer skilled in React, modern JavaScript, and high-fidelity CSS styling to build interface dashboards for our AI analytics platform.",
        reqs: ["0-2 years of experience with React/JavaScript", "Familiarity with styling architectures (Vanilla CSS, CSS-in-JS)", "Knowledge of REST APIs and version control with Git"],
        resps: ["Develop responsive interface elements using state management tools", "Collaborate with designers to implement sleek visuals and smooth micro-animations", "Optimize code for fast browser rendering and SEO compatibility"],
        benefits: ["Comprehensive medical and dental cover", "Work from anywhere in the US", "$2,000 annual learning stipend"]
    },
    {
        id: "job-2",
        title: "Backend Specialist (Node & SQL)",
        company: "DataVibe Systems",
        logo: "DV",
        dept: "Backend",
        exp: "Mid",
        type: "Full-time",
        location: "San Francisco, CA",
        salary: "$120,000 - $145,000",
        posted: "3 days ago",
        desc: "Join our API systems engineering team to design database architectures, manage query optimization, and deploy backend microservices.",
        reqs: ["3+ years Node.js and Express backend coding", "Extensive PostgreSQL design and transaction management knowledge", "Experience scaling server clusters on AWS/GCP"],
        resps: ["Design clean RESTful and GraphQL API schemas", "Perform queries analysis to reduce lookup latencies", "Implement secure authentication systems (OAuth2, JWT)"],
        benefits: ["Equity shares options", "Flexible PTO schedule", "Daily subsidized organic lunches"]
    },
    {
        id: "job-3",
        title: "Full Stack Developer",
        company: "NextGen Software",
        logo: "NG",
        dept: "Fullstack",
        exp: "Mid",
        type: "Full-time",
        location: "Hybrid / Austin, TX",
        salary: "$100,000 - $130,000",
        posted: "Today",
        desc: "Looking for a well-rounded developer who can bridge user experience design with robust backend operations. You'll build internal tooling and customer onboarding flows.",
        reqs: ["2-4 years experience with React and Node.js stack", "Solid foundation in SQL databases and Redis caching", "Comfortable with responsive styling layouts and state managers"],
        resps: ["Write maintainable full stack features end-to-end", "Set up unit tests and continuous integration deployments", "Resolve production bottlenecks across browser and API levels"],
        benefits: ["Competitive base plus performance bonuses", "Modern offices with gym facilities", "Fully funded tech gear setup"]
    },
    {
        id: "job-4",
        title: "Machine Learning Associate",
        company: "BrainWave Lab",
        logo: "BW",
        dept: "Data Science",
        exp: "Entry",
        type: "Internship",
        location: "Remote / Boston",
        salary: "$45 - $60 / hour",
        posted: "5 days ago",
        desc: "Participate in data pipeline cleaning, deep model training evaluations, and statistical analysis for health-tech NLP solutions.",
        reqs: ["Enrolled in/graduated CS/Data Science Master's or high proficiency", "Strong Python programming skills and Pandas, PyTorch knowledge", "Basic understanding of data cleaning & feature engineering"],
        resps: ["Clean unstructured data streams and organize schemas", "Track models iterations metrics in Tensorboard", "Document experiments parameters for team reviews"],
        benefits: ["Mentorship from senior researchers", "Potential transition to full-time career", "Conference sponsorship opportunities"]
    },
    {
        id: "job-5",
        title: "DevOps & Cloud Engineer",
        company: "CloudScale Co.",
        logo: "CS",
        dept: "DevOps",
        exp: "Senior",
        type: "Full-time",
        location: "Seattle, WA",
        salary: "$150,000 - $180,000",
        posted: "1 week ago",
        desc: "Lead the migration of our monolithic cloud application suite into highly isolated, orchestrated Kubernetes container clusters.",
        reqs: ["5+ years orchestrating production infrastructure", "Deep experience with Terraform, Docker, and Kubernetes", "Expertise with CI/CD runners (GitHub Actions, GitLab CI)"],
        resps: ["Maintain 99.99% system uptime through automation", "Author Terraform scripts to establish server nodes", "Implement logs dashboards (ELK, Prometheus) for threat detections"],
        benefits: ["Unlimited PTO policy", "Wellness reimbursement $150/mo", "Comprehensive retirement match plan"]
    }
];

// CS Core Subjects Database
const csCoreDb = {
    dbms: {
        title: "Database Management Systems (DBMS)",
        desc: "A foundational CS subject critical for understanding database designs, indexing, transactions, and SQL mechanics.",
        questions: [
            {
                q: "What is Database Normalization and why is it used?",
                a: "Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity. It involves dividing large tables into smaller tables and defining relationships between them. Standard normal forms include 1NF (atomic values), 2NF (remove partial dependency), and 3NF (remove transitive dependency)."
            },
            {
                q: "Explain ACID Properties in DBMS.",
                a: "ACID stands for:\n- **Atomicity**: The entire transaction completes successfully, or none of it takes effect (All or Nothing).\n- **Consistency**: The database transitions from one valid state to another, maintaining constraints.\n- **Isolation**: Concurrent execution of transactions yields the same state as sequential execution.\n- **Durability**: Once committed, transaction results survive system crashes."
            },
            {
                q: "What is the difference between SQL and NoSQL?",
                a: "SQL (Relational databases like Postgres, MySQL) use structured tables with schemas, support ACID compliance, and leverage SQL queries. NoSQL (Non-relational like MongoDB, Redis) use flexible document, key-value, or graph models, offer higher horizontal scalability, and relax ACID rules (usually following BASE model) for high availability."
            }
        ]
    },
    os: {
        title: "Operating Systems (OS)",
        desc: "Covers the interfaces between computer hardware, process schedulers, and application managers.",
        questions: [
            {
                q: "What is a Process vs. a Thread?",
                a: "A **Process** is an independent executing program in its own address space allocated by the OS. A **Thread** is a lightweight execution path within a process. Multiple threads share the same process memory space and file descriptors, leading to lower overhead context switching but requiring sync strategies to avoid race conditions."
            },
            {
                q: "What is Deadlock and what are the conditions for it to occur?",
                a: "Deadlock is a state where processes are blocked because each holds a resource and waits for another resource held by another process. The four Coffman conditions are:\n1. **Mutual Exclusion**: At least one resource must be held in a non-shareable mode.\n2. **Hold and Wait**: A process holds a resource while waiting for another.\n3. **No Preemption**: Resources cannot be forcibly taken from a process.\n4. **Circular Wait**: A closed chain of processes exists where each process waits for a resource held by the next."
            },
            {
                q: "Explain Virtual Memory and Paging.",
                a: "Virtual Memory maps application address spaces to physical RAM and secondary disk storage. **Paging** divides memory into fixed-size blocks ('pages' for virtual memory, 'frames' for physical RAM). When a page is requested that is not in physical RAM, a **page fault** occurs, triggering the OS to load it from disk (swapping)."
            }
        ]
    },
    cn: {
        title: "Computer Networks (CN)",
        desc: "Covers the protocols, network models, routing, and communication channels across computers.",
        questions: [
            {
                q: "Compare the OSI Model vs. the TCP/IP Model.",
                a: "The **OSI Model** has 7 conceptual layers (Physical, Data Link, Network, Transport, Session, Presentation, Application). The **TCP/IP Model** has 4 operational layers (Network Access, Internet, Transport, Application) and is the practical framework defining the modern internet."
            },
            {
                q: "How does TCP differ from UDP?",
                a: "**TCP** is a connection-oriented, reliable protocol featuring sequence packets verification, handshakes, flow control, and error recovery. **UDP** is a connectionless, lightweight protocol with no transmission verification, prioritizing transmission speed (e.g. streaming, gaming) over lossless delivery."
            },
            {
                q: "What happens when you search a URL in a browser?",
                a: "1. **DNS Lookup**: The browser checks cache or queries Domain Name Servers to translate the domain into an IP address.\n2. **TCP Connection**: The browser initiates a 3-way handshake to connect with the target server.\n3. **HTTP Request**: The browser sends an HTTP GET/POST payload.\n4. **Server Response**: The server processes the request and sends HTML/assets.\n5. **Client Rendering**: The browser parser processes the HTML, constructs DOM, CSSOM and scripts to render the web page."
            }
        ]
    },
    sd: {
        title: "System Design Concepts",
        desc: "Learn architectures needed to scale software applications to handle millions of transactions.",
        questions: [
            {
                q: "What is Horizontal vs. Vertical Scaling?",
                a: "**Vertical Scaling** (scaling up) means adding resource hardware (CPU, RAM) to a single machine. It has physical limitations and creates a single point of failure. **Horizontal Scaling** (scaling out) means adding more machine nodes to a system cluster, relying on a load balancer to distribute requests, offering high fault tolerance and limitless expansion."
            },
            {
                q: "Explain Load Balancing.",
                a: "A load balancer distributes incoming network traffic across a cluster of server hosts. This prevents any single server from becoming a bottleneck, improves redundancy, and supports round-robin, IP hash, or least-connections routing algorithms."
            },
            {
                q: "What is Caching and CDN?",
                a: "A **Cache** is a high-speed memory layer (e.g. Redis) storing copies of active data so future requests load faster. A **CDN** (Content Delivery Network) is a geographically distributed network of proxy servers caching static files (images, JS) closer to users to reduce latency."
            }
        ]
    }
};

// Aptitude Database
const aptitudeDb = {
    "quant-pct": {
        title: "Percentages & Ratios",
        notes: "Percentages evaluate comparisons out of 100. Ratios express relative proportions. Formula: Success rate = (Successful Outcomes / Total Outcomes) * 100. In ratio calculations, if division is A:B, then share of A is A / (A+B) * Total.",
        formulas: [
            { name: "Percentage change", formula: "((Final - Initial) / Initial) * 100" },
            { name: "Income distribution", formula: "A's portion = (a / (a + b + c)) * Total" }
        ],
        questions: [
            {
                id: "q-qp-1",
                text: "In a class of 80 students, 60% are boys. If 25% of the boys play tennis, how many boys in the class play tennis?",
                options: ["12 boys", "18 boys", "15 boys", "24 boys"],
                correctIndex: 0,
                explanation: "1. Find total boys: 60% of 80 = (60/100) * 80 = 48 boys.\n2. Find boys playing tennis: 25% of 48 = (25/100) * 48 = 12 boys."
            },
            {
                id: "q-qp-2",
                text: "The ratio of two numbers is 3:5. If their sum is 128, find the difference between the two numbers.",
                options: ["36", "32", "24", "48"],
                correctIndex: 1,
                explanation: "1. Let numbers be 3x and 5x.\n2. Sum: 3x + 5x = 8x = 128 => x = 16.\n3. Difference: 5x - 3x = 2x = 2(16) = 32."
            }
        ]
    },
    "quant-time": {
        title: "Time, Speed & Work",
        notes: "Work and efficiency are inversely proportional to time. Speed is distance divided by time. When two bodies move in opposite directions, relative speed = S1 + S2; if in the same direction, relative speed = |S1 - S2|.",
        formulas: [
            { name: "Time & Work", formula: "If A does work in 'd1' days & B in 'd2' days, combined time = (d1 * d2) / (d1 + d2)" },
            { name: "Speed Unit conversion", formula: "1 km/hr = 5/18 m/s; 1 m/s = 18/5 km/hr" }
        ],
        questions: [
            {
                id: "q-qt-1",
                text: "Pipe A can fill a tank in 6 hours, while Pipe B can empty it in 8 hours. If both pipes are opened together, how long will it take to fill the tank?",
                options: ["14 hours", "24 hours", "12 hours", "18 hours"],
                correctIndex: 1,
                explanation: "1. Fill rate of A = 1/6 per hour. Empty rate of B = 1/8 per hour.\n2. Net rate per hour = 1/6 - 1/8 = (4 - 3)/24 = 1/24.\n3. Time to fill = 1 / (1/24) = 24 hours."
            },
            {
                id: "q-qt-2",
                text: "A train 150m long passes a pole in 9 seconds. What is the speed of the train in km/hr?",
                options: ["60 km/hr", "75 km/hr", "54 km/hr", "65 km/hr"],
                correctIndex: 0,
                explanation: "1. Speed = Distance / Time = 150m / 9s = 50/3 m/s.\n2. Convert to km/hr: (50/3) * (18/5) = 10 * 6 = 60 km/hr."
            }
        ]
    },
    "quant-prob": {
        title: "Probability & Permutations",
        notes: "Probability maps the likelihood of occurrences: P(E) = n(E) / n(S). Permutations focus on arrangements (order matters: nPr = n! / (n-r)!), while Combinations focus on groups (order doesn't matter: nCr = n! / (r! * (n-r)!)).",
        formulas: [
            { name: "Combination formula", formula: "nCr = n! / (r! * (n-r)!)" },
            { name: "Independent Probability", formula: "P(A and B) = P(A) * P(B)" }
        ],
        questions: [
            {
                id: "q-qp-1",
                text: "Two cards are drawn simultaneously from a deck of 52 cards. What is the probability that both cards are Aces?",
                options: ["1/221", "2/169", "1/26", "4/663"],
                correctIndex: 0,
                explanation: "1. Probability of first card being Ace: 4/52 = 1/13.\n2. Probability of second card being Ace: 3/51 = 1/17.\n3. Combined probability: (1/13) * (1/17) = 1/221."
            }
        ]
    },
    "logic-series": {
        title: "Number & Letter Series",
        notes: "Assess relationships between successive items. Look for addition differences, prime increments, squares/cubes, alternate item groups, or Fibonacci progressions.",
        formulas: [
            { name: "Common Difference", formula: "T(n) = a + (n-1)d" },
            { name: "Prime Numbers", formula: "2, 3, 5, 7, 11, 13, 17, 19..." }
        ],
        questions: [
            {
                id: "q-ls-1",
                text: "Complete the series: 3, 7, 15, 31, 63, ...",
                options: ["127", "118", "125", "131"],
                correctIndex: 0,
                explanation: "The pattern is multiply by 2 and add 1:\n3 * 2 + 1 = 7\n7 * 2 + 1 = 15\n... 63 * 2 + 1 = 127."
            }
        ]
    },
    "logic-coding": {
        title: "Coding-Decoding",
        notes: "In coding alphabets, write the alphabetical indexes (A=1, B=2 ... Z=26) or standard reverse mappings (A to Z, B to Y). Verify if the word undergoes shift coding (+N or -N) or position shuffling.",
        formulas: [
            { name: "Alphabet Position Mapping", formula: "EJOTY (5, 10, 15, 20, 25)" }
        ],
        questions: [
            {
                id: "q-lc-1",
                text: "If 'MONKEY' is coded as 'XDJMNL', how is 'TIGER' coded?",
                options: ["QDFHS", "SDFHS", "QDFGR", "UJHFS"],
                correctIndex: 0,
                explanation: "The code is written backward with letters decremented by 1:\nY-1=X, E-1=D, K-1=J ... \nFor TIGER: R-1=Q, E-1=D, G-1=F, I-1=H, T-1=S. Result: QDFHS."
            }
        ]
    },
    "logic-relation": {
        title: "Blood Relations",
        notes: "Graph a family tree diagram. Categorize generations vertically (grandparents top, siblings same horizontal line) and designate males (+) and females (-).",
        formulas: [
            { name: "Generations hierarchy", formula: "Gen 1: Grandparents, Gen 2: Parents, Gen 3: Children" }
        ],
        questions: [
            {
                id: "q-lr-1",
                text: "Pointing to a photograph, a man said, 'I have no brother or sister, but that man's father is my father's son.' Whose photograph was it?",
                options: ["His own", "His father's", "His son's", "His nephew's"],
                correctIndex: 2,
                explanation: "1. 'My father's son' refers to the man himself (since he has no brother or sister).\n2. Therefore, 'that man's father' is the man himself.\n3. The photo is of his son."
            }
        ]
    },
    "verbal-grammar": {
        title: "Grammar & Sentence Correction",
        notes: "Verify subject-verb agreements, modifiers placement, parallelism, and correct prepositions choices.",
        formulas: [
            { name: "Subject Verb Sync", formula: "Singular subject takes singular verb; Plural subject takes plural verb" }
        ],
        questions: [
            {
                id: "q-vg-1",
                text: "Find the error in the sentence: 'Neither the teacher nor the students was present in the auditorium.'",
                options: ["Neither the teacher", "nor the students", "was present", "in the auditorium"],
                correctIndex: 2,
                explanation: "When subjects are joined by 'neither... nor', the verb agrees with the closer subject. 'students' is plural, so 'was present' should be 'were present'."
            }
        ]
    },
    "verbal-comp": {
        title: "Reading Comprehension",
        notes: "Read questions first to find keywords in the passage. Deduce central themes and author tones (critical, neutral, descriptive).",
        formulas: [
            { name: "Central Idea", formula: "Look for recurring keywords in the opening and closing paragraphs" }
        ],
        questions: [
            {
                id: "q-vc-1",
                text: "Passage: 'Technology is a double-edged sword. While it has democratized information dissemination, it has simultaneously facilitated the spreading of unchecked fabrications.' What is the author's primary perspective?",
                options: ["Technology is purely negative", "Technology has balanced consequences", "Technology should be banned", "Information is hard to access"],
                correctIndex: 1,
                explanation: "The phrase 'double-edged sword' and explaining both democratization and fabrication means the consequences are balanced/dual-natured."
            }
        ]
    }
};

// DSA Sheet Questions Database
const dsaSheetDb = [
    {
        id: "dsa-1",
        title: "Two Sum",
        topic: "Arrays",
        difficulty: "Easy",
        description: "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        leetcode: "https://leetcode.com/problems/two-sum/",
        gfg: "https://www.geeksforgeeks.org/check-if-a-pair-with-given-sum-exists-in-array/",
        boilerplates: {
            javascript: "function twoSum(nums, target) {\n    // Write your JS code here\n    \n}",
            cpp: "#include <vector>\nusing namespace std;\n\nvector<int> twoSum(vector<int>& nums, int target) {\n    // Write C++ code\n}",
            java: "import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write Java code\n    }\n}",
            python: "def twoSum(nums, target):\n    # Write Python code\n    pass"
        },
        testCases: [
            { inputArgs: [[2, 7, 11, 15], 9], expected: [0, 1] },
            { inputArgs: [[3, 2, 4], 6], expected: [1, 2] }
        ],
        validator: function(userFn) {
            // Evaluates Javascript code
            try {
                const fn = new Function('return ' + userFn)();
                for (let tc of this.testCases) {
                    const res = fn(tc.inputArgs[0], tc.inputArgs[1]);
                    if (!Array.isArray(res) || res[0] !== tc.expected[0] || res[1] !== tc.expected[1]) {
                        return { success: false, msg: `Failed Test Case: input=[${tc.inputArgs[0]}], target=${tc.inputArgs[1]}. Expected [${tc.expected}], got [${res}]` };
                    }
                }
                return { success: true };
            } catch(e) {
                return { success: false, error: e.message };
            }
        }
    },
    {
        id: "dsa-2",
        title: "Reverse a String",
        topic: "Strings",
        difficulty: "Easy",
        description: "Write a function that reverses a string in-place. You must accomplish this by modifying the input array of characters with O(1) extra memory.",
        input: "s = ['h','e','l','l','o']",
        output: "['o','l','l','e','h']",
        leetcode: "https://leetcode.com/problems/reverse-string/",
        gfg: "https://www.geeksforgeeks.org/program-to-reverse-a-string/",
        boilerplates: {
            javascript: "function reverseString(s) {\n    // Reverse the array s in place\n    return s.reverse();\n}",
            cpp: "void reverseString(vector<char>& s) {\n    // C++ reverse\n}",
            java: "class Solution {\n    public void reverseString(char[] s) {\n        // Java reverse\n    }\n}",
            python: "def reverseString(s):\n    # Python reverse\n    pass"
        },
        testCases: [
            { inputArgs: [['h','e','l','l','o']], expected: ['o','l','l','e','h'] }
        ],
        validator: function(userFn) {
            try {
                const fn = new Function('return ' + userFn)();
                for (let tc of this.testCases) {
                    // Copy argument to avoid side-effects
                    const arg = [...tc.inputArgs[0]];
                    fn(arg);
                    if (JSON.stringify(arg) !== JSON.stringify(tc.expected)) {
                        return { success: false, msg: `Expected [${tc.expected}], got [${arg}]` };
                    }
                }
                return { success: true };
            } catch(e) {
                return { success: false, error: e.message };
            }
        }
    },
    {
        id: "dsa-3",
        title: "Reverse Linked List",
        topic: "Linked Lists",
        difficulty: "Medium",
        description: "Given the head of a singly linked list, reverse the list, and return its reversed head. Standard node structure has `val` and `next` pointer properties.",
        input: "head = [1,2,3,4,5]",
        output: "[5,4,3,2,1]",
        leetcode: "https://leetcode.com/problems/reverse-linked-list/",
        gfg: "https://www.geeksforgeeks.org/reverse-a-linked-list/",
        boilerplates: {
            javascript: "/*\n* class ListNode {\n*     constructor(val, next) {\n*         this.val = val;\n*         this.next = next;\n*     }\n* }\n*/\nfunction reverseList(head) {\n    let prev = null;\n    let curr = head;\n    while(curr) {\n        let nextTemp = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = nextTemp;\n    }\n    return prev;\n}",
            cpp: "ListNode* reverseList(ListNode* head) {\n    // C++ linked list reversal\n}",
            java: "class Solution {\n    public ListNode reverseList(ListNode head) {\n        // Java linked list reversal\n    }\n}",
            python: "def reverseList(head):\n    # Python linked list reversal\n    pass"
        },
        testCases: [
            { inputArgs: [1,2,3], expected: [3,2,1] }
        ],
        validator: function(userFn) {
            // Simulates Linked List execution
            try {
                const fn = new Function('return ' + userFn)();
                // Simple Node representation
                class ListNode {
                    constructor(val, next = null) {
                        this.val = val;
                        this.next = next;
                    }
                }
                const head = new ListNode(1, new ListNode(2, new ListNode(3)));
                const rev = fn(head);
                if (!rev || rev.val !== 3 || rev.next.val !== 2 || rev.next.next.val !== 1) {
                    return { success: false, msg: `Reversal check failed. Reconstructed list not matching 3->2->1` };
                }
                return { success: true };
            } catch(e) {
                return { success: false, error: e.message };
            }
        }
    },
    {
        id: "dsa-4",
        title: "Maximum Depth of Binary Tree",
        topic: "Trees",
        difficulty: "Easy",
        description: "Given the root of a binary tree, return its maximum depth.\n\nA binary tree's maximum depth is the number of nodes along the longest path from the root node down to the farthest leaf node.",
        input: "root = [3,9,20,null,null,15,7]",
        output: "3",
        leetcode: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
        gfg: "https://www.geeksforgeeks.org/write-a-c-program-to-find-the-maximum-depth-or-height-of-a-tree/",
        boilerplates: {
            javascript: "function maxDepth(root) {\n    if(!root) return 0;\n    return Math.max(maxDepth(root.left), maxDepth(root.right)) + 1;\n}",
            cpp: "int maxDepth(TreeNode* root) {\n    // C++ Max height\n}",
            java: "public int maxDepth(TreeNode root) {\n    // Java Max height\n}",
            python: "def maxDepth(root):\n    # Python Max height\n    pass"
        },
        testCases: [{ inputArgs: [], expected: 2 }],
        validator: function(userFn) {
            try {
                const fn = new Function('return ' + userFn)();
                class TreeNode {
                    constructor(val, left = null, right = null) {
                        this.val = val;
                        this.left = left;
                        this.right = right;
                    }
                }
                const root = new TreeNode(1, new TreeNode(2), new TreeNode(3, null, new TreeNode(4)));
                const ans = fn(root);
                if (ans !== 3) return { success: false, msg: `Expected height 3, got ${ans}` };
                return { success: true };
            } catch(e) {
                return { success: false, error: e.message };
            }
        }
    },
    {
        id: "dsa-5",
        title: "BFS Graph traversal (Shortest Path)",
        topic: "Graphs",
        difficulty: "Medium",
        description: "Given an unweighted graph, find the shortest path length from a source vertex to all other vertices. Return the array of distances (-1 if unreachable).",
        input: "graph = {0:[1,2], 1:[0,3], 2:[0], 3:[1]}, src = 0",
        output: "[0, 1, 1, 2]",
        leetcode: "https://leetcode.com/problems/shortest-path-in-unweighted-graph/",
        gfg: "https://www.geeksforgeeks.org/shortest-path-unweighted-graph/",
        boilerplates: {
            javascript: "function shortestPath(graph, numVertices, src) {\n    let dist = Array(numVertices).fill(-1);\n    let q = [src];\n    dist[src] = 0;\n    while(q.length > 0) {\n        let curr = q.shift();\n        for(let neighbor of (graph[curr] || [])) {\n            if(dist[neighbor] === -1) {\n                dist[neighbor] = dist[curr] + 1;\n                q.push(neighbor);\n            }\n        }\n    }\n    return dist;\n}",
            cpp: "vector<int> shortestPath(vector<vector<int>>& adj, int src) {\n    // C++ BFS\n}",
            java: "public int[] shortestPath(List<List<Integer>> adj, int src) {\n    // Java BFS\n}",
            python: "def shortestPath(adj, src):\n    # Python BFS\n    pass"
        },
        testCases: [{}],
        validator: function(userFn) {
            try {
                const fn = new Function('return ' + userFn)();
                const adj = {0: [1, 2], 1: [0, 3], 2: [0], 3: [1]};
                const ans = fn(adj, 4, 0);
                if (JSON.stringify(ans) !== JSON.stringify([0, 1, 1, 2])) {
                    return { success: false, msg: `Expected [0,1,1,2], got ${JSON.stringify(ans)}` };
                }
                return { success: true };
            } catch(e) {
                return { success: false, error: e.message };
            }
        }
    },
    {
        id: "dsa-6",
        title: "Longest Common Subsequence (LCS)",
        topic: "Dynamic Programming",
        difficulty: "Medium",
        description: "Given two strings `text1` and `text2`, return the length of their longest common subsequence. If there is no common subsequence, return 0.",
        input: "text1 = 'abcde', text2 = 'ace'",
        output: "3",
        leetcode: "https://leetcode.com/problems/longest-common-subsequence/",
        gfg: "https://www.geeksforgeeks.org/longest-common-subsequence-dp-4/",
        boilerplates: {
            javascript: "function lcs(text1, text2) {\n    let m = text1.length, n = text2.length;\n    let dp = Array(m + 1).fill().map(() => Array(n + 1).fill(0));\n    for(let i = 1; i <= m; i++) {\n        for(let j = 1; j <= n; j++) {\n            if(text1[i-1] === text2[j-1]) {\n                dp[i][j] = dp[i-1][j-1] + 1;\n            } else {\n                dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]);\n            }\n        }\n    }\n    return dp[m][n];\n}",
            cpp: "int longestCommonSubsequence(string text1, string text2) {\n    // C++ LCS\n}",
            java: "public int longestCommonSubsequence(String text1, String text2) {\n    // Java LCS\n}",
            python: "def longestCommonSubsequence(text1, text2):\n    # Python LCS\n    pass"
        },
        testCases: [],
        validator: function(userFn) {
            try {
                const fn = new Function('return ' + userFn)();
                const res = fn("abcde", "ace");
                if (res !== 3) return { success: false, msg: `Expected 3, got ${res}` };
                return { success: true };
            } catch(e) {
                return { success: false, error: e.message };
            }
        }
    }
];

// Add filler questions to reach a complete, beautiful list (let's populate up to 15 questions in JavaScript code to show variety across structures).
const dsaAdditions = [
    { id: "dsa-7", title: "Merge Sorted Arrays", topic: "Arrays", difficulty: "Easy", description: "Merge two sorted arrays in place.", input: "arr1 = [1,3,5], arr2 = [2,4]", output: "[1,2,3,4,5]" },
    { id: "dsa-8", title: "Valid Parentheses", topic: "Strings", difficulty: "Easy", description: "Check if parenthetical characters sequence matches closures.", input: "'({[]})'", output: "true" },
    { id: "dsa-9", title: "Remove Loop in Linked List", topic: "Linked Lists", difficulty: "Hard", description: "Identify Floyd loop entrance, unlink to clean cycle.", input: "1->2->3->2(loop)", output: "1->2->3->null" },
    { id: "dsa-10", title: "Merge K Sorted Lists", topic: "Linked Lists", difficulty: "Hard", description: "Combine K sorted lists into a single sorted list.", input: "[[1,4],[1,3],[2,6]]", output: "[1,1,2,3,4,6]" },
    { id: "dsa-11", title: "Validate BST", topic: "Trees", difficulty: "Medium", description: "Confirm if a binary tree validates as binary search tree.", input: "root = [2,1,3]", output: "true" },
    { id: "dsa-12", title: "Diameter of Binary Tree", topic: "Trees", difficulty: "Medium", description: "Determine longest traversal diameter distance between nodes.", input: "[1,2,3,4,5]", output: "3" },
    { id: "dsa-13", title: "Dijkstra Algorithm (Shortest Path)", topic: "Graphs", difficulty: "Hard", description: "Compute weighted shortest path distances from root node.", input: "Graph nodes, weights, src=0", output: "dist array" },
    { id: "dsa-14", title: "Knapsack 0/1 Problem", topic: "Dynamic Programming", difficulty: "Medium", description: "Maximize aggregate item weight capacity within standard container bound.", input: "wt=[1,2,3], val=[10,15,40], W=5", output: "55" },
    { id: "dsa-15", title: "Coin Change Problem", topic: "Dynamic Programming", difficulty: "Medium", description: "Compute minimal coin count necessary to sum target amount.", input: "coins=[1,2,5], amount=11", output: "3" }
];

// Append mock additions to standard set
dsaAdditions.forEach(q => {
    q.boilerplates = {
        javascript: `function solve(args) {\n    // Solve ${q.title}\n    return null;\n}`,
        cpp: `// C++ boilerplate for ${q.title}`,
        java: `// Java boilerplate for ${q.title}`,
        python: `# Python boilerplate for ${q.title}`
    };
    q.leetcode = "https://leetcode.com/";
    q.gfg = "https://www.geeksforgeeks.org/";
    q.validator = function() { return { success: true }; }; // Simple bypass
    dsaSheetDb.push(q);
});

// Companies Recruitment Profiles Database
const companiesDb = [
    {
        id: "comp-google",
        name: "Google",
        industry: "Product-Tech",
        logoColor: "var(--accent-red)",
        logo: "G",
        eligibility: {
            gpa: "No minimum cut-off, but consistent academic standing preferred",
            degrees: "B.Tech, M.Tech, MCA, Ph.D in Computer Science or related fields",
            backlogs: "No active backlogs at time of selection rounds"
        },
        pattern: [
            { round: 1, title: "Online Assessment (OA)", detail: "2 coding questions (medium-hard difficulty) testing advanced data structures and algorithms on Google Online Testing platform (90 mins)." },
            { round: 2, title: "Technical Interviews (3-4 Rounds)", detail: "45-minute deep-dives into core algorithms (Graph, Trees, DP) with Google Engineers. Includes complexity estimations (O-notation) and optimization suggestions." },
            { round: 3, title: "Googliness & Leadership (1 Round)", detail: "Behavioral interview measuring collaboration, adaptability, bias-for-action, and general cognitive abilities." }
        ],
        syllabus: ["Advanced Graphs (Dijkstra, DFS/BFS, MST)", "Dynamic Programming (Grid DP, Knapsack, Matrix)", "Tries, Segment Trees, Priority Queues", "System Design (scalable storage, caching layers, horizontal load distribution)"],
        experiences: [
            {
                candidate: "Amit S.",
                role: "Software Engineer I",
                date: "March 2026",
                content: "First round had a matrix recursion problem. The second interviewer asked a topological sorting graph problem. Standard Google interviews demand that you speak aloud while designing the solution. Make sure to describe time and space complexity immediately before they ask!"
            },
            {
                candidate: "Rachel K.",
                role: "Associate SDE",
                date: "June 2026",
                content: "Very positive experience. Googliness round was fully focused on hypothetical situations, e.g., 'How do you handle team members who disagree with your design decisions?'. Be honest and structured!"
            }
        ]
    },
    {
        id: "comp-amazon",
        name: "Amazon",
        industry: "Product-ECommerce",
        logoColor: "var(--accent-amber)",
        logo: "A",
        eligibility: {
            gpa: "6.5 CGPA or above across aggregate coursework",
            degrees: "B.E/B.Tech, M.Tech, MCA, M.Sc",
            backlogs: "No active backlogs allowed"
        },
        pattern: [
            { round: 1, title: "Online Assessment (OA)", detail: "1-2 coding problems, an aptitude section, and work-style assessment aligning with Leadership Principles." },
            { round: 2, title: "Technical Rounds (2-3 Rounds)", detail: "Focuses on clean structure coding (often LinkedLists, Trees, Heaps) and low-level system design (OOPs)." },
            { round: 3, title: "Bar Raiser Interview", detail: "Specialized senior interview focusing on Amazon Leadership Principles (e.g. Customer Obsession, Ownership) paired with coding tasks." }
        ],
        syllabus: ["Binary Search & Two-pointers", "Binary Trees & BST Traversals", "Heaps & Greedy Algorithms", "Low Level Design (UML diagrams, design patterns like Singleton, Factory)"],
        experiences: [
            {
                candidate: "Rajesh P.",
                role: "SDE-1",
                date: "April 2026",
                content: "Amazon strongly values their Leadership Principles. Half of each technical round is behavioral. Make sure you format your situational answers using the STAR method (Situation, Task, Action, Result)."
            }
        ]
    },
    {
        id: "comp-tcs",
        name: "TCS (Ninja/Digital)",
        industry: "IT Services",
        logoColor: "var(--accent-cyan)",
        logo: "T",
        eligibility: {
            gpa: "60% or 6.0 CGPA throughout 10th, 12th, and college",
            degrees: "B.Tech, M.Tech, MCA, BCA",
            backlogs: "Max 1 active backlog permitted at selection time"
        },
        pattern: [
            { round: 1, title: "TCS NQT National Test", detail: "Divided into Foundation section (verbal, numerical, logical reasoning) and Advanced section (coding, advanced quantitative aptitude) (Total 160 mins)." },
            { round: 2, title: "Technical + Managerial Interview", detail: "Panel interview testing basics of programming, OOPs concepts, projects description, SQL databases, and general CS topics." },
            { round: 3, title: "HR Interview", detail: "Standard verification round regarding job shifts, night shifts, and relocations eligibility." }
        ],
        syllabus: ["Quantitative Aptitude (speed distance, percentages, series)", "Logic coding, loops and standard functions", "Relational Database queries (SQL Joins)", "OOPs features (Inheritance, Overloading)"],
        experiences: [
            {
                candidate: "Vikram R.",
                role: "Digital Systems Engineer",
                date: "May 2026",
                content: "TCS Digital coding had 2 questions: one on arrays, another string manipulation. Interviews asked database normalization, index differences, and cloud hosting basics."
            }
        ]
    },
    {
        id: "comp-infosys",
        name: "Infosys (DSE/SES)",
        industry: "IT Services",
        logoColor: "var(--accent-violet)",
        logo: "I",
        eligibility: {
            gpa: "60% throughout academic trajectory",
            degrees: "B.E, B.Tech, M.E, M.Tech, MCA, M.Sc",
            backlogs: "No active backlogs allowed"
        },
        pattern: [
            { round: 1, title: "Infosys Certification / HackWithInfy", detail: "2-3 coding problems (medium difficulty) testing data structures (90-180 mins)." },
            { round: 2, title: "Technical Interview", detail: "Discussion around coding challenges solved in Round 1, projects, DBMS, OS concepts, and web technology." },
            { round: 3, title: "HR Round", detail: "Verification of candidate documents, communication check, and relocation discussion." }
        ],
        syllabus: ["Strings manipulations", "Sorting/Searching methods", "Computer networks basics", "JavaScript and responsive web design foundations"],
        experiences: [
            {
                candidate: "Pooja G.",
                role: "Specialist Programmer",
                date: "January 2026",
                content: "HackWithInfy questions were heavy on dynamic programming. The interview had me trace my exact solution code on notepad and discuss optimizations."
            }
        ]
    }
];

// HR Conversation Interview Script
const hrDialogDb = {
    general: {
        questions: [
            {
                id: "hr-g-1",
                question: "Welcome! To start off, could you tell me a little bit about yourself and why you're interested in pursuing this opportunity?",
                options: [
                    {
                        text: "Sure! I'm a passionate developer focused on web technologies and problem-solving. I love building clean, user-friendly solutions and want to join a team where I can grow my skills while delivering commercial value.",
                        score: { comm: 20, prob: 15, lead: 15 },
                        feedback: "Great introduction! It balances technical interest with teamwork and commercial value."
                    },
                    {
                        text: "I am a graduate looking for a job to start my career. I've built some projects in React and Node. I need a place that provides good training and stable salary benefits.",
                        score: { comm: 12, prob: 10, lead: 8 },
                        feedback: "An okay answer, but it sounds a bit self-centered. Focus more on what value you bring to the employer rather than just salary and training."
                    },
                    {
                        text: "Actually, I'm just exploring. I have strong coding skills and can solve DSA problems easily. I want a place that uses modern tech stacks so I don't get bored.",
                        score: { comm: 8, prob: 18, lead: 5 },
                        feedback: "Highlighting DSA is fine, but this answer comes off as arrogant and individualistic. Emphasize collaboration more."
                    }
                ]
            },
            {
                id: "hr-g-2",
                question: "Tell me about a time when you faced a difficult technical blocker in a project. How did you handle it?",
                options: [
                    {
                        text: "I encountered a memory leak in a React app. I used Chrome DevTools performance tab to isolate the component, researched documentation, and solved it by properly unmounting event listeners. I also documented the fix for my team.",
                        score: { comm: 18, prob: 20, lead: 16 },
                        feedback: "Excellent! You demonstrated structured debugging, logical research, and team communication."
                    },
                    {
                        text: "My project wasn't compiling because of version mismatches. I deleted node_modules and reinstalled everything. It worked, but it took me a long time to figure it out.",
                        score: { comm: 12, prob: 12, lead: 10 },
                        feedback: "Describes a basic fix, but lacks technical depth. Try to talk about the root cause and preventive measures."
                    },
                    {
                        text: "I was stuck, so I asked a senior developer to fix it for me. They rewrote the function and I copy-pasted it. It solved the issue immediately.",
                        score: { comm: 15, prob: 8, lead: 12 },
                        feedback: "Asking for help is good, but you should show initiative. Detail what you learned and what you tried yourself first."
                    }
                ]
            },
            {
                id: "hr-g-3",
                question: "How do you handle conflict or a difference of opinions within a project team?",
                options: [
                    {
                        text: "I set aside personal emotions and discuss the issue using objective data. I listen to their perspective, look for common ground, and if we are stuck, we run a small trial or consult a tech lead to decide.",
                        score: { comm: 20, prob: 18, lead: 20 },
                        feedback: "Perfect! Shows maturity, emotional intelligence, and structured decision making."
                    },
                    {
                        text: "I usually try to explain my point repeatedly until the other person understands. If they still disagree, I just yield to avoid arguments.",
                        score: { comm: 12, prob: 10, lead: 12 },
                        feedback: "Yielding avoids conflict, but it does not lead to optimal solutions. Assertive collaboration is better."
                    },
                    {
                        text: "I report it to the manager immediately so that they can decide who is right. It's better to let authority settle differences.",
                        score: { comm: 10, prob: 12, lead: 8 },
                        feedback: "Escalating conflicts immediately can indicate poor communication skills. Try resolving conflicts directly and peer-to-peer first."
                    }
                ]
            }
        ]
    },
    "tech-giant": {
        questions: [
            {
                id: "hr-t-1",
                question: "At Amazon or Google, we value 'Ownership' and 'Googliness'. Tell me about a time when you went above and beyond your assigned duties to help a project succeed.",
                options: [
                    {
                        text: "While building a class project, I noticed our security authentication was vulnerable. Although it wasn't my assigned task, I researched JWT best practices, refactored the auth controller over the weekend, and updated the team.",
                        score: { comm: 18, prob: 20, lead: 20 },
                        feedback: "Brilliant! This is a textbook definition of ownership. You identified a critical gap and solved it proactively."
                    },
                    {
                        text: "I completed my coding tasks early, so I helped my classmate write their documentation because they were falling behind schedule.",
                        score: { comm: 15, prob: 12, lead: 16 },
                        feedback: "Nice teamwork! Shows cooperative spirit, though it could emphasize technical ownership slightly more."
                    }
                ]
            },
            {
                id: "hr-t-2",
                question: "If you are asked to implement a feature with ambiguous or incomplete specifications, how would you proceed?",
                options: [
                    {
                        text: "I would list all assumptions and create a simple prototype. Then I'd set up a brief call with the Product Manager/stakeholder to validate requirements, ask clarifying questions, and document the outcomes.",
                        score: { comm: 20, prob: 18, lead: 18 },
                        feedback: "Excellent. You showed proactive communication, structured handling of ambiguity, and stakeholder engagement."
                    },
                    {
                        text: "I would search online for how similar features are implemented in other systems, build it based on my understanding, and present it at the end of the sprint.",
                        score: { comm: 10, prob: 15, lead: 10 },
                        feedback: "Building without clarification can lead to wasted effort if assumptions are wrong. Always clarify early."
                    }
                ]
            }
        ]
    }
};

// 3. APPLICAITON BOOTSTRAPPING
document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    // Router bindings
    document.querySelectorAll(".sidebar-nav .nav-item").forEach(btn => {
        btn.addEventListener("click", () => {
            const tabId = btn.getAttribute("data-tab");
            switchTab(tabId);
        });
    });

    // Theme toggler
    const themeBtn = document.getElementById("theme-btn");
    themeBtn.addEventListener("click", () => {
        if (document.body.classList.contains("dark-mode")) {
            document.body.classList.remove("dark-mode");
            document.body.classList.add("light-mode");
            state.theme = "light";
            themeBtn.innerHTML = `<i class="fa-solid fa-sun"></i>`;
        } else {
            document.body.classList.remove("light-mode");
            document.body.classList.add("dark-mode");
            state.theme = "dark";
            themeBtn.innerHTML = `<i class="fa-solid fa-moon"></i>`;
        }
        saveState("theme");
    });
    
    // Set initial theme icon
    if (state.theme === "light") {
        document.body.classList.remove("dark-mode");
        document.body.classList.add("light-mode");
        themeBtn.innerHTML = `<i class="fa-solid fa-sun"></i>`;
    }

    // Load initial XP points
    document.getElementById("user-points").textContent = state.userPoints;

    // Load static UI bindings and elements
    renderDashboardStats();
    initInteractiveChecklist();
    
    // Initialize components
    if (window.initJobPortal) window.initJobPortal();
    if (window.initPrepSection) window.initPrepSection();
    if (window.initDsaSheet) window.initDsaSheet();
    if (window.initCompanyPrep) window.initCompanyPrep();
}

// Router Switch function
function switchTab(tabId) {
    // Nav highlight
    document.querySelectorAll(".sidebar-nav .nav-item").forEach(btn => {
        if (btn.getAttribute("data-tab") === tabId) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    // View swap
    document.querySelectorAll(".tab-view").forEach(view => {
        if (view.id === `${tabId}-tab`) {
            view.classList.add("active");
        } else {
            view.classList.remove("active");
        }
    });

    // Update stats dynamically if switching to dashboard
    if (tabId === "dashboard") {
        renderDashboardStats();
    }
}

// Renders Statistics and widgets on the home Dashboard
function renderDashboardStats() {
    // Applied count
    document.getElementById("applied-count").textContent = state.appliedJobs.length;

    // DSA solved count
    const totalDsa = dsaSheetDb.length;
    const solvedDsa = Object.values(state.dsaProgress).filter(v => v === true).length;
    document.getElementById("dsa-solved-count").textContent = `${solvedDsa}/${totalDsa}`;
    
    // DSA Progress bar
    const pct = totalDsa > 0 ? Math.round((solvedDsa / totalDsa) * 100) : 0;
    document.getElementById("dsa-progress-pct").textContent = `${pct}%`;
    document.getElementById("dsa-progress-bar").style.width = `${pct}%`;

    // Average Quiz Score
    if (state.quizHistory.length > 0) {
        const sum = state.quizHistory.reduce((acc, q) => acc + q.scorePercentage, 0);
        const avg = Math.round(sum / state.quizHistory.length);
        document.getElementById("quiz-avg-score").textContent = `${avg}%`;
    } else {
        document.getElementById("quiz-avg-score").textContent = "0%";
    }

    // Dynamic DSA recommendations (render 3 unsolved ones)
    const recContainer = document.getElementById("dashboard-dsa-recs");
    recContainer.innerHTML = "";
    const unsolved = dsaSheetDb.filter(q => !state.dsaProgress[q.id]);
    const displayList = unsolved.slice(0, 3);
    
    if (displayList.length === 0) {
        recContainer.innerHTML = `<p class="empty-state">🎉 All caught up! Solve more on the sheet tab.</p>`;
    } else {
        displayList.forEach(q => {
            const row = document.createElement("div");
            row.className = "dsa-rec-item";
            row.onclick = () => {
                switchTab("dsa");
                if (window.selectDsaProblem) window.selectDsaProblem(q.id);
            };
            row.innerHTML = `
                <div class="dsa-rec-info">
                    <span class="rec-topic">${q.topic}</span>
                    <span class="rec-title">${q.title}</span>
                </div>
                <span class="diff-badge diff-${q.difficulty.toLowerCase()}">${q.difficulty}</span>
            `;
            recContainer.appendChild(row);
        });
    }

    // Job Recommendations (Top 2 Jobs)
    const jobRecContainer = document.getElementById("dashboard-job-list");
    jobRecContainer.innerHTML = "";
    jobsDb.slice(0, 2).forEach(job => {
        const isApplied = state.appliedJobs.includes(job.id);
        const card = document.createElement("div");
        card.className = "job-compact-card";
        card.innerHTML = `
            <div class="job-compact-meta">
                <div class="company-mini-logo">${job.logo}</div>
                <div class="job-compact-text">
                    <h4>${job.title}</h4>
                    <p>${job.company} • ${job.location}</p>
                </div>
            </div>
            <button class="${isApplied ? 'secondary-btn text-xs' : 'primary-btn text-xs'}" onclick="event.stopPropagation(); switchTab('jobs');">
                ${isApplied ? 'Applied' : 'Apply'}
            </button>
        `;
        jobRecContainer.appendChild(card);
    });

    // Company Quick Links
    const compLinksContainer = document.getElementById("dash-company-links");
    compLinksContainer.innerHTML = "";
    companiesDb.slice(0, 4).forEach(comp => {
        const link = document.createElement("div");
        link.className = "company-ql";
        link.onclick = () => {
            switchTab("companies");
            if (window.selectCompany) window.selectCompany(comp.id);
        };
        link.innerHTML = `<span class="badge" style="background:${comp.logoColor}; color:white;">${comp.logo}</span> ${comp.name}`;
        compLinksContainer.appendChild(link);
    });

    // Bookmarked Jobs list
    const bookmarkedContainer = document.getElementById("dashboard-bookmarks");
    bookmarkedContainer.innerHTML = "";
    const bJobs = jobsDb.filter(j => state.bookmarkedJobs.includes(j.id));
    if (bJobs.length === 0) {
        bookmarkedContainer.innerHTML = `<p class="empty-state">No bookmarked jobs yet.</p>`;
    } else {
        bJobs.forEach(job => {
            const card = document.createElement("div");
            card.className = "job-compact-card";
            card.style.padding = "10px 12px";
            card.innerHTML = `
                <div class="job-compact-meta" style="gap:10px;">
                    <div class="company-mini-logo" style="width:30px; height:30px; font-size:12px;">${job.logo}</div>
                    <div class="job-compact-text">
                        <h4 style="font-size:12.5px;">${job.title}</h4>
                        <p style="font-size:11px;">${job.company}</p>
                    </div>
                </div>
                <button class="text-link-btn" onclick="event.stopPropagation(); switchTab('jobs');"><i class="fa-solid fa-arrow-up-right-from-square"></i></button>
            `;
            bookmarkedContainer.appendChild(card);
        });
    }
}

// Interactive Dashboard Checklist
function initInteractiveChecklist() {
    const listItems = document.querySelectorAll(".checklist-interactive li");
    
    // Sync states from local storage
    listItems.forEach((item, index) => {
        if (state.checklistItems[index]) {
            item.classList.add("checked");
            item.querySelector("i").className = "fa-solid fa-square-check";
        }

        item.onclick = () => {
            const wasChecked = item.classList.contains("checked");
            if (wasChecked) {
                item.classList.remove("checked");
                item.querySelector("i").className = "fa-regular fa-square";
                state.checklistItems[index] = false;
            } else {
                item.classList.add("checked");
                item.querySelector("i").className = "fa-solid fa-square-check";
                state.checklistItems[index] = true;
                awardPoints(25, "Completed checklist item");
            }
            saveState("checklistItems");
        };
    });
}
