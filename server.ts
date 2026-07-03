import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { Storage } from "@google-cloud/storage";

dotenv.config();

// Initialize Google Cloud Storage Client
let storage: Storage | null = null;
try {
  storage = new Storage();
} catch (e) {
  console.warn("Could not immediately initialize Storage client with ADC:", e);
}

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "db_sketchflow.json");

app.use(express.json({ limit: "50mb" }));

// Default Seed Data - Technologies (ALL 18 Categories requested)
const defaultTechnologies = [
  { id: "tech-linux", name: "Linux", description: "Operating system core, permissions, command pipelines, and native administration.", logoSlug: "linux", featured: true },
  { id: "tech-redhat", name: "Red Hat", description: "Enterprise Red Hat Linux configurations, subscription servers, and RHCSA competencies.", logoSlug: "redhat", featured: true },
  { id: "tech-docker", name: "Docker", description: "High-performance containerization, Union File Systems overlay, volumes, and networks.", logoSlug: "docker", featured: true },
  { id: "tech-k8s", name: "Kubernetes", description: "Enterprise container orchestrator, ingress controllers, pod routings, and scheduling.", logoSlug: "kubernetes", featured: true },
  { id: "tech-openshift", name: "OpenShift", description: "Red Hat enterprise secure cluster setups, source-to-image build pipelines, and namespaces.", logoSlug: "openshift", featured: true },
  { id: "tech-aws", name: "AWS", description: "Amazon Web Services multi-AZ redundant VPC networks, storage classes, and serverless compute.", logoSlug: "aws", featured: true },
  { id: "tech-azure", name: "Azure", description: "Microsoft Azure cloud operations, active directories, virtual scale architectures, and vaults.", logoSlug: "azure", featured: true },
  { id: "tech-terraform", name: "Terraform", description: "Declarative Infrastructure as Code resource blocks, tfstate drift tracking, and lockers.", logoSlug: "terraform", featured: true },
  { id: "tech-ansible", name: "Ansible", description: "Agentless multi-fleet configuration automation, playbooks, inventories, and states.", logoSlug: "ansible", featured: true },
  { id: "tech-jenkins", name: "Jenkins", description: "Declarative continuous integration automation servers, build nodes, and stages.", logoSlug: "jenkins", featured: false },
  { id: "tech-devops", name: "DevOps", description: "High-frequency deployment release schedules, collaboration methodologies, and microservices.", logoSlug: "devops", featured: true },
  { id: "tech-devsecops", name: "DevSecOps", description: "Security integration, image scanning audits, automated secrets injection, and compliance checkers.", logoSlug: "devsecops", featured: false },
  { id: "tech-git", name: "Git", description: "Distributed client version controls, branch workflows, staging trees, and commit records.", logoSlug: "git", featured: false },
  { id: "tech-github", name: "GitHub", description: "Git project hosting, GitHub Actions automations, branch rules, and pull request audits.", logoSlug: "github", featured: false },
  { id: "tech-cicd", name: "CI/CD", description: "Automatic software build cycles, artifact publication managers, and test runs.", logoSlug: "cicd", featured: true },
  { id: "tech-cloud", name: "Cloud Computing", description: "Strategic SaaS, PaaS, IaaS microservices paradigms, virtual stores, and load-balancing.", logoSlug: "cloud", featured: false },
  { id: "tech-monitoring", name: "Monitoring", description: "Telemetry telemetry pipelines, Prometheus metric scraping, Grafana dashboards, alert systems.", logoSlug: "monitoring", featured: false },
  { id: "tech-networking", name: "Networking", description: "CIDR subnet layouts, IP routes, DNS resolution protocols, firewalls, and reverse proxies.", logoSlug: "networking", featured: false }
];

// Default Seed Data - Courses
const defaultCourses = [
  { id: "course-rhcsa", name: "RHCSA Administration Course", description: "Acquire RHEL terminal proficiency, permission arrays, and storage configurations.", technologyId: "tech-redhat", difficulty: "Intermediate", featured: true },
  { id: "course-linux-basics", name: "Linux System Fundamentals", description: "Learn terminal navigation, text-stream filters, standard pipes, and script building.", technologyId: "tech-linux", difficulty: "Beginner", featured: true },
  { id: "course-docker-fund", name: "Docker Fundamentals", description: "Interactive breakdown of container layers, overlay networking, and dynamic cache layers.", technologyId: "tech-docker", difficulty: "Beginner", featured: true },
  { id: "course-k8s-arch", name: "Kubernetes Core Architecture", description: "Production scale CKA pipelines, routing packets, and load balancing gateways.", technologyId: "tech-k8s", difficulty: "Advanced", featured: true },
  { id: "course-aws-solutions", name: "AWS Solutions Architect Core", description: "Designing multi-region clouds, security credentials, and robust backup pipelines.", technologyId: "tech-aws", difficulty: "Intermediate", featured: true },
  { id: "course-tf-assoc", name: "Terraform Associate Certification", description: "Declarative infrastructure, multi-cloud modules, state lock caches, and variables.", technologyId: "tech-terraform", difficulty: "Intermediate", featured: true },
  { id: "course-ansible-auto", name: "Ansible Playbooks and Roles", description: "Automate machine state baselines using clean agentless YAML configurations.", technologyId: "tech-ansible", difficulty: "Intermediate", featured: true }
];

