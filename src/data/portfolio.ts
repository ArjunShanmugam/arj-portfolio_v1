export type AppId =
  | "agentos-lite"
  | "techvisk-ims"
  | "civic-geo"
  | "lsm-engine"
  | "emofinsense"
  | "your-app"
  | "noblq"
  | "about";

export type AppIconKey =
  | "briefcase"
  | "bot"
  | "layers"
  | "mappin"
  | "database"
  | "activity"
  | "building"
  | "notes";

export interface BentoMetric {
  label: string;
  value: string;
  sub?: string;
}

export interface ProjectWindowSpec {
  id: Exclude<AppId, "about">;
  gridAreaClass: string;
  iconBg: string;
  iconKey: AppIconKey;
  iconLabel: string;
  title: string;
  tagline: string;
  statusBadge: string;
  statusTone?: "ok" | "waiting" | "accent";
  overview: string;
  metrics: BentoMetric[];
  architecture: string[];
  techStack: string[];
  actions: { label: string; href: string; primary?: boolean }[];
}

export const PROFILE = {
  name: "Arjun Shanmugam",
  headline: "Backend & Systems Software Engineer · B.Tech CSE (SRMIST, Class of 2027)",
  location: "Chennai / Salem, Tamil Nadu, India",
  bio: "Building practical, systems-level software with deterministic safety gates, event-driven architecture, and empirical benchmarks.",
  githubUrl: "https://github.com/ArjunShanmugam",
  leetcodeUrl: "https://leetcode.com/u/Arjun55",
  linkedinUrl: "https://www.linkedin.com/in/arjun-mj-20b0972b2/",
  personalEmail: "mjarjun55@gmail.com",
  universityEmail: "as7953@srmist.edu.in",
  timezone: "Asia/Kolkata",
};

export const NOBLQ_EXPERIENCE: ProjectWindowSpec = {
  id: "noblq",
  gridAreaClass: "widget--noblq",
  iconBg: "linear-gradient(135deg, #5ac8fa, #0071e3)",
  iconKey: "building",
  iconLabel: "Noblq",
  title: "Noblq",
  tagline: "AI & ML Engineering Intern (Salem, TN · Dec 2025)",
  statusBadge: "Experience",
  statusTone: "accent",
  overview:
    "Containerized personalized course recommendation backend built during my AI & ML Engineering Internship at Noblq in Salem, TN (Dec 2025). Combines dense semantic retrieval with gradient-boosted re-ranking behind a JWT-secured API.",
  metrics: [
    { label: "Tenure", value: "Dec 2025", sub: "Salem, TN" },
    { label: "Retrieval", value: "FAISS", sub: "Sentence-Transformers" },
    { label: "Ranking", value: "LightGBM", sub: "personalized scoring" },
    { label: "Telemetry", value: "Prometheus", sub: "Redis · JWT · Docker" },
  ],
  architecture: [
    "FastAPI microservice backed by MySQL persistence, Redis caching, and JWT authentication.",
    "Sentence-Transformers embeddings indexed in FAISS for fast semantic candidate generation.",
    "LightGBM ranking model instrumented with Prometheus metrics and packaged in Docker containers.",
  ],
  techStack: [
    "FastAPI",
    "MySQL",
    "LightGBM",
    "Sentence-Transformers",
    "FAISS",
    "Redis",
    "JWT",
    "Docker",
    "Prometheus",
  ],
  actions: [
    {
      label: "View on GitHub",
      href: "https://github.com/ArjunShanmugam/Learning-platform",
      primary: true,
    },
  ],
};

