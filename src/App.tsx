import React, { useState, useEffect } from "react";
import { 
  Plus, Trash2, Check, RefreshCw, AlertCircle, Upload, X, BookOpen, 
  Image as ImageIcon, ArrowLeft, ShieldCheck, UserCheck, Lock, LogOut, 
  Sparkles, Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCcw, Move,
  TrendingUp, Download, Eye, Tag, Library, ArrowRight, HelpCircle,
  Layers, Database, BarChart2, FolderHeart, Globe, Star, Search, FileText, Edit
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote, SearchMetric, UserActivity } from "./types";

// Modular Import Components
import MegaMenu from "./components/MegaMenu";
import UnnatiLogo from "./components/UnnatiLogo";
import AdminDashboard from "./components/AdminDashboard";
import AdminOrganizer from "./components/AdminOrganizer";
import AdminUploader from "./components/AdminUploader";
import AdminBulk from "./components/AdminBulk";
import AdminAllSketchnotes from "./components/AdminAllSketchnotes";
import AdminGcsSettings from "./components/AdminGcsSettings";
import TechExplorer from "./components/TechExplorer";
import AdvancedSearch from "./components/AdvancedSearch";

export default function App() {
  // Session Authentication state
  const [role, setRole] = useState<"admin" | "viewer" | null>(null);
  const [userName, setUserName] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loginTab, setLoginTab] = useState<"viewer" | "admin">("viewer");

  // Core Relational Repository Database arrays
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [sketchnotes, setSketchnotes] = useState<Sketchnote[]>([]);
  const [searchMetrics, setSearchMetrics] = useState<SearchMetric[]>([]);
  const [userActivities, setUserActivities] = useState<UserActivity[]>([]);
  
  const [loading, setLoading] = useState(true);

  // Client Routing / Navigator states
  const [currentTech, setCurrentTech] = useState<Technology | null>(null);
  const [currentCourse, setCurrentCourse] = useState<Course | null>(null);
  const [currentTopic, setCurrentTopic] = useState<Topic | null>(null);
  const [searchActive, setSearchActive] = useState(false);

  // Active Admin Sub-tab Menu 'dashboard' | 'organizer' | 'uploader' | 'bulk' | 'all_sketchnotes' | 'gcs_settings'
  const [adminTab, setAdminTab] = useState<"dashboard" | "organizer" | "uploader" | "bulk" | "all_sketchnotes" | "gcs_settings">("dashboard");

  // Lightbox & Pan Zoom Arena states
  const [activeViewerSketchnote, setActiveViewerSketchnote] = useState<Sketchnote | null>(null);
  const [isFullscreenImage, setIsFullscreenImage] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Inline Sketchnote Editor states
  const [isEditingSketchnote, setIsEditingSketchnote] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editPdfUrl, setEditPdfUrl] = useState("");
  const [editAdditionalFiles, setEditAdditionalFiles] = useState("");
  const [editTags, setEditTags] = useState("");
  const [editKeywords, setEditKeywords] = useState("");
  const [editTopicId, setEditTopicId] = useState("");

  // Home Screen search prompt landing hook
  const [homeSearchQuery, setHomeSearchQuery] = useState("");

  // Load configuration from local storage
  useEffect(() => {
    const savedRole = localStorage.getItem("sketchtone_role");
    const savedName = localStorage.getItem("sketchtone_username");
    if (savedRole === "admin" || savedRole === "viewer") {
      setRole(savedRole as any);
      setUserName(savedName || "Guest User");
    }
  }, []);

  // Sync state backend database fetcher (SSE Stream + polling fallback)
  const fetchDatabaseState = async (showProgressIndicator = true) => {
    if (showProgressIndicator) setLoading(true);
    try {
      const resp = await fetch("/api/db");
      if (!resp.ok) throw new Error("Terminal network fetch failure");
      const data = await resp.json();
      
      setTechnologies(data.technologies || []);
      setCourses(data.courses || []);
      setTopics(data.topics || []);
      setSketchnotes(data.sketchnotes || []);
      setSearchMetrics(data.searchMetrics || []);
      setUserActivities(data.userActivities || []);
    } catch (e) {
      console.error("Critical database fetch failure, polling fallback retry", e);
    } finally {
      if (showProgressIndicator) setLoading(false);
    }
  };

  // 1. Initial REST Pull
  useEffect(() => {
    fetchDatabaseState(true);
  }, []);

  // 2. Real-time event stream hook
  useEffect(() => {
    const eventSource = new EventSource("/api/realtime-stream");

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setTechnologies(data.technologies || []);
        setCourses(data.courses || []);
        setTopics(data.topics || []);
        setSketchnotes(data.sketchnotes || []);
        setSearchMetrics(data.searchMetrics || []);
        setUserActivities(data.userActivities || []);
      } catch (err) {
        console.error("SSE stream framing decode exception", err);
      }
    };

    eventSource.onerror = (e) => {
      console.warn("Real-time SSE disconnected, switching to fallback polling mode");
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  // 3. Background Polling Fallback (re-verify every 6 seconds as safe measure)
  useEffect(() => {
    const timer = setInterval(() => {
      fetchDatabaseState(false);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // Authentication Handlers
  const handleViewerLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const finalName = userName.trim() || `Viewer_${Math.floor(Math.random() * 1000)}`;
    setRole("viewer");
    setUserName(finalName);
    localStorage.setItem("sketchtone_role", "viewer");
    localStorage.setItem("sketchtone_username", finalName);

    // Record guest logging activity
    fetch("/api/activity/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: finalName, action: "AUTHENTICATE", details: "Viewer session authenticated." })
    });
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (adminPassword === "unnati@123") {
      setRole("admin");
      setUserName("Administrator");
      localStorage.setItem("sketchtone_role", "admin");
      localStorage.setItem("sketchtone_username", "Administrator");

      fetch("/api/activity/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "Administrator", action: "AUTHENTICATE", details: "Admin security portal unlocked." })
      });
    } else {
      setAuthError("Incorrect system password. Authenticate via correct credentials.");
    }
  };

  const handleSignOut = () => {
    fetch("/api/activity/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: userName, action: "SIGNOUT", details: "Session signed out." })
    });

    setRole(null);
    setUserName("");
    setAdminPassword("");
    setAuthError("");
    localStorage.removeItem("sketchtone_role");
    localStorage.removeItem("sketchtone_username");
  };

  // Technology Operations
  const handleCreateTech = async (fields: any) => {
    const r = await fetch("/api/technology/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Could not create category");
    return r.json();
  };

  const handleUpdateTech = async (fields: any) => {
    const r = await fetch("/api/technology/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Could not update category");
    return r.json();
  };

  const handleDeleteTech = async (id: string) => {
    const r = await fetch("/api/technology/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, username: userName })
    });
    if (!r.ok) throw new Error("Could not delete category");
    return r.json();
  };

  // Course Operations
  const handleCreateCourse = async (fields: any) => {
    const r = await fetch("/api/course/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Could not create course");
    return r.json();
  };

  const handleUpdateCourse = async (fields: any) => {
    const r = await fetch("/api/course/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Could not update course");
    return r.json();
  };

  const handleDeleteCourse = async (id: string) => {
    const r = await fetch("/api/course/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, username: userName })
    });
    if (!r.ok) throw new Error("Could not delete course");
    return r.json();
  };

  // Topic Operations
  const handleCreateTopic = async (fields: any) => {
    const r = await fetch("/api/topic/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Could not create topic");
    return r.json();
  };

  const handleUpdateTopic = async (fields: any) => {
    const r = await fetch("/api/topic/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Could not update topic");
    return r.json();
  };

  const handleDeleteTopic = async (id: string) => {
    const r = await fetch("/api/topic/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, username: userName })
    });
    if (!r.ok) throw new Error("Could not delete topic");
    return r.json();
  };

  // Sketchnote Operations
  const handleUploadSketchnote = async (fields: any) => {
    const r = await fetch("/api/sketchnote/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Upload aborted");
    return r.json();
  };

  const handleDeleteSketchnote = async (id: string) => {
    const r = await fetch("/api/sketchnote/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, username: userName })
    });
    if (!r.ok) throw new Error("Could not delete sketchnote");
    const res = await r.json();
    if (activeViewerSketchnote?.id === id) {
      setActiveViewerSketchnote(null);
    }
    await fetchDatabaseState(true);
    return res;
  };

  const handleTriggerBulkOperation = async (fields: any) => {
    const r = await fetch("/api/bulk/sketchnotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...fields, username: userName })
    });
    if (!r.ok) throw new Error("Bulk updates failed");
    return r.json();
  };

  // Search recording metric logging helper
  const handleRecordSearchQueryMetric = (term: string) => {
    fetch("/api/search/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: term })
    });
  };

  // View Counter & Lightbox Launcher
  const handleLaunchSketchnoteViewer = (sn: Sketchnote) => {
    setActiveViewerSketchnote(sn);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
    setIsEditingSketchnote(false);

    // increment views count
    fetch("/api/sketchnote/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sn.id })
    });
  };

  const handleCloseSketchnoteViewer = () => {
    setActiveViewerSketchnote(null);
    setIsEditingSketchnote(false);
  };

  const handleStartEditingSketchnote = (sn: Sketchnote) => {
    setEditTitle(sn.title);
    setEditDescription(sn.description);
    setEditImageUrl(sn.imageUrl || "");
    setEditPdfUrl(sn.pdfUrl || "");
    setEditAdditionalFiles((sn.additionalFiles || []).join(", "));
    setEditTags(sn.tags.join(", "));
    setEditKeywords(sn.keywords.join(", "));
    setEditTopicId(sn.topicId);
    setIsEditingSketchnote(true);
  };

  const handleSaveSketchnoteEdits = async () => {
    if (!activeViewerSketchnote) return;
    try {
      const updatedFields: Partial<Sketchnote> = {
        title: editTitle,
        description: editDescription,
        imageUrl: editImageUrl.trim() ? editImageUrl.trim() : null,
        pdfUrl: editPdfUrl.trim() ? editPdfUrl.trim() : null,
        additionalFiles: editAdditionalFiles.split(",").map(x => x.trim()).filter(Boolean),
        tags: editTags.split(",").map(x => x.trim()).filter(Boolean),
        keywords: editKeywords.split(",").map(x => x.trim()).filter(Boolean),
        topicId: editTopicId
      };
      
      const r = await fetch("/api/sketchnote/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activeViewerSketchnote.id, ...updatedFields, username: userName })
      });
      if (!r.ok) throw new Error("Failed to save changes");
      const res = await r.json();
      if (res.success && res.sketchnote) {
        setActiveViewerSketchnote(res.sketchnote);
        setIsEditingSketchnote(false);
        await fetchDatabaseState(true);
      }
    } catch (err: any) {
      alert(err.message || "Could not save edits.");
    }
  };

  // Download Action tracker
  const handleDownloadSketchnoteAssets = (sn: Sketchnote) => {
    fetch("/api/sketchnote/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: sn.id, username: userName })
    });

    // Attempt to open PDF link if it exists
    if (sn.pdfUrl) {
      window.open(sn.pdfUrl, "_blank");
    } else {
      alert(`Preparing Resource Pack downloads for layout: "${sn.title}". Supplemental resources: ${sn.additionalFiles?.length || 0} links.`);
    }
  };

  // Panning & dragging coordinates math
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsPanning(true);
    setPanStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isPanning || zoomLevel <= 1) return;
    setPosition({
      x: e.clientX - panStart.x,
      y: e.clientY - panStart.y
    });
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.3, 3));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.3, 0.8));
  const handleResetZoom = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  // Navigation callbacks
  const onSelectTechCategory = (tech: Technology | null) => {
    setSearchActive(false);
    setCurrentTech(tech);
    setCurrentCourse(null);
    setCurrentTopic(null);
  };

  const onSelectCourseCategory = (course: Course | null) => {
    setSearchActive(false);
    if (course) {
      const tech = technologies.find(t => t.id === course.technologyId);
      if (tech) setCurrentTech(tech);
    }
    setCurrentCourse(course);
    setCurrentTopic(null);
  };

  const onSelectTopicCategory = (topic: Topic | null) => {
    setSearchActive(false);
    if (topic) {
      const course = courses.find(c => c.id === topic.courseId);
      const tech = course ? technologies.find(t => t.id === course.technologyId) : null;
      if (tech) setCurrentTech(tech);
      if (course) setCurrentCourse(course);
    }
    setCurrentTopic(topic);
  };

  const resetBrowseToHome = () => {
    setSearchActive(false);
    setCurrentTech(null);
    setCurrentCourse(null);
    setCurrentTopic(null);
  };

  // UI Resolvers
  const getTechIconImage = (slug: string) => {
    switch (slug) {
      case "linux": return <Globe className="w-5 h-5 text-indigo-600" />;
      case "redhat": return <Star className="w-5 h-5 text-red-650 text-red-500" />;
      case "docker": return <Database className="w-5 h-5 text-emerald-600" />;
      case "kubernetes": return <Layers className="w-5 h-5 text-blue-500" />;
      default: return <Sparkles className="w-5 h-5 text-indigo-500" />;
    }
  };

  // Render Login Gate Screen
  if (!role) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 md:p-8 font-sans select-none relative overflow-hidden" id="auth-gateway-container">
        {/* Glow ambient background arrays */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/10 blur-3xl rounded-full"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-sky-500/10 blur-3xl rounded-full"></div>

        <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl relative z-10 p-6 md:p-8 space-y-6">
          <div className="text-center space-y-4">
            <UnnatiLogo size="md" showText={true} className="justify-center scale-95" />
            <div className="space-y-1">
              <h1 className="text-sm font-mono font-extrabold tracking-tight text-slate-800">
                Sketchnote Repository Gateway
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">Select credentials mode to unlock training shelf</p>
            </div>
          </div>

          {/* Toggle Tab header */}
          <div className="bg-slate-50 p-1.5 rounded-xl border border-slate-150 grid grid-cols-2 text-xs font-mono font-bold select-none text-center">
            <button
              onClick={() => { setLoginTab("viewer"); setAuthError(""); }}
              className={`p-2.5 rounded-lg transition ${loginTab === "viewer" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              👤 Viewer Entry
            </button>
            <button
              onClick={() => { setLoginTab("admin"); setAuthError(""); }}
              className={`p-2.5 rounded-lg transition ${loginTab === "admin" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
            >
              🔒 Administrator
            </button>
          </div>

          {/* Error Banner */}
          {authError && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-750 rounded-xl text-center font-mono text-[11px] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {/* Forms center */}
          {loginTab === "viewer" ? (
            <form onSubmit={handleViewerLoginSubmit} className="space-y-4 text-xs font-mono">
              <div className="space-y-1.5">
                <label className="block text-slate-500 uppercase tracking-widest text-[9px] font-bold">Your handle / Username</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="e.g. Ashutosh Bhakare"
                  className="w-full text-xs font-sans rounded-xl border border-slate-200 p-3 outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-3 rounded-xl shadow-md shadow-indigo-100 transition text-center"
              >
                Access Library Vault
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLoginSubmit} className="space-y-4 text-xs font-mono">
              <div className="space-y-1.5">
                <label className="block text-slate-500 uppercase tracking-widest text-[9px] font-bold">Admin Platform Password</label>
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs font-sans rounded-xl border border-slate-200 p-3 outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-slate-905 bg-slate-900 hover:bg-slate-800 text-white font-bold p-3 rounded-xl shadow-md transition text-center"
              >
                Unlock Platform Admin
              </button>
            </form>
          )}

          <div className="pt-2 text-center text-[10px] text-slate-400 font-mono border-t border-slate-100">
            Secure offline-ready repository structure • Version 2.0
          </div>
        </div>
      </div>
    );
  }

  // Active Main Dashboard Layout when signed in
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between" id="sketchtone-app-shell">
      
      {/* Sticky glassmorphic Mega Menu navbar header */}
      <MegaMenu
        technologies={technologies}
        courses={courses}
        onSelectTech={onSelectTechCategory}
        onSelectCourse={onSelectCourseCategory}
        onGoHome={resetBrowseToHome}
        onOpenSearch={() => setSearchActive(true)}
        username={userName}
        role={role}
        onSignOut={handleSignOut}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">

        {/* Global Catalog Loading skeleton state */}
        {loading && (
          <div className="p-12 text-center space-y-3 font-mono bg-white border rounded-2xl animate-pulse">
            <RefreshCw className="w-7 h-7 text-indigo-600 animate-spin mx-auto" />
            <span className="text-xs text-slate-400 block pb-1">Syncing cloud streams index, indexing categories...</span>
          </div>
        )}

        {!loading && (() => {
          // ==================== VIEW CASE 1: SEARCH CENTER ====================
          if (searchActive) {
            return (
              <AdvancedSearch
                technologies={technologies}
                courses={courses}
                topics={topics}
                sketchnotes={sketchnotes}
                searchMetrics={searchMetrics}
                onOpenSketchnote={handleLaunchSketchnoteViewer}
                onRecordSearchQuery={handleRecordSearchQueryMetric}
              />
            );
          }

          // ==================== VIEW CASE 2: REGULAR VIEWER FLOW ====================
          if (role === "viewer") {

            // A. Specific Drilldown Active (Viewing Category, Course or Topic)
            if (currentTech || currentCourse || currentTopic) {
              return (
                <TechExplorer
                  currentTech={currentTech}
                  currentCourse={currentCourse}
                  currentTopic={currentTopic}
                  technologies={technologies}
                  courses={courses}
                  topics={topics}
                  sketchnotes={sketchnotes}
                  onSelectTech={onSelectTechCategory}
                  onSelectCourse={onSelectCourseCategory}
                  onSelectTopic={onSelectTopicCategory}
                  onOpenSketchnote={handleLaunchSketchnoteViewer}
                  onDownloadSketchnote={handleDownloadSketchnoteAssets}
                />
              );
            }

            // B. Viewer Default Homepage (Home)
            return (
              <div className="space-y-10 animate-in fade-in duration-200">
                {/* 1. Large Hero Jumbotron Area */}
                <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-8 md:p-12 border border-indigo-500/20 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[300px]">
                  <div className="space-y-4 max-w-2xl relative z-10">
                    <div className="inline-flex items-center gap-1.5 py-1 px-3 bg-white/10 border border-white/20 text-indigo-200 font-mono text-[9px] font-extrabold uppercase rounded-full tracking-widest shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 animate-bounce" />
                      <span>OFFLINE GITOPS TRAINING PLATFORM</span>
                    </div>
                    <h2 className="text-2xl md:text-4xl font-extrabold tracking-tight font-sans leading-tight">
                      Master Cloud System Architectures through Visual Sketchnotes
                    </h2>
                    <p className="text-xs md:text-sm text-slate-300 font-sans leading-relaxed font-light">
                      Professional-grade blueprints mapped dynamically from Technology ➔ Course ➔ Subject Topic. Discover container layers, pod routing vectors, multi-AZ cloud subnets, and automation playbooks simply.
                    </p>
                  </div>

                  {/* Integrated Search Trigger Bar on Hero */}
                  <div className="max-w-xl w-full mt-6 relative z-10">
                    <div 
                      onClick={() => setSearchActive(true)}
                      className="w-full bg-white text-slate-400 p-3.5 rounded-2xl cursor-pointer flex items-center justify-between shadow-lg hover:shadow-xl transition"
                    >
                      <div className="flex items-center gap-3">
                        <Search className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span className="text-xs font-sans font-light">Search across Technology name, Courses, Tags, and Sketchnotes...</span>
                      </div>
                      <span className="text-[10px] bg-slate-50 border border-slate-205 py-0.5 px-2 rounded-sm text-slate-450 font-mono uppercase font-bold shrink-0">Faceted search</span>
                    </div>
                  </div>

                  {/* Glowing decorative background vectors */}
                  <div className="absolute top-1/2 right-0 w-80 h-80 bg-indigo-500/15 blur-3xl rounded-full"></div>
                  <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-sky-400/10 blur-2xl rounded-full"></div>
                </div>

                {/* 2. Featured Technologies Shelf */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <h3 className="text-xs font-mono font-extrabold uppercase tracking-widest text-slate-650 flex items-center gap-1.5">
                        <Library className="w-4 h-4 text-canvas text-indigo-550" />
                        <span>Featured Technology Categories</span>
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Select any category room to open certified training course tracks</p>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      📚 Total Directories: <strong>{technologies.length}</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {technologies.filter(t => t.featured || technologies.length <= 4).map(tech => {
                      const coursesCount = courses.filter(c => c.technologyId === tech.id).length;
                      const sketchesCount = sketchnotes.filter(sn => {
                        const topic = topics.find(tp => tp.id === sn.topicId);
                        const course = topic ? courses.find(cr => cr.id === topic.courseId) : null;
                        return course?.technologyId === tech.id;
                      }).length;

                      return (
                        <div
                          key={tech.id}
                          onClick={() => onSelectTechCategory(tech)}
                          className="group bg-white border border-slate-200 hover:border-indigo-400 shadow-xs hover:shadow-md p-5 rounded-2xl cursor-pointer transition flex flex-col justify-between min-h-[200px]"
                        >
                          <div className="space-y-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-50 text-indigo-650 flex items-center justify-center border border-slate-150 transition group-hover:scale-105 duration-150">
                              {getTechIconImage(tech.logoSlug)}
                            </div>
                            <div>
                              <h4 className="text-xs font-extrabold text-slate-850 group-hover:text-indigo-605 transition tracking-tight">{tech.name}</h4>
                              <p className="text-[10px] mt-1 text-slate-400 leading-relaxed font-sans line-clamp-2 font-light">{tech.description}</p>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-[10px] font-mono text-slate-500">
                            <span className="flex items-center gap-2">
                              <span><strong>{coursesCount}</strong> courses</span>
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                              <span><strong>{sketchesCount}</strong> drawings</span>
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-350 group-hover:text-indigo-600 transition duration-150" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Popular Sketchnotes horizontal shelf */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-mono font-extrabold uppercase tracking-widest text-slate-650 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-pink-500 animate-pulse" />
                        <span>Most Popular Visual diagrams</span>
                      </h3>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-mono">Highly retrieved sketchnote reference models</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...sketchnotes]
                      .sort((a,b) => (b.views || 0) - (a.views || 0))
                      .slice(0, 3)
                      .map(sn => {
                        const topic = topics.find(tp => tp.id === sn.topicId);
                        const techName = topic ? (technologies.find(tc => {
                          const crs = courses.find(c => c.id === topic.courseId);
                          return crs?.technologyId === tc.id;
                        })?.name || "") : "";

                        return (
                          <div
                            key={sn.id}
                            onClick={() => handleLaunchSketchnoteViewer(sn)}
                            className="bg-white border border-slate-200 hover:border-indigo-400 p-4 rounded-2xl hover:shadow-md cursor-zoom-in transition space-y-3 flex flex-col justify-between"
                          >
                            <div className="space-y-2">
                              <div className="h-24 bg-gradient-to-tr from-slate-100 to-indigo-50 border border-slate-200 rounded-lg flex items-center justify-center p-2 relative overflow-hidden">
                                {sn.imageUrl ? (
                                  <img src={sn.imageUrl} referrerPolicy="no-referrer" alt={sn.title} className="w-full h-full object-cover rounded-md" />
                                ) : (
                                  <ImageIcon className="w-5 h-5 text-indigo-405 opacity-30" />
                                )}
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-[8.5px] font-mono text-indigo-600 font-bold uppercase">{techName} • {topic?.name}</span>
                                <h4 className="text-xs font-extrabold text-slate-800 line-clamp-1 tracking-tight leading-snug">{sn.title}</h4>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[9px] text-slate-405 font-mono">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3.5 h-3.5 text-indigo-400" />
                                <span>{sn.views || 0} views</span>
                              </span>
                              <span className="text-[8px] bg-indigo-50 border border-indigo-100 font-bold uppercase text-indigo-650 px-1 py-0.5 rounded-sm">
                                Fullscreen zoom
                              </span>
                            </div>
                          </div>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Structured Certification paths row */}
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white space-y-4 shadow-lg border border-indigo-400/20 relative overflow-hidden select-none">
                  <div className="space-y-1 relative z-10">
                    <span className="text-[9px] bg-white/10 text-white/90 border border-white/20 font-mono py-0.5 px-2.5 rounded-full uppercase tracking-widest font-extrabold">
                      Certification Pathfinders
                    </span>
                    <h3 className="text-base font-extrabold font-sans">
                      Standard DevOps Career Pipelines
                    </h3>
                    <p className="text-xs text-indigo-200 font-sans max-w-lg leading-relaxed font-light">
                      Follow visual learning roadmaps structured carefully by senior enterprise coaches:
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10 pt-2 text-xs font-mono">
                    {/* Path 1 */}
                    <div className="bg-white/5 border border-white/10 p-3.5 rounded-2xl flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-indigo-300 uppercase block font-bold">Linux Administration</span>
                        <h4 className="text-xs font-extrabold text-white">RHCSA Exam Certification Syllabus</h4>
                      </div>
                      <button 
                        onClick={() => onSelectCourseCategory(courses.find(c=>c.id==="course-rhcsa") || null)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Path 2 */}
                    <div className="bg-white/5 border border-white/10 p-3.5 rounded-2xl flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[8px] text-indigo-300 uppercase block font-bold">Container Orchestration</span>
                        <h4 className="text-xs font-extrabold text-white">Docker Fundamentals ➔ Kubernetes CKA</h4>
                      </div>
                      <button 
                        onClick={() => onSelectCourseCategory(courses.find(c=>c.id==="course-k8s-arch") || null)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-lg"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Glowing decoration vectors */}
                  <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/25 blur-3xl rounded-full"></div>
                </div>

                {/* 5. Help Circle tipped guidelines footer */}
                <div className="text-[10.5px] leading-relaxed text-slate-500 bg-white border border-slate-200 p-4 rounded-2xl flex items-start gap-3 select-text shadow-xs">
                  <HelpCircle className="w-5 h-5 text-indigo-550 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-slate-800">Need specific documentation?</h5>
                    <p className="font-sans font-light">
                      This repository utilizes <strong>Server-Sent Events (SSE)</strong> representing a durable single-session state pipeline. If you publish or update drawings from another laptop or device in dual-screen mode, changes automatically stream and reflect instantly without manual refreshing!
                    </p>
                  </div>
                </div>

              </div>
            );
          }

          // ==================== VIEW CASE 3: THE ADMIN PANEL ====================
          return (
            <div className="space-y-6">
              
              {/* Layout title */}
              <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-sm font-mono tracking-tight font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
                    <ShieldCheck className="w-5 h-5 text-indigo-600" />
                    <span>Unnati Central Management Console</span>
                  </h2>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">Edit, upload, and batch administer sketchnotes and courses</p>
                </div>

                <div className="text-[10px] font-mono text-indigo-600 bg-indigo-50 border border-indigo-150 py-1.5 px-3.5 rounded-xl font-bold">
                  🔐 Administrator Session Active
                </div>
              </div>

              {/* Advanced tabs menu deck */}
              <div className="bg-white p-1.5 border border-slate-200 rounded-xl grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1.5 select-none text-center font-mono font-bold text-xs">
                <button
                  onClick={() => setAdminTab("dashboard")}
                  className={`p-2.5 rounded-lg transition ${adminTab === "dashboard" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-550 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  📊 Analytics Dashboard
                </button>
                <button
                  onClick={() => setAdminTab("organizer")}
                  className={`p-2.5 rounded-lg transition ${adminTab === "organizer" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-550 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  📁 Directory Organizer
                </button>
                <button
                  onClick={() => setAdminTab("uploader")}
                  className={`p-2.5 rounded-lg transition ${adminTab === "uploader" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-550 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  ✨ Smart Uploader
                </button>
                <button
                  onClick={() => setAdminTab("bulk")}
                  className={`p-2.5 rounded-lg transition ${adminTab === "bulk" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-550 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  ⚡ Bulk Toolkit
                </button>
                <button
                  onClick={() => setAdminTab("all_sketchnotes")}
                  className={`p-2.5 rounded-lg transition ${adminTab === "all_sketchnotes" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-550 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  🖼️ All Sketchnotes
                </button>
                <button
                  onClick={() => setAdminTab("gcs_settings")}
                  className={`p-2.5 rounded-lg transition ${adminTab === "gcs_settings" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-550 hover:text-slate-800 hover:bg-slate-50"}`}
                >
                  📦 GCS Settings
                </button>
              </div>

              {/* Display subcomponent matching active tab selection */}
              <div className="animate-in fade-in duration-200">
                {adminTab === "dashboard" && (
                  <AdminDashboard
                    technologies={technologies}
                    courses={courses}
                    topics={topics}
                    sketchnotes={sketchnotes}
                    searchMetrics={searchMetrics}
                    userActivities={userActivities}
                    onSelectSketchnote={handleLaunchSketchnoteViewer}
                    onRefresh={() => fetchDatabaseState(true)}
                    loading={loading}
                  />
                )}

                {adminTab === "organizer" && (
                  <AdminOrganizer
                    technologies={technologies}
                    courses={courses}
                    topics={topics}
                    sketchnotes={sketchnotes}
                    onCreateTech={handleCreateTech}
                    onUpdateTech={handleUpdateTech}
                    onDeleteTech={handleDeleteTech}
                    onCreateCourse={handleCreateCourse}
                    onUpdateCourse={handleUpdateCourse}
                    onDeleteCourse={handleDeleteCourse}
                    onCreateTopic={handleCreateTopic}
                    onUpdateTopic={handleUpdateTopic}
                    onDeleteTopic={handleDeleteTopic}
                    onDeleteSketchnote={handleDeleteSketchnote}
                  />
                )}

                {adminTab === "uploader" && (
                  <AdminUploader
                    technologies={technologies}
                    courses={courses}
                    topics={topics}
                    onUploadSketchnote={handleUploadSketchnote}
                  />
                )}

                {adminTab === "bulk" && (
                  <AdminBulk
                    technologies={technologies}
                    courses={courses}
                    topics={topics}
                    sketchnotes={sketchnotes}
                    onTriggerBulkOperation={handleTriggerBulkOperation}
                    onDeleteSketchnote={handleDeleteSketchnote}
                  />
                )}

                {adminTab === "all_sketchnotes" && (
                  <AdminAllSketchnotes
                    technologies={technologies}
                    courses={courses}
                    topics={topics}
                    sketchnotes={sketchnotes}
                    onSelectSketchnote={handleLaunchSketchnoteViewer}
                    onDeleteSketchnote={handleDeleteSketchnote}
                  />
                )}

                {adminTab === "gcs_settings" && (
                  <AdminGcsSettings
                    onRefreshDB={() => fetchDatabaseState(true)}
                    userName={userName}
                  />
                )}
              </div>

            </div>
          );
        })()}

      </main>

      {/* Primary Lightbox Overlay & Full Interactive Panning Zoom Arena */}
      {activeViewerSketchnote && (
        <div className="fixed inset-0 bg-slate-905 bg-slate-950/95 backdrop-blur-md z-[200] flex flex-col justify-between select-none" id="sketchnote-lightbox-container">
          
          {/* Header Panel */}
          <div className="p-4 px-6 border-b border-white/10 flex justify-between items-center text-white bg-slate-900/60 sticky top-0">
            <div>
              <span className="text-[8px] bg-indigo-500/25 border border-indigo-400/30 text-indigo-250 py-0.5 px-2 rounded-sm font-mono uppercase tracking-widest font-extrabold">
                Drawing ID: {activeViewerSketchnote.id}
              </span>
              <h3 className="text-sm font-extrabold font-mono text-white leading-relaxed pt-1 select-text">
                {activeViewerSketchnote.title}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsFullscreenImage(!isFullscreenImage)}
                className="p-1 px-2.5 bg-white/10 border border-white/15 rounded text-xs hover:bg-white/20 text-white flex items-center gap-1 transition"
                title="Toggle Full Arena Area"
              >
                {isFullscreenImage ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                <span className="hidden sm:inline font-mono text-[10px]">Toggle Size</span>
              </button>
              <button
                onClick={handleCloseSketchnoteViewer}
                className="p-2 bg-red-105 border border-red-300 rounded-lg hover:bg-red-500 text-white transition bg-red-650"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Drawing Visual Arena */}
          <div className="flex-1 flex flex-col md:flex-row relative">
            
            {/* Visual Canvas image display (8/12 widths unless fullscreen size toggled) */}
            <div 
              className={`flex-1 relative bg-slate-950 flex items-center justify-center p-4 cursor-grab active:cursor-grabbing overflow-hidden ${
                isPanning ? "cursor-grabbing" : ""
              }`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {activeViewerSketchnote.imageUrl ? (
                <img
                  referrerPolicy="no-referrer"
                  src={activeViewerSketchnote.imageUrl}
                  alt={activeViewerSketchnote.title}
                  draggable={false}
                  className="max-h-[80vh] object-contain transition-transform"
                  style={{
                    transform: `translate(${position.x}px, ${position.y}px) scale(${zoomLevel})`,
                  }}
                />
              ) : (
                <div className="text-center font-mono text-slate-400 space-y-4 max-w-sm select-text p-6">
                  <ImageIcon className="w-12 h-12 text-slate-600 animate-pulse mx-auto" />
                  <p className="font-bold text-slate-300">Offline Demonstration Vector Mode</p>
                  <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                    This sketch drawing is seeded locally as a template link wrapper. Access the primary Study PDF Booklet resources or attachments packs below:
                  </p>
                </div>
              )}

              {/* Float panning controllers inside the canvas */}
              <div className="absolute bottom-4 left-4 bg-slate-900/85 border border-white/10 p-2 rounded-xl flex items-center gap-2 text-white">
                <button onClick={handleZoomIn} className="p-1.5 rounded hover:bg-white/10 text-white" title="Pinch In"><ZoomIn className="w-4 h-4" /></button>
                <button onClick={handleZoomOut} className="p-1.5 rounded hover:bg-white/10 text-white" title="Pinch Out"><ZoomOut className="w-4 h-4" /></button>
                <button onClick={handleResetZoom} className="p-1.5 rounded hover:bg-white/10 text-white" title="Reset Zoom to Fit"><RotateCcw className="w-4 h-4" /></button>
                <span className="text-[10px] font-mono text-slate-400 px-1 font-bold shrink-0">{Math.round(zoomLevel * 100)}% Zoom</span>
              </div>
            </div>

            {/* Right parameter descriptors panel (Hidden if Fullscreen style expanded) */}
            {!isFullscreenImage && (
              <div className="w-full md:w-[360px] bg-slate-900 border-t md:border-t-0 md:border-l border-white/10 p-6 text-white space-y-5 overflow-y-auto max-h-[40vh] md:max-h-none select-text">
                {isEditingSketchnote ? (
                  <div className="space-y-4 font-mono text-[11px]">
                    <div className="space-y-1">
                      <span className="text-[10px] text-indigo-400 font-mono font-bold uppercase block">📝 Edit Sketchnote Asset</span>
                      <p className="text-[9.5px] text-slate-400 font-sans font-light">Modify information mapped to this syllabus drawing record.</p>
                    </div>

                    <div className="space-y-3 pt-2">
                      {/* Title */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Drawing Title</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        />
                      </div>

                      {/* Topic Mapped */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Mapped Topic Subject</label>
                        <select
                          value={editTopicId}
                          onChange={(e) => setEditTopicId(e.target.value)}
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        >
                          {topics.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Description */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Resource Description</label>
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          rows={3}
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs resize-none outline-none"
                        />
                      </div>

                      {/* Image URL */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Drawing Image URL</label>
                        <input
                          type="text"
                          value={editImageUrl}
                          onChange={(e) => setEditImageUrl(e.target.value)}
                          placeholder="https://example.com/drawing.jpg"
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        />
                      </div>

                      {/* PDF Booklet URL */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Primary Study Booklet PDF URL</label>
                        <input
                          type="text"
                          value={editPdfUrl}
                          onChange={(e) => setEditPdfUrl(e.target.value)}
                          placeholder="https://example.com/guide.pdf"
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        />
                      </div>

                      {/* Additional resource files */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Supplemental Attachment URLs (comma list)</label>
                        <input
                          type="text"
                          value={editAdditionalFiles}
                          onChange={(e) => setEditAdditionalFiles(e.target.value)}
                          placeholder="url1, url2"
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        />
                      </div>

                      {/* Tags */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Tags (Comma-separated)</label>
                        <input
                          type="text"
                          value={editTags}
                          onChange={(e) => setEditTags(e.target.value)}
                          placeholder="docker, container, devops"
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        />
                      </div>

                      {/* Keywords */}
                      <div className="space-y-1">
                        <label className="text-slate-400 text-[10px] block">Keywords (Comma-separated)</label>
                        <input
                          type="text"
                          value={editKeywords}
                          onChange={(e) => setEditKeywords(e.target.value)}
                          placeholder="orchestration, swarm"
                          className="w-full bg-slate-800 border border-white/15 focus:border-indigo-500 rounded-lg p-2 text-white text-xs outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-3">
                      <button
                        onClick={handleSaveSketchnoteEdits}
                        className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-750 font-bold rounded-lg transition"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={() => setIsEditingSketchnote(false)}
                        className="px-3 py-2.5 bg-white/10 hover:bg-white/15 text-slate-300 rounded-lg transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <span className="text-[9px] text-indigo-400 tracking-wider font-mono font-bold uppercase block">Resource focus description</span>
                      <p className="text-[11px] leading-relaxed text-slate-300 font-sans font-light">
                        {activeViewerSketchnote.description}
                      </p>
                    </div>

                    {/* Primary study guide PDF button */}
                    {activeViewerSketchnote.pdfUrl && (
                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <span className="text-[9px] text-red-400 tracking-wider font-mono font-bold uppercase block flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-red-500" />
                          <span>Study Materials</span>
                        </span>

                        <button
                          onClick={() => handleDownloadSketchnoteAssets(activeViewerSketchnote)}
                          className="w-full py-2.5 px-4 bg-red-600 hover:bg-red-750 text-white text-xs font-mono font-bold rounded-lg transition flex items-center justify-center gap-2 border border-red-500/20 active:scale-95"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Primary training PDF Booklet</span>
                        </button>
                      </div>
                    )}

                    {/* Multiple files attachments indices */}
                    {activeViewerSketchnote.additionalFiles && activeViewerSketchnote.additionalFiles.length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-white/5 text-xs font-mono">
                        <span className="text-[8.5px] text-sky-450 tracking-wider uppercase font-bold block">Supplemental resources ({activeViewerSketchnote.additionalFiles.length})</span>
                        <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                          {activeViewerSketchnote.additionalFiles.map((file, idx) => (
                            <a
                              key={idx}
                              href={file}
                              target="_blank"
                              referrerPolicy="no-referrer"
                              onClick={() => {
                                // register download trigger
                                fetch("/api/sketchnote/download", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ id: activeViewerSketchnote.id, username: userName })
                                });
                              }}
                              className="flex items-center gap-2 p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-slate-320 max-w-full text-xs font-light text-slate-300 truncate"
                            >
                              <Download className="w-3.5 h-3.5 text-sky-505 shrink-0" />
                              <span className="truncate flex-1 font-light italic">Doc No.{idx+1}: {file.split("/").pop()}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tags and indexes lists */}
                    <div className="space-y-2 pt-2 border-t border-white/5 text-xs font-mono">
                      <span className="text-[8.5px] text-indigo-400 font-bold uppercase block pb-1">Indexed Metadata Keywords</span>
                      <div className="flex flex-wrap gap-1">
                        {activeViewerSketchnote.tags.map((t, idx) => (
                          <span key={idx} className="bg-white/10 text-indigo-250 border border-white/5 py-0.5 px-2 rounded text-[9.5px]">
                            #{t}
                          </span>
                        ))}
                        {activeViewerSketchnote.keywords.map((kw, idx) => (
                          <span key={idx} className="bg-white/5 text-slate-310 border border-white/5 py-0.5 px-2 rounded text-[9px] text-slate-300">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Admin Moderator Deletion */}
                    {role === "admin" && (
                      <div className="p-4 bg-slate-900 border border-indigo-500/30 rounded-xl space-y-3.5 pt-3 text-xs font-mono">
                        <div>
                          <span className="text-[8px] bg-indigo-505 bg-indigo-500/20 border border-indigo-455 border-indigo-400/40 text-indigo-200 py-0.5 px-2 rounded font-bold uppercase tracking-wider">
                            MODERATOR CONTROLS
                          </span>
                          <h4 className="text-[11px] font-extrabold text-white mt-1.5 font-mono">Manage Drawing Asset</h4>
                        </div>
                        <p className="text-[9.5px] text-slate-400 leading-relaxed font-sans font-light">
                          Configure file links, update primary/supplemental catalog resource booklet tracks, or remove this dataset instantly.
                        </p>
                        <div className="space-y-2">
                          <button
                            onClick={() => handleStartEditingSketchnote(activeViewerSketchnote)}
                            className="w-full py-2 bg-indigo-650 hover:bg-indigo-600 active:scale-95 text-white font-bold rounded-lg border border-indigo-500/30 text-xs flex items-center justify-center gap-1.5 transition duration-150 cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit Asset Information</span>
                          </button>

                          <button
                            onClick={async () => {
                              if (confirm(`ARE YOU ABSOLUTELY SURE?\n\nYou are about to permanently delete the sketchnote:\n"${activeViewerSketchnote.title}"\n\nThis action cannot be undone and will update all user screens.`)) {
                                try {
                                  await handleDeleteSketchnote(activeViewerSketchnote.id);
                                } catch (err: any) {
                                  alert(err.message || "Could not delete sketchnote.");
                                }
                              }
                            }}
                            className="w-full py-2 bg-red-950/20 hover:bg-red-650/40 hover:text-white active:scale-95 text-red-400 border border-red-500/30 text-xs flex items-center justify-center gap-1.5 rounded-lg transition duration-150 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Permanently Delete Sketchnote</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}

              </div>
            )}

          </div>

          {/* Footer stats metadata */}
          <div className="p-4 px-6 border-t border-white/10 text-[10px] text-slate-400 font-mono flex flex-wrap justify-between items-center text-center gap-2 bg-slate-900/60 flex-wrap relative z-50">
            <span>Published Date: <strong>{activeViewerSketchnote.date}</strong></span>
            <span className="flex items-center gap-4">
              <span>Eye traffic logs: <strong>{activeViewerSketchnote.views || 0} hits</strong></span>
              <span className="hidden sm:inline w-1 h-3 bg-white/20"></span>
              <span>Downloads count: <strong>{activeViewerSketchnote.downloads || 0} fetches</strong></span>
            </span>
          </div>

        </div>
      )}

      {/* Repository Static footer */}
      <footer className="bg-slate-900 border-t border-indigo-950/20 py-8 px-4 text-center select-none" id="repository-page-footer">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-4 text-white">
            <UnnatiLogo size="sm" showText={true} className="brightness-0 invert scale-90 mx-auto justify-center" />
          </div>

          <p className="text-[10px] text-slate-500 leading-relaxed font-mono max-w-md mx-auto pt-2">
            Design principles by Ashutosh Bhakare. Automated real-time streaming services enabled. Fully responsive for tablet, desktop and phone frames.
          </p>

          <div className="pt-2 text-[9px] text-slate-550 border-t border-white/5 max-w-sm mx-auto font-mono text-slate-600">
            © 2026 Unnati Development & Training Centre Pvt Ltd. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  );
}