// Default Seed Data - Topics
const defaultTopics = [
  // Red Hat
  { id: "topic-permissions", name: "File Permissions & ACLs", description: "Demystifying chmod, chown, special sticky bits, and discrete Access Control Lists.", courseId: "course-rhcsa" },
  { id: "topic-user-mgmt", name: "User Management & Delegates", description: "Adding credentials, password expiry properties, and delegations via sudoers file settings.", courseId: "course-rhcsa" },
  
  // Linux Basics
  { id: "topic-bash-piping", name: "Command piping & filters", description: "Master stdout redirection pipes, stdin stream captures, and grep patterns.", courseId: "course-linux-basics" },

  // Docker
  { id: "topic-containers", name: "Container Storage Overlay", description: "Overlay2 file system drivers, cached builds, read-only layers, and volume mounts.", courseId: "course-docker-fund" },
  { id: "topic-docker-network", name: "Bridge & Overlay Networks", description: "Container communication structures, dns namespaces, and host mapping parameters.", courseId: "course-docker-fund" },
  
  // Kubernetes
  { id: "topic-k8s", name: "Kubernetes Pod Routing Pipeline", description: "Tracking physical packets flow across CNI interfaces, virtual interfaces, and kube-proxy rules.", courseId: "course-k8s-arch" },
  { id: "topic-k8s-ingress", name: "Ingress Controllers", description: "Configuring reverse proxy ingress gates, SSL handshakes, and subdomain paths.", courseId: "course-k8s-arch" },

  // AWS
  { id: "topic-aws", name: "AWS Highly-Available Multi-AZ VPC", description: "Constructing VPC gateways, subnet pools, routing structures, and NAT architectures.", courseId: "course-aws-solutions" },

  // Terraform
  { id: "topic-iac", name: "Terraform Reconcile State Flow", description: "Managing state locks, variable compiles, graph structures, plan evaluations, and drift.", courseId: "course-tf-assoc" }
];

// Default Seed Data - Sketchnotes (Including attachments, tags, keywords, counts)
const defaultSketchnotes = [
  {
    id: "sn-1",
    title: "AWS VPC High-Availability Multi-AZ Topology",
    description: "Visual masterclass diagram mapping redundant VPC topology across 3 Availability Zones. Features secure database subnet clusters, public load balancer subnets, internet gateways, and NAT paths for secure backend routing.",
    topicId: "topic-aws",
    imageUrl: null,
    thumbnailUrl: null,
    pdfUrl: "https://example.com/aws-vpc-multiaz-guide.pdf",
    additionalFiles: ["https://example.com/vpc-tf-code.tf", "https://example.com/vpc-subnets-excel.xlsx"],
    tags: ["aws", "infrastructure", "vpc", "high-availability"],
    keywords: ["subnet", "nat gateway", "internet gateway", "route table", "load balancer"],
    views: 342,
    downloads: 148,
    date: "Jun 09, 2026"
  },
  {
    id: "sn-2",
    title: "Docker Container Layered Storage Architecture",
    description: "Detailed step-by-step visual analysis of Union File Systems (UnionFS) overlay drivers. Reviews read-only layers sharing, dynamic copy-on-write mechanisms, image cache optimization steps, and optimizing container writable space.",
    topicId: "topic-containers",
    imageUrl: null,
    thumbnailUrl: null,
    pdfUrl: "https://example.com/docker-storage-overlay.pdf",
    additionalFiles: ["https://example.com/dockerfile-best-practices.txt"],
    tags: ["docker", "storage", "containers", "devops"],
    keywords: ["unionfs", "overlay2", "copy-on-write", "image layer", "caching"],
    views: 189,
    downloads: 72,
    date: "Jun 08, 2026"
  },
  {
    id: "sn-3",
    title: "Kubernetes Pod-to-Pod Packet Routing Pipeline",
    description: "Flowchart depicting networking route systems inside a Kubernetes worker node. Tracks packet paths from container eth0, through standard CNI bridges (cni0), virtual ethernet pairs (veth), iptables proxy rules, up to remote nodes.",
    topicId: "topic-k8s",
    imageUrl: null,
    thumbnailUrl: null,
    pdfUrl: "https://example.com/k8s-pod-networking-schematic.pdf",
    additionalFiles: ["https://example.com/k8s-kube-proxy-rules.yaml"],
    tags: ["kubernetes", "networking", "cni", "pods"],
    keywords: ["packet routing", "kube-proxy", "iptables", "calico", "flannel"],
    views: 521,
    downloads: 247,
    date: "Jun 07, 2026"
  },
  {
    id: "sn-4",
    title: "Terraform Core Declarative State Syncer",
    description: "Diagram clarifying state syncer reconciler loops in Terraform. Visualizes how variables are parsed, compiled with tf files with existing cloud assets, and locked dynamically inside state files securely.",
    topicId: "topic-iac",
    imageUrl: null,
    thumbnailUrl: null,
    pdfUrl: "https://example.com/terraform-state-flow.pdf",
    additionalFiles: ["https://example.com/terraform-backend-s3.tf"],
    tags: ["terraform", "iac", "automation", "state-management"],
    keywords: ["tfstate", "state lock", "plan evaluation", "reconciliation loop", "resource graph"],
    views: 294,
    downloads: 110,
    date: "Jun 06, 2026"
  }
];