export const PROJECT_WINDOWS: ProjectWindowSpec[] = [
  {
    id: "your-app",
    gridAreaClass: "icon--your-app",
    iconBg: "linear-gradient(135deg, #2c2c34, #141418)",
    iconKey: "briefcase",
    iconLabel: "Work / Hire",
    title: "Work / Hire",
    tagline: "Backend & Systems Software Engineer · B.Tech CSE (SRMIST, Class of 2027)",
    statusBadge: "Open to Roles",
    statusTone: "ok",
    overview:
      "I am Arjun Shanmugam, a B.Tech CSE student at SRMIST (Class of 2027) based in Chennai / Salem, Tamil Nadu, India. I build practical, systems-level software with deterministic safety gates, event-driven architecture, and empirical benchmarks.",
    metrics: [
      { label: "Degree", value: "B.Tech CSE", sub: "SRMIST · 2027" },
      { label: "Internship", value: "Noblq", sub: "AI & ML · Dec 2025" },
      { label: "Systems", value: "5+ Shipped", sub: "Backend · Storage · ML" },
      { label: "Location", value: "India", sub: "Chennai / Salem" },
    ],
    architecture: [
      "Deterministic safety gates: validate state transitions and external tool calls before mutation.",
      "Event-driven reliability: transactional outbox, PostgreSQL row-level locking, and bounded DLX/TTL retries.",
      "Empirical benchmarking: fault-injection harnesses, syscall-recording VFS tests, and Prometheus telemetry.",
    ],
    techStack: [
      "Python",
      "C++17/20",
      "FastAPI",
      "PostgreSQL",
      "Redis",
      "RabbitMQ",
      "Docker",
      "TypeScript",
    ],
    actions: [
      { label: "GitHub Profile", href: PROFILE.githubUrl, primary: true },
      { label: "LeetCode (Arjun55)", href: PROFILE.leetcodeUrl },
    ],
  },
  {
    id: "agentos-lite",
    gridAreaClass: "icon--fridgea",
    iconBg: "linear-gradient(135deg, #9b30ff, #5b0fb3)",
    iconKey: "bot",
    iconLabel: "AgentOS Lite",
    title: "AgentOS Lite",
    tagline: "Self-Healing 3-Agent Event-Driven Runtime",
    statusBadge: "100% Recovery",
    statusTone: "ok",
    overview:
      "AgentOS Lite is a self-healing 3-agent event-driven runtime (Executor, Monitor, Supervisor) engineered to prevent silent agent failures. A 4-step deterministic validation gate verifies every state transition, lifting fault-injection task completion from a 40% baseline to 100%.",
    metrics: [
      { label: "Completion", value: "40% → 100%", sub: "fault-injection benchmark" },
      { label: "Recovery MTTR", value: "1.4s–2.5s", sub: "mean recovery time" },
      { label: "Test Suite", value: "82 Tests", sub: "automated verification" },
      { label: "Safety Gate", value: "4-Step", sub: "deterministic validation" },
    ],
    architecture: [
      "3-agent closed-loop topology: Executor runs tasks, Monitor detects anomalies, Supervisor triggers bounded recovery.",
      "4-step deterministic validation gate enforces schema, policy, state invariants, and rollback safety.",
      "Persistent execution state in PostgreSQL/SQLite and Redis with Dockerized Prometheus + Grafana observability.",
    ],
    techStack: [
      "Python",
      "FastAPI",
      "LangGraph",
      "Gemini 2.5 Flash",
      "PostgreSQL / SQLite",
      "Redis",
      "Docker",
      "Prometheus",
      "Grafana",
    ],
    actions: [
      { label: "View on GitHub", href: PROFILE.githubUrl, primary: true },
    ],
  },
  {
    id: "techvisk-ims",
    gridAreaClass: "icon--fogged",
    iconBg: "linear-gradient(135deg, #0a84ff, #0040dd)",
    iconKey: "layers",
    iconLabel: "Techvisk IMS",
    title: "Techvisk IMS",
    tagline: "Distributed Inventory Management System",
    statusBadge: "7-Queue Pipeline",
    statusTone: "accent",
    overview:
      "Techvisk IMS is a distributed inventory backend built for strict consistency under concurrent stock mutations. It combines PostgreSQL row-level locking, Redis cache-aside retrieval, a 7-queue RabbitMQ async pipeline, and an ML forecasting & anomaly sidecar.",
    metrics: [
      { label: "Messaging", value: "7 Queues", sub: "RabbitMQ pipeline" },
      { label: "Concurrency", value: "Row-Level", sub: "PostgreSQL locking" },
      { label: "Reliability", value: "Outbox", sub: "DLX / TTL retries" },
      { label: "ML Sidecar", value: "LightGBM", sub: "+ IsolationForest" },
    ],
    architecture: [
      "PostgreSQL row-level locking prevents oversell races, paired with Redis cache-aside reads for low latency.",
      "Transactional outbox pattern guarantees at-least-once event publishing into a 7-queue RabbitMQ topology with DLX/TTL retries.",
      "Keycloak OIDC/RBAC security and a LightGBM + IsolationForest sidecar for demand forecasting and anomaly detection.",
    ],
    techStack: [
      "PostgreSQL",
      "Redis",
      "RabbitMQ",
      "Keycloak",
      "LightGBM",
      "IsolationForest",
      "FastAPI",
      "Docker",
    ],
    actions: [
      { label: "View on GitHub", href: PROFILE.githubUrl, primary: true },
    ],
  },
  {
    id: "civic-geo",
    gridAreaClass: "icon--lights-out",
    iconBg: "linear-gradient(135deg, #30d158, #128a32)",
    iconKey: "mappin",
    iconLabel: "Civic Geo",
    title: "Civic Geo",
    tagline: "Geo-Aware Civic Incident Reporting & Alerting Platform",
    statusBadge: "Realtime Spatial",
    statusTone: "ok",
    overview:
      "A full-stack spatial reporting and alerting platform enabling citizens and responders to log location-bound civic incidents and receive live proximity alerts. Built with PostGIS spatial indexing, interactive Leaflet maps, and WebSocket fan-out.",
    metrics: [
      { label: "Spatial DB", value: "PostGIS", sub: "PostgreSQL geo-index" },
      { label: "Realtime", value: "WebSockets", sub: "live alert stream" },
      { label: "Mapping", value: "Leaflet", sub: "OpenStreetMap tiles" },
      { label: "Infra", value: "Docker", sub: "FastAPI · Supabase · Redis" },
    ],
    architecture: [
      "Interactive React + React Leaflet client rendering OpenStreetMap layers and live incident clusters.",
      "FastAPI and Supabase backend executing PostGIS proximity and bounding-box queries.",
      "Redis-coordinated WebSocket channels broadcasting real-time incident updates inside Docker containers.",
    ],
    techStack: [
      "React",
      "React Leaflet",
      "OpenStreetMap",
      "FastAPI",
      "Supabase",
      "PostgreSQL (PostGIS)",
      "Redis",
      "WebSockets",
      "Docker",
    ],
    actions: [
      { label: "View on GitHub", href: PROFILE.githubUrl, primary: true },
    ],
  },
  {
    id: "lsm-engine",
    gridAreaClass: "icon--pilottestzone",
    iconBg: "linear-gradient(135deg, #ff9f0a, #c95f00)",
    iconKey: "database",
    iconLabel: "LSM-Tree KV",
    title: "LSM-Tree KV",
    tagline: "C++17/20 Key-Value Storage Engine",
    statusBadge: "Crash-Consistent",
    statusTone: "waiting",
    overview:
      "A C++17/20 Log-Structured Merge-Tree key-value storage engine built from scratch to study write amplification and durability. Includes a syscall-recording Virtual File System (VFS) crash-consistency harness and empirical compaction benchmarks.",
    metrics: [
      { label: "Core", value: "C++17/20", sub: "zero-overhead engine" },
      { label: "Test Harness", value: "VFS", sub: "syscall-recording" },
      { label: "Compaction", value: "2 Modes", sub: "Leveled vs. Size-Tiered" },
      { label: "Verification", value: "Crash-Safe", sub: "power-loss simulation" },
    ],
    architecture: [
      "MemTable, Write-Ahead Log (WAL), and immutable SSTable levels with deterministic compaction.",
      "Syscall-recording VFS test harness replays partial writes and fsync reorderings to verify crash consistency.",
      "Empirical benchmark suite comparing Leveled vs. Size-Tiered compaction across read, write, and space amplification.",
    ],
    techStack: ["C++17", "C++20", "LSM-Tree", "SSTable / WAL", "VFS Harness", "Benchmarks"],
    actions: [
      { label: "View on GitHub", href: PROFILE.githubUrl, primary: true },
    ],
  },
  {
    id: "emofinsense",
    gridAreaClass: "icon--growly",
    iconBg: "linear-gradient(135deg, #ff2d55, #b30f3b)",
    iconKey: "activity",
    iconLabel: "EmoFinSense+",
    title: "EmoFinSense+",
    tagline: "Emotion-Aware Market Sentiment Framework",
    statusBadge: "IEEE ICCWN 2026",
    statusTone: "waiting",
    overview:
      "EmoFinSense+ is an emotion-aware financial market sentiment framework with confidence-based adaptive analytics, prepared as an IEEE ICCWN 2026 submission. It models fine-grained emotional signals beyond binary polarity to improve market signal calibration.",
    metrics: [
      { label: "Venue", value: "IEEE", sub: "ICCWN 2026 submission" },
      { label: "Analytics", value: "Adaptive", sub: "confidence-based" },
      { label: "Domain", value: "FinNLP", sub: "emotion-aware sentiment" },
    ],
    architecture: [
      "Multi-dimensional emotion extraction pipeline capturing nuanced market sentiment signals.",
      "Confidence-based adaptive analytics weighting predictions by calibrated uncertainty.",
      "Evaluated on financial text benchmarks for sentiment-driven market movement correlation.",
    ],
    techStack: ["Python", "NLP", "Sentiment Analysis", "Adaptive Analytics", "IEEE ICCWN 2026"],
    actions: [
      { label: "View on GitHub", href: PROFILE.githubUrl, primary: true },
    ],
  },
];

export const ALL_WINDOWS: ProjectWindowSpec[] = [
  ...PROJECT_WINDOWS,
  NOBLQ_EXPERIENCE,
];