const defaultSearchMetrics = [
  { query: "linux permissions", count: 18, timestamp: "2026-06-10T06:00:00Z" },
  { query: "docker networking", count: 24, timestamp: "2026-06-10T05:30:00Z" },
  { query: "k8s routing", count: 32, timestamp: "2026-06-10T04:12:00Z" }
];

const defaultUserActivities = [
  { id: "act-1", username: "BHAKARE", action: "DOWNLOAD", details: "Downloaded Kubernetes Pod Routing schematic PDF.", timestamp: "2026-06-10T06:10:00Z" },
  { id: "act-2", username: "Administrator", action: "UPLOAD", details: "Uploaded Amazon VPC HA structure.", timestamp: "2026-06-10T05:00:00Z" }
];

// Helper to upgrade database and maintain backward compatibility
function upgradeDatabaseSchema(db: any) {
  let updated = false;

  if (!db.technologies || !Array.isArray(db.technologies) || db.technologies.length === 0) {
    db.technologies = defaultTechnologies;
    updated = true;
  }
  if (!db.courses || !Array.isArray(db.courses) || db.courses.length === 0) {
    db.courses = defaultCourses;
    updated = true;
  }
  if (!db.topics || !Array.isArray(db.topics) || db.topics.length === 0) {
    db.topics = defaultTopics;
    updated = true;
  } else {
    // If legacy topics exist, map them to some Course
    db.topics.forEach((t: any) => {
      if (!t.courseId) {
        const idLower = t.id.toLowerCase();
        if (idLower.includes("aws")) t.courseId = "course-aws-solutions";
        else if (idLower.includes("container") || idLower.includes("docker")) t.courseId = "course-docker-fund";
        else if (idLower.includes("k8s") || idLower.includes("kube")) t.courseId = "course-k8s-arch";
        else if (idLower.includes("iac") || idLower.includes("terraform")) t.courseId = "course-tf-assoc";
        else t.courseId = "course-linux-basics";
        updated = true;
      }
    });
  }
  if (!db.sketchnotes || !Array.isArray(db.sketchnotes) || db.sketchnotes.length === 0) {
    db.sketchnotes = defaultSketchnotes;
    updated = true;
  } else {
    // Audit each sketchnote to make sure required fields are present
    db.sketchnotes.forEach((sn: any) => {
      if (!sn.tags) { sn.tags = ["devops", "reference"]; updated = true; }
      if (!sn.keywords) { sn.keywords = ["blueprint"]; updated = true; }
      if (sn.views === undefined) { sn.views = Math.floor(Math.random() * 50) + 10; updated = true; }
      if (sn.downloads === undefined) { sn.downloads = Math.floor(Math.random() * 15) + 2; updated = true; }
    });
  }

  if (!db.searchMetrics || !Array.isArray(db.searchMetrics)) {
    db.searchMetrics = defaultSearchMetrics;
    updated = true;
  }
  if (!db.userActivities || !Array.isArray(db.userActivities)) {
    db.userActivities = defaultUserActivities;
    updated = true;
  }
  if (!db.gcsConfig) {
    db.gcsConfig = {
      bucketName: process.env.GCS_BUCKET_NAME || "",
      projectId: process.env.GOOGLE_CLOUD_PROJECT || "",
      autoUploadOnPublish: true,
      isConfigured: !!process.env.GCS_BUCKET_NAME
    };
    updated = true;
  }

  return { upgradedState: db, changesDone: updated };
}

// Read database or initialize
function getDB() {
  if (!fs.existsSync(DB_FILE)) {
    const initialState = {
      technologies: defaultTechnologies,
      courses: defaultCourses,
      topics: defaultTopics,
      sketchnotes: defaultSketchnotes,
      searchMetrics: defaultSearchMetrics,
      userActivities: defaultUserActivities,
      gcsConfig: {
        bucketName: process.env.GCS_BUCKET_NAME || "",
        projectId: process.env.GOOGLE_CLOUD_PROJECT || "",
        autoUploadOnPublish: true,
        isConfigured: !!process.env.GCS_BUCKET_NAME
      }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2));
    return initialState;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf-8");
    let db = JSON.parse(content);
    
    const { upgradedState, changesDone } = upgradeDatabaseSchema(db);
    if (changesDone) {
      fs.writeFileSync(DB_FILE, JSON.stringify(upgradedState, null, 2));
    }
    return upgradedState;
  } catch (e) {
    console.error("Error reading database file, returning default upgraded state", e);
    return {
      technologies: defaultTechnologies,
      courses: defaultCourses,
      topics: defaultTopics,
      sketchnotes: defaultSketchnotes,
      searchMetrics: defaultSearchMetrics,
      userActivities: defaultUserActivities
    };
  }
}

function saveDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Error writing to database file", e);
  }
}

// Upload helper to GCS
async function uploadToGCS(base64DataOrUrl: string, fileName: string, contentType?: string): Promise<string> {
  const db = getDB();
  const bucketName = db.gcsConfig?.bucketName || process.env.GCS_BUCKET_NAME;
  
  if (!bucketName) {
    throw new Error("GCS Bucket Name is not configured. Please set it in GCS Settings.");
  }

  if (!storage) {
    try {
      storage = new Storage();
    } catch (e: any) {
      throw new Error(`Failed to initialize GCS Storage Client: ${e.message}`);
    }
  }

  const bucket = storage.bucket(bucketName);
  
  // Try checking/creating bucket
  try {
    const [exists] = await bucket.exists();
    if (!exists) {
      console.log(`Bucket ${bucketName} does not exist, attempting to create...`);
      await bucket.create({ location: "US" });
      console.log(`Bucket ${bucketName} created.`);
    }
  } catch (err: any) {
    console.warn(`Bucket check/creation warning for ${bucketName}:`, err.message);
  }

  let buffer: Buffer;
  let mimeType = contentType || "image/png";

  if (base64DataOrUrl.startsWith("data:")) {
    const matches = base64DataOrUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1];
      buffer = Buffer.from(matches[2], "base64");
    } else {
      throw new Error("Invalid base64 data format");
    }
  } else if (base64DataOrUrl.startsWith("http")) {
    try {
      const response = await fetch(base64DataOrUrl);
      if (!response.ok) throw new Error(`Fetch failed with status ${response.status}`);
      const arrayBuffer = await response.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
      mimeType = response.headers.get("content-type") || mimeType;
    } catch (err: any) {
      throw new Error(`Failed to download remote asset to upload to GCS: ${err.message}`);
    }
  } else {
    buffer = Buffer.from(base64DataOrUrl, "base64");
  }

  const file = bucket.file(fileName);
  try {
    await file.save(buffer, {
      metadata: { contentType: mimeType },
      resumable: false,
      public: true
    });
  } catch (aclError: any) {
    console.warn("Could not set public ACL (Uniform Bucket Level Access is enabled). Retrying without ACL...", aclError.message);
    await file.save(buffer, {
      metadata: { contentType: mimeType },
      resumable: false
    });
  }

  return `https://storage.googleapis.com/${bucketName}/${fileName}`;
}

// Ensure database file is generated/accessible on startup
getDB();

// Active SSE client connections
let sseClients: any[] = [];

// Helper to broadcast changes to all active SSE clients
function broadcastUpdate() {
  const db = getDB();
  const payload = JSON.stringify({
    technologies: db.technologies,
    courses: db.courses,
    topics: db.topics,
    sketchnotes: db.sketchnotes,
    searchMetrics: db.searchMetrics,
    userActivities: db.userActivities
  });
  sseClients.forEach((client) => {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch (e) {
      console.error("Failed to write to client, cleaning up on next event", e);
    }
  });
}

// Action log helper
function logUserActivity(db: any, username: string, action: string, details: string) {
  if (!db.userActivities) db.userActivities = [];
  const activeUser = username || "Guest Viewer";
  const newActivity = {
    id: `act-${Math.floor(Math.random() * 1000000)}`,
    username: activeUser,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  db.userActivities.unshift(newActivity);
  if (db.userActivities.length > 50) {
    db.userActivities.pop(); // Keep to recent 50
  }
}

// API REST Endpoints

// 1. Live stream updates endpoint
app.get("/api/realtime-stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.(); // support compression middleware if active

  // Send current state as soon as client connects
  const db = getDB();
  res.write(`data: ${JSON.stringify({
    technologies: db.technologies,
    courses: db.courses,
    topics: db.topics,
    sketchnotes: db.sketchnotes,
    searchMetrics: db.searchMetrics,
    userActivities: db.userActivities
  })}\n\n`);

  sseClients.push(res);

  // Clean connection when client disconnects
  req.on("close", () => {
    sseClients = sseClients.filter((client) => client !== res);
  });
});

// 2. Get database details (Full state)
app.get("/api/db", (req, res) => {
  const db = getDB();
  res.json({
    technologies: db.technologies,
    courses: db.courses,
    topics: db.topics,
    sketchnotes: db.sketchnotes,
    searchMetrics: db.searchMetrics,
    userActivities: db.userActivities
  });
});

// ==================== TECHNOLOGY ENDPOINTS ====================
app.post("/api/technology/create", (req, res) => {
  const { name, description, logoSlug, featured, username } = req.body;
  if (!name || typeof name !== "string") {
    return res.status(400).json({ error: "Required field: name" });
  }

  const db = getDB();
  const idNum = `tech-${Math.floor(Math.random() * 100000)}`;
  const newTech = {
    id: idNum,
    name: name.trim(),
    description: description ? description.trim() : "Custom Technology framework description.",
    logoSlug: logoSlug ? logoSlug.trim().toLowerCase() : "default",
    featured: !!featured
  };

  db.technologies.push(newTech);
  logUserActivity(db, username || "Administrator", "CREATE_TECH", `Established new technology category: ${newTech.name}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, technology: newTech, technologies: db.technologies });
});

app.post("/api/technology/update", (req, res) => {
  const { id, name, description, logoSlug, featured, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const index = db.technologies.findIndex((t: any) => t.id === id);
  if (index === -1) return res.status(404).json({ error: "Technology not found." });

  if (name !== undefined) db.technologies[index].name = name.trim();
  if (description !== undefined) db.technologies[index].description = description.trim();
  if (logoSlug !== undefined) db.technologies[index].logoSlug = logoSlug.trim().toLowerCase();
  if (featured !== undefined) db.technologies[index].featured = !!featured;

  logUserActivity(db, username || "Administrator", "UPDATE_TECH", `Updated details for technology category: ${db.technologies[index].name}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, technology: db.technologies[index] });
});

app.post("/api/technology/delete", (req, res) => {
  const { id, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const techToDelete = db.technologies.find((t: any) => t.id === id);
  if (!techToDelete) return res.status(404).json({ error: "Technology not found." });

  db.technologies = db.technologies.filter((t: any) => t.id !== id);
  
  // Cascade delete Courses linked to this technology
  const coursesToDelete = db.courses.filter((c: any) => c.technologyId === id);
  const courseIds = coursesToDelete.map((c: any) => c.id);
  db.courses = db.courses.filter((c: any) => c.technologyId !== id);

  // Cascade delete Topics linked to those courses
  const topicsToDelete = db.topics.filter((t: any) => courseIds.includes(t.courseId));
  const topicIds = topicsToDelete.map((t: any) => t.id);
  db.topics = db.topics.filter((t: any) => !courseIds.includes(t.courseId));

  // Cascade delete Sketchnotes linked to those topics
  db.sketchnotes = db.sketchnotes.filter((s: any) => !topicIds.includes(s.topicId));

  logUserActivity(db, username || "Administrator", "DELETE_TECH", `Permanently removed technology ${techToDelete.name} and cascaded deleting sub-courses.`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true });
});


// ==================== COURSE ENDPOINTS ====================
app.post("/api/course/create", (req, res) => {
  const { name, description, technologyId, difficulty, featured, username } = req.body;
  if (!name || !technologyId) {
    return res.status(400).json({ error: "Required fields: name, technologyId" });
  }

  const db = getDB();
  const idNum = `course-${Math.floor(Math.random() * 100000)}`;
  const newCourse = {
    id: idNum,
    name: name.trim(),
    description: description ? description.trim() : "Custom Course content module.",
    technologyId,
    difficulty: difficulty || "Intermediate",
    featured: !!featured
  };

  db.courses.push(newCourse);
  logUserActivity(db, username || "Administrator", "CREATE_COURSE", `Created course: ${newCourse.name}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, course: newCourse });
});

app.post("/api/course/update", (req, res) => {
  const { id, name, description, technologyId, difficulty, featured, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const index = db.courses.findIndex((c: any) => c.id === id);
  if (index === -1) return res.status(404).json({ error: "Course not found." });

  if (name !== undefined) db.courses[index].name = name.trim();
  if (description !== undefined) db.courses[index].description = description.trim();
  if (technologyId !== undefined) db.courses[index].technologyId = technologyId;
  if (difficulty !== undefined) db.courses[index].difficulty = difficulty;
  if (featured !== undefined) db.courses[index].featured = !!featured;

  logUserActivity(db, username || "Administrator", "UPDATE_COURSE", `Edited details for course: ${db.courses[index].name}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, course: db.courses[index] });
});

app.post("/api/course/delete", (req, res) => {
  const { id, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const courseToDelete = db.courses.find((c: any) => c.id === id);
  if (!courseToDelete) return res.status(404).json({ error: "Course not found." });

  db.courses = db.courses.filter((c: any) => c.id !== id);

  // Cascade delete Topics linked to this course
  const topicsToDelete = db.topics.filter((t: any) => t.courseId === id);
  const topicIds = topicsToDelete.map((t: any) => t.id);
  db.topics = db.topics.filter((t: any) => t.courseId !== id);

  // Cascade delete Sketchnotes linked to those topics
  db.sketchnotes = db.sketchnotes.filter((s: any) => !topicIds.includes(s.topicId));

  logUserActivity(db, username || "Administrator", "DELETE_COURSE", `Deleted course "${courseToDelete.name}" and cleared all nested topics.`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true });
});


// ==================== TOPIC ENDPOINTS ====================
app.post("/api/topic/create", (req, res) => {
  const { name, description, courseId, username } = req.body;
  if (!name || !courseId) {
    return res.status(400).json({ error: "Required fields: name, courseId" });
  }

  const db = getDB();
  const seedNum = Math.floor(Math.random() * 100000);
  const newTopic = {
    id: `topic-${seedNum}`,
    name: name.trim(),
    description: description ? description.trim() : "Custom registered topic subject.",
    courseId
  };

  db.topics.push(newTopic);
  logUserActivity(db, username || "Administrator", "CREATE_TOPIC", `Registered topic: ${newTopic.name}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, topic: newTopic, topics: db.topics });
});

app.post("/api/topic/update", (req, res) => {
  const { id, name, description, courseId, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const index = db.topics.findIndex((t: any) => t.id === id);
  if (index === -1) return res.status(404).json({ error: "Topic not found." });

  if (name !== undefined) db.topics[index].name = name.trim();
  if (description !== undefined) db.topics[index].description = description.trim();
  if (courseId !== undefined) db.topics[index].courseId = courseId;

  logUserActivity(db, username || "Administrator", "UPDATE_TOPIC", `Updated topic directory: ${db.topics[index].name}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, topic: db.topics[index] });
});

app.post("/api/topic/delete", (req, res) => {
  const { id, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const topicToDelete = db.topics.find((t: any) => t.id === id);
  if (!topicToDelete) return res.status(404).json({ error: "Topic not found." });

  db.topics = db.topics.filter((t: any) => t.id !== id);
  db.sketchnotes = db.sketchnotes.filter((sn: any) => sn.topicId !== id);
  
  logUserActivity(db, username || "Administrator", "DELETE_TOPIC", `Deleted topic "${topicToDelete.name}" and removed child drawings.`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true });
});


// ==================== SKETCHNOTE ENDPOINTS ====================
app.post("/api/sketchnote/upload", async (req, res) => {
  const { title, description, topicId, imageUrl, thumbnailUrl, pdfUrl, additionalFiles, tags, keywords, username } = req.body;
  if (!title || !description || !topicId) {
    return res.status(400).json({ error: "Required fields: title, description, topicId" });
  }

  const db = getDB();
  const topicExists = db.topics.some((t: any) => t.id === topicId);
  if (!topicExists) {
    return res.status(404).json({ error: "Target topic not found." });
  }

  const seedNum = Math.floor(Math.random() * 1000000);
  let finalImageUrl = imageUrl || null;
  let gcsWarning = "";

  if (imageUrl && db.gcsConfig?.bucketName && db.gcsConfig?.autoUploadOnPublish !== false) {
    try {
      const fileExt = imageUrl.startsWith("data:image/jpeg") || imageUrl.endsWith(".jpg") ? "jpg" : "png";
      const fileName = `sketchnotes/sn-upload-${seedNum}-${Date.now()}.${fileExt}`;
      finalImageUrl = await uploadToGCS(imageUrl, fileName);
    } catch (gcsError: any) {
      console.error("GCS auto-upload during publish failed:", gcsError);
      gcsWarning = `Sketchnote published, but GCS upload failed: ${gcsError.message}. Stored in local JSON database.`;
    }
  }

  const customSketchnote = {
    id: `sn-upload-${seedNum}`,
    title: title.trim(),
    description: description.trim(),
    topicId,
    imageUrl: finalImageUrl,
    thumbnailUrl: thumbnailUrl || null,
    pdfUrl: pdfUrl || null,
    additionalFiles: Array.isArray(additionalFiles) ? additionalFiles : [],
    tags: Array.isArray(tags) ? tags : [],
    keywords: Array.isArray(keywords) ? keywords : [],
    views: 0,
    downloads: 0,
    date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" })
  };

  db.sketchnotes.unshift(customSketchnote);
  logUserActivity(db, username || "Administrator", "UPLOAD_SKETCH", `Published sketch diagram: ${customSketchnote.title}${gcsWarning ? " (GCS bypass)" : ""}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, sketchnote: customSketchnote, warning: gcsWarning });
});

app.post("/api/sketchnote/update", async (req, res) => {
  const { id, title, description, topicId, imageUrl, thumbnailUrl, pdfUrl, additionalFiles, tags, keywords, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const index = db.sketchnotes.findIndex((s: any) => s.id === id);
  if (index === -1) return res.status(404).json({ error: "Sketchnote not found." });

  let finalImageUrl = imageUrl;
  let gcsWarning = "";

  if (imageUrl && imageUrl.startsWith("data:") && db.gcsConfig?.bucketName && db.gcsConfig?.autoUploadOnPublish !== false) {
    try {
      const fileExt = imageUrl.startsWith("data:image/jpeg") ? "jpg" : "png";
      const fileName = `sketchnotes/${id}-${Date.now()}.${fileExt}`;
      finalImageUrl = await uploadToGCS(imageUrl, fileName);
    } catch (gcsError: any) {
      console.error("GCS auto-upload during edit/update failed:", gcsError);
      gcsWarning = `Edits saved, but GCS upload failed: ${gcsError.message}. Stored in local JSON database.`;
    }
  }

  if (title !== undefined) db.sketchnotes[index].title = title.trim();
  if (description !== undefined) db.sketchnotes[index].description = description.trim();
  if (topicId !== undefined) db.sketchnotes[index].topicId = topicId;
  if (imageUrl !== undefined) db.sketchnotes[index].imageUrl = finalImageUrl;
  if (thumbnailUrl !== undefined) db.sketchnotes[index].thumbnailUrl = thumbnailUrl;
  if (pdfUrl !== undefined) db.sketchnotes[index].pdfUrl = pdfUrl;
  if (additionalFiles !== undefined) db.sketchnotes[index].additionalFiles = additionalFiles;
  if (tags !== undefined) db.sketchnotes[index].tags = tags;
  if (keywords !== undefined) db.sketchnotes[index].keywords = keywords;

  logUserActivity(db, username || "Administrator", "UPDATE_SKETCH", `Edited sketch layout parameters for "${db.sketchnotes[index].title}"${gcsWarning ? " (GCS bypass)" : ""}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, sketchnote: db.sketchnotes[index], warning: gcsWarning });
});

app.post("/api/sketchnote/delete", (req, res) => {
  const { id, username } = req.body;
  if (!id) {
    return res.status(400).json({ error: "Required field: id" });
  }

  const db = getDB();
  const sketch = db.sketchnotes.find((sn: any) => sn.id === id);
  if (!sketch) return res.status(404).json({ error: "Sketchnote not found." });

  db.sketchnotes = db.sketchnotes.filter((sn: any) => sn.id !== id);
  logUserActivity(db, username || "Administrator", "DELETE_SKETCH", `Permanently removed sketch blueprint "${sketch.title}"`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true });
});


// ==================== METRICS RECORDING ENDPOINTS ====================
app.post("/api/sketchnote/view", (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const sketch = db.sketchnotes.find((sn: any) => sn.id === id);
  if (sketch) {
    sketch.views = (sketch.views || 0) + 1;
    saveDB(db);
    res.json({ success: true, views: sketch.views });
  } else {
    res.status(404).json({ error: "Sketchnote not found." });
  }
});

app.post("/api/sketchnote/download", (req, res) => {
  const { id, username } = req.body;
  if (!id) return res.status(400).json({ error: "Required field: id" });

  const db = getDB();
  const sketch = db.sketchnotes.find((sn: any) => sn.id === id);
  if (sketch) {
    sketch.downloads = (sketch.downloads || 0) + 1;
    logUserActivity(db, username || "Anonymous Guest", "DOWNLOAD", `Downloaded sketch file / resources for layout: "${sketch.title}"`);
    saveDB(db);
    broadcastUpdate();
    res.json({ success: true, downloads: sketch.downloads });
  } else {
    res.status(404).json({ error: "Sketchnote not found." });
  }
});

app.post("/api/search/record", (req, res) => {
  const { query } = req.body;
  if (!query || typeof query !== "string") return res.status(451).json({ error: "Null query" });

  const db = getDB();
  if (!db.searchMetrics) db.searchMetrics = [];
  
  const qClean = query.toLowerCase().trim();
  if (qClean.length > 2) {
    const existing = db.searchMetrics.find((m: any) => m.query === qClean);
    if (existing) {
      existing.count += 1;
      existing.timestamp = new Date().toISOString();
    } else {
      db.searchMetrics.push({
        query: qClean,
        count: 1,
        timestamp: new Date().toISOString()
      });
    }

    if (db.searchMetrics.length > 100) {
      db.searchMetrics.sort((a: any, b: any) => b.count - a.count);
      db.searchMetrics = db.searchMetrics.slice(0, 100); // Top 100 queries
    }
    saveDB(db);
  }
  res.json({ success: true });
});

app.post("/api/activity/record", (req, res) => {
  const { username, action, details } = req.body;
  if (!action || !details) return res.status(400).json({ error: "Missing actions/details fields." });

  const db = getDB();
  logUserActivity(db, username || "Anonymous", action, details);
  saveDB(db);
  broadcastUpdate();
  res.json({ success: true });
});


// ==================== BATCH/BULK ROAD ENDPOINTS ====================
app.post("/api/bulk/sketchnotes", (req, res) => {
  const { action, ids, targetTopicId, targetTags, targetKeywords, username } = req.body;
  if (!action || !Array.isArray(ids) || ids.length === 0) {
    return res.status(404).json({ error: "Bulk system requires 'action' ('delete' | 'move' | 'assign') and 'ids' string array." });
  }

  const db = getDB();
  let statusMessage = "";

  if (action === "delete") {
    const originalCount = db.sketchnotes.length;
    db.sketchnotes = db.sketchnotes.filter((sn: any) => !ids.includes(sn.id));
    const itemsRemoved = originalCount - db.sketchnotes.length;
    statusMessage = `Bulk deleted ${itemsRemoved} sketch templates database-wide.`;
    logUserActivity(db, username || "Administrator", "BULK_DELETE", statusMessage);
  } else if (action === "move") {
    if (!targetTopicId) return res.status(400).json({ error: "Movement action requires a targetTopicId." });
    const targetTopic = db.topics.find((t: any) => t.id === targetTopicId);
    if (!targetTopic) return res.status(404).json({ error: "Target topic not found to translate nodes." });

    let count = 0;
    db.sketchnotes.forEach((sn: any) => {
      if (ids.includes(sn.id)) {
        sn.topicId = targetTopicId;
        count++;
      }
    });
    statusMessage = `Bulk moved ${count} sketches into topic directory folder "${targetTopic.name}" successfully.`;
    logUserActivity(db, username || "Administrator", "BULK_MOVE", statusMessage);
  } else if (action === "assign") {
    let count = 0;
    db.sketchnotes.forEach((sn: any) => {
      if (ids.includes(sn.id)) {
        if (Array.isArray(targetTags)) {
          sn.tags = Array.from(new Set([...(sn.tags || []), ...targetTags]));
        }
        if (Array.isArray(targetKeywords)) {
          sn.keywords = Array.from(new Set([...(sn.keywords || []), ...targetKeywords]));
        }
        count++;
      }
    });
    statusMessage = `Bulk assigned metadata tags/keywords parameters to ${count} sketches.`;
    logUserActivity(db, username || "Administrator", "BULK_META", statusMessage);
  } else {
    return res.status(400).json({ error: "Unsupported bulk action parameter." });
  }

  saveDB(db);
  broadcastUpdate();
  res.json({ success: true, message: statusMessage });
});


// ==================== GOOGLE CLOUD STORAGE ENDPOINTS ====================
app.get("/api/gcs/config", (req, res) => {
  const db = getDB();
  res.json({ success: true, config: db.gcsConfig });
});

app.post("/api/gcs/config", (req, res) => {
  const { bucketName, projectId, autoUploadOnPublish, username } = req.body;
  const db = getDB();
  
  db.gcsConfig = {
    bucketName: (bucketName || "").trim(),
    projectId: (projectId || "").trim(),
    autoUploadOnPublish: autoUploadOnPublish !== false,
    isConfigured: !!(bucketName || "").trim()
  };

  logUserActivity(db, username || "Administrator", "GCS_CONFIG", `Updated GCS bucket settings: ${(bucketName || "").trim()}`);
  saveDB(db);
  broadcastUpdate();

  res.json({ success: true, config: db.gcsConfig });
});

app.post("/api/gcs/test-connection", async (req, res) => {
  const { bucketName } = req.body;
  if (!bucketName) {
    return res.status(400).json({ error: "Missing bucket name." });
  }

  if (!storage) {
    try {
      storage = new Storage();
    } catch (e: any) {
      return res.status(550).json({ error: `Could not instantiate Google Cloud Storage SDK client: ${e.message}` });
    }
  }

  try {
    const bucket = storage.bucket(bucketName);
    const [exists] = await bucket.exists();
    res.json({ success: true, exists });
  } catch (err: any) {
    console.error("GCS bucket exists test failed:", err);
    res.status(500).json({ error: err.message || "Failed connecting to GCS." });
  }
});

app.post("/api/gcs/sync-all", async (req, res) => {
  const { username } = req.body;
  const db = getDB();
  const bucketName = db.gcsConfig?.bucketName || process.env.GCS_BUCKET_NAME;

  if (!bucketName) {
    return res.status(400).json({ error: "GCS Bucket Name is not configured." });
  }

  const results = {
    total: db.sketchnotes.length,
    success: 0,
    failed: 0,
    skipped: 0,
    details: [] as string[]
  };

  for (let i = 0; i < db.sketchnotes.length; i++) {
    const sn = db.sketchnotes[i];
    
    if (sn.imageUrl && sn.imageUrl.includes(`storage.googleapis.com/${bucketName}`)) {
      results.skipped++;
      results.details.push(`[SKIPPED] "${sn.title}" already on GCS.`);
      continue;
    }

    try {
      if (sn.imageUrl) {
        const fileExt = sn.imageUrl.startsWith("data:image/jpeg") || sn.imageUrl.endsWith(".jpg") ? "jpg" : "png";
        const fileName = `sketchnotes/${sn.id}-${Date.now()}.${fileExt}`;
        const publicUrl = await uploadToGCS(sn.imageUrl, fileName);
        sn.imageUrl = publicUrl;
        results.success++;
        results.details.push(`[SUCCESS] "${sn.title}" image uploaded to GCS.`);
      } else {
        results.skipped++;
        results.details.push(`[SKIPPED] "${sn.title}" has no image source.`);
      }
    } catch (err: any) {
      results.failed++;
      results.details.push(`[FAILED] "${sn.title}": ${err.message}`);
    }
  }

  if (results.success > 0) {
    logUserActivity(db, username || "Administrator", "GCS_SYNC_ALL", `Uploaded ${results.success} sketchnotes to GCS bucket "${bucketName}".`);
    saveDB(db);
    broadcastUpdate();
  }

  res.json({ success: true, results });
});

// Boot development or production listeners
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SketchFlow Vault 2.0] Booted and serving port ${PORT}`);
  });
}

startServer();
