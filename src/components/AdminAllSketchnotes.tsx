import React, { useState, useMemo } from "react";
import { 
  Search, Eye, Download, Trash2, Calendar, Tag, Filter, SlidersHorizontal,
  Grid, List, FileText, Image as ImageIcon, ExternalLink, X, ArrowUpDown
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote } from "../types";

interface AdminAllSketchnotesProps {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  onSelectSketchnote: (sn: Sketchnote) => void;
  onDeleteSketchnote: (id: string) => Promise<any>;
}

type SortOption = "newest" | "oldest" | "views_desc" | "views_asc" | "downloads_desc" | "title_asc";

export default function AdminAllSketchnotes({
  technologies,
  courses,
  topics,
  sketchnotes,
  onSelectSketchnote,
  onDeleteSketchnote
}: AdminAllSketchnotesProps) {
  // Filters & Sorting state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState<string>("all");
  const [selectedCourse, setSelectedCourse] = useState<string>("all");
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("views_desc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [actionStatus, setActionStatus] = useState<{ type: "idle" | "loading" | "success" | "error"; msg: string }>({
    type: "idle",
    msg: ""
  });

  // Helper map lookups to resolve hierarchy quickly
  const techMap = useMemo(() => new Map(technologies.map(t => [t.id, t.name])), [technologies]);
  const courseMap = useMemo(() => new Map(courses.map(c => [c.id, c])), [courses]);
  const topicMap = useMemo(() => new Map(topics.map(tp => [tp.id, tp])), [topics]);

  // Resolve hierarchy names for any sketchnote
  const getHierarchyLabel = (topicId: string) => {
    const tp = topicMap.get(topicId);
    if (!tp) return { tech: "Unknown", course: "Unknown", topic: "Unknown" };
    const crs = courseMap.get(tp.courseId);
    if (!crs) return { tech: "Unknown", course: "Unknown", topic: tp.name };
    const techName = techMap.get(crs.technologyId) || "Unknown";
    return {
      tech: techName,
      course: crs.name,
      topic: tp.name
    };
  };

  // Filtered list of courses based on selected tech
  const filteredCoursesOption = useMemo(() => {
    if (selectedTech === "all") return courses;
    return courses.filter(c => c.technologyId === selectedTech);
  }, [courses, selectedTech]);

  // Filtered list of topics based on selected course
  const filteredTopicsOption = useMemo(() => {
    if (selectedCourse === "all") {
      if (selectedTech === "all") return topics;
      // All topics for courses in this technology
      const targetCourseIds = new Set(courses.filter(c => c.technologyId === selectedTech).map(c => c.id));
      return topics.filter(t => targetCourseIds.has(t.courseId));
    }
    return topics.filter(t => t.courseId === selectedCourse);
  }, [topics, courses, selectedTech, selectedCourse]);

  // Main filter and Sort logic
  const processedSketchnotes = useMemo(() => {
    let result = [...sketchnotes];

    // 1. Text Search Filter
    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase();
      result = result.filter(sn => 
        sn.title.toLowerCase().includes(q) ||
        sn.description.toLowerCase().includes(q) ||
        sn.tags.some(t => t.toLowerCase().includes(q)) ||
        sn.keywords?.some(k => k.toLowerCase().includes(q))
      );
    }

    // 2. Hierarchical Filter
    if (selectedTech !== "all") {
      result = result.filter(sn => {
        const h = getHierarchyLabel(sn.topicId);
        const tp = topicMap.get(sn.topicId);
        if (!tp) return false;
        const crs = courseMap.get(tp.courseId);
        return crs?.technologyId === selectedTech;
      });
    }

    if (selectedCourse !== "all") {
      result = result.filter(sn => {
        const tp = topicMap.get(sn.topicId);
        return tp?.courseId === selectedCourse;
      });
    }

    if (selectedTopic !== "all") {
      result = result.filter(sn => sn.topicId === selectedTopic);
    }

    // 3. Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.date || "").getTime() - new Date(a.date || "").getTime();
        case "oldest":
          return new Date(a.date || "").getTime() - new Date(b.date || "").getTime();
        case "views_desc":
          return (b.views || 0) - (a.views || 0);
        case "views_asc":
          return (a.views || 0) - (b.views || 0);
        case "downloads_desc":
          return (b.downloads || 0) - (a.downloads || 0);
        case "title_asc":
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

    return result;
  }, [sketchnotes, searchQuery, selectedTech, selectedCourse, selectedTopic, sortBy, topicMap, courseMap]);

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedTech("all");
    setSelectedCourse("all");
    setSelectedTopic("all");
    setSortBy("views_desc");
  };

  // Perform Delete
  const handleDeleteClick = async (id: string, title: string) => {
    const confirmation = confirm(
      `⚠️ PERMANENT DELETION WARNING\n\nAre you absolutely sure you want to permanently delete "${title}"?\n\nThis action cannot be undone and will update all active dashboards instantly.`
    );
    if (!confirmation) return;

    try {
      setActionStatus({ type: "loading", msg: `Removing "${title}"...` });
      await onDeleteSketchnote(id);
      setActionStatus({ type: "success", msg: `Successfully removed "${title}"` });
      setTimeout(() => {
        setActionStatus({ type: "idle", msg: "" });
      }, 3000);
    } catch (err: any) {
      setActionStatus({ type: "error", msg: err.message || "Failed to delete sketchnote" });
      setTimeout(() => {
        setActionStatus({ type: "idle", msg: "" });
      }, 4000);
    }
  };

  return (
    <div className="space-y-6" id="admin-all-sketchnotes-panel">
      
      {/* Upper action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-mono uppercase tracking-wider text-slate-700 font-extrabold flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Master Drawing Catalog</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">
            Displaying {processedSketchnotes.length} of {sketchnotes.length} total sketchnote records safely indexed
          </p>
        </div>
        
        {/* Toggle Grid/List layout */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-md transition ${viewMode === "grid" ? "bg-white text-slate-800 shadow-xs" : "text-slate-400 hover:text-slate-600"}`}
            title="Grid View"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-md transition ${viewMode === "list" ? "bg-white text-slate-800 shadow-xs" : "text-slate-400 hover:text-slate-600"}`}
            title="List View"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Operation Feedback Toast */}
      {actionStatus.type !== "idle" && (
        <div 
          className={`p-3.5 rounded-xl border font-mono text-xs flex justify-between items-center animate-in slide-in-from-top-4 duration-200 ${
            actionStatus.type === "loading" ? "bg-blue-50 border-blue-200 text-blue-700" :
            actionStatus.type === "success" ? "bg-emerald-50 border-emerald-200 text-emerald-800" :
            "bg-red-50 border-red-200 text-red-800"
          }`}
          id="admin-sketchnotes-toast"
        >
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-current animate-pulse shrink-0" />
            <span>{actionStatus.msg}</span>
          </div>
          <button onClick={() => setActionStatus({ type: "idle", msg: "" })} className="hover:opacity-80">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filter and search control bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          
          {/* Main search text input */}
          <div className="md:col-span-4 relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, tech, tag, description keywords..."
              className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-indigo-400 focus:bg-white pl-9 pr-8 py-2 rounded-xl text-xs transition placeholder:text-slate-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")} 
                className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Technology dropdown selection */}
          <div className="md:col-span-2 relative">
            <select
              value={selectedTech}
              onChange={(e) => {
                setSelectedTech(e.target.value);
                setSelectedCourse("all"); // bubble-down reset
                setSelectedTopic("all");
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition"
            >
              <option value="all">📁 All Techs</option>
              {technologies.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Course dropdown selection */}
          <div className="md:col-span-2 relative">
            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setSelectedTopic("all"); // bubble-down reset
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition"
            >
              <option value="all">🎓 All Courses</option>
              {filteredCoursesOption.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Topic selection dropdown */}
          <div className="md:col-span-2 relative">
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 outline-none hover:bg-slate-100 transition"
            >
              <option value="all">📍 All Topics</option>
              {filteredTopicsOption.map(tp => (
                <option key={tp.id} value={tp.id}>{tp.name}</option>
              ))}
            </select>
          </div>

          {/* Sort By control selection */}
          <div className="md:col-span-2 relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-indigo-650 outline-none hover:bg-indigo-50 hover:border-indigo-200 transition font-mono"
            >
              <option value="views_desc">🔥 Popular Views</option>
              <option value="downloads_desc">💾 Top Downloads</option>
              <option value="newest">📅 Recently Added</option>
              <option value="oldest">⏳ Oldest Catalog</option>
              <option value="views_asc">❄️ Coldest Views</option>
              <option value="title_asc">🔤 Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Filters checklist reset summary */}
        {(searchQuery || selectedTech !== "all" || selectedCourse !== "all" || selectedTopic !== "all") && (
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 p-2.5 px-3.5 rounded-xl text-[10px] font-mono">
            <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
              <Filter className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>ACTIVE FILTERS:</span>
              {searchQuery && <span className="bg-white border text-slate-700 font-bold py-0.5 px-2 rounded">Query: "{searchQuery}"</span>}
              {selectedTech !== "all" && <span className="bg-white border text-slate-700 font-bold py-0.5 px-2 rounded">Tech: {techMap.get(selectedTech)}</span>}
              {selectedCourse !== "all" && <span className="bg-white border text-slate-700 font-bold py-0.5 px-2 rounded">Course: {courseMap.get(selectedCourse)?.name}</span>}
              {selectedTopic !== "all" && <span className="bg-white border text-slate-700 font-bold py-0.5 px-2 rounded">Topic: {topicMap.get(selectedTopic)?.name}</span>}
            </div>
            <button
              onClick={resetFilters}
              className="text-red-500 hover:text-red-750 font-bold transition flex items-center gap-1 bg-white hover:bg-red-50 border-red-200 border rounded px-2 py-0.5 cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Main Catalog Rendering */}
      {processedSketchnotes.length === 0 ? (
        <div className="bg-slate-50 border border-slate-150 rounded-2xl p-12 text-center" id="empty-sketchnotes-slate">
          <ImageIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h4 className="text-sm font-extrabold text-slate-800">No matching sketchnotes found</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
            Try adjusting your search criteria, clearing directory selectors, or registering new drawing uploads in the Smart Uploader.
          </p>
          <button 
            onClick={resetFilters}
            className="mt-4 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === "grid" ? (
        
        /* Grid Layout Mode */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" id="all-sketchnotes-grid">
          {processedSketchnotes.map((sn) => {
            const pathInfo = getHierarchyLabel(sn.topicId);
            return (
              <div 
                key={sn.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition duration-200 flex flex-col group"
              >
                {/* Visual Thumbnail Frame */}
                <div 
                  onClick={() => onSelectSketchnote(sn)}
                  className="bg-slate-900 h-44 border-b border-slate-100 relative cursor-pointer overflow-hidden flex items-center justify-center select-none"
                >
                  {sn.imageUrl ? (
                    <>
                      <img 
                        src={sn.imageUrl}
                        alt={sn.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute top-2 right-2 bg-black/55 backdrop-blur-xs text-white text-[8px] font-mono px-2 py-0.5 rounded uppercase tracking-wider font-bold">
                        JPG Vector
                      </div>
                    </>
                  ) : (
                    <div className="text-center p-4">
                      <ImageIcon className="w-8 h-8 text-slate-500 mx-auto mb-1.5" />
                      <span className="text-[10px] text-slate-400 font-mono">No preview url uploaded</span>
                    </div>
                  )}

                  {/* Hover Overlay Zoom Indicator */}
                  <div className="absolute inset-0 bg-indigo-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition duration-200">
                    <span className="bg-white text-slate-800 text-xs font-bold font-mono py-1.5 px-3 rounded-xl flex items-center gap-1 shadow-md">
                      <Eye className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Inspect Drawing</span>
                    </span>
                  </div>

                  {/* Hierarchy Tag Overlays */}
                  <div className="absolute bottom-2 left-2 right-2 flex flex-wrap gap-1 leading-none">
                    <span className="text-[7.5px] bg-slate-900/80 text-orange-200 font-mono font-bold px-1.5 py-0.5 rounded border border-orange-500/30 backdrop-blur-xs">
                      {pathInfo.tech}
                    </span>
                    <span className="text-[7.5px] bg-slate-900/80 text-sky-200 font-mono font-bold px-1.5 py-0.5 rounded border border-sky-500/30 backdrop-blur-xs max-w-[120px] truncate">
                      {pathInfo.course}
                    </span>
                  </div>
                </div>

                {/* Info Deck */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[9px] text-slate-400 font-mono uppercase">
                      <span>ID: {sn.id}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        {sn.date ? new Date(sn.date).toLocaleDateString() : "Historical"}
                      </span>
                    </div>
                    
                    <h4 
                      onClick={() => onSelectSketchnote(sn)}
                      className="text-xs font-bold text-slate-800 leading-snug group-hover:text-indigo-600 transition cursor-pointer"
                    >
                      {sn.title}
                    </h4>

                    <p className="text-[10.5px] text-slate-500 font-sans font-light line-clamp-2 leading-relaxed">
                      {sn.description || "No descriptions mapped on this drawing file."}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-dashed border-slate-100">
                    {/* Tags block */}
                    {sn.tags && sn.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {sn.tags.slice(0, 3).map((tg, idx) => (
                          <span key={idx} className="text-[8.5px] bg-slate-50 border border-slate-150 text-slate-600 font-mono rounded px-1.5 pb-0.5 flex items-center gap-0.5">
                            <Tag className="w-2 h-2 text-slate-400 shrink-0" />
                            <span>{tg}</span>
                          </span>
                        ))}
                        {sn.tags.length > 3 && (
                          <span className="text-[8px] text-slate-400 font-mono self-center font-bold px-1">+ {sn.tags.length - 3} more</span>
                        )}
                      </div>
                    )}

                    {/* Stats & Controls actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 font-mono text-[10px] bg-slate-50 border border-slate-200 rounded-lg p-1 px-2 select-none shrink-0">
                        <span className="flex items-center gap-1.5 text-slate-500 text-indigo-700 font-bold" title="Total Views">
                          <Eye className="w-3.5 h-3.5" />
                          <span>{sn.views || 0}</span>
                        </span>
                        <span className="w-px h-3 bg-slate-200" />
                        <span className="flex items-center gap-1.5 text-slate-500 text-emerald-700 font-bold" title="Total PDF/PNG Downloads">
                          <Download className="w-3.5 h-3.5" />
                          <span>{sn.downloads || 0}</span>
                        </span>
                      </div>

                      {/* Delete Trigger */}
                      <button
                        onClick={() => handleDeleteClick(sn.id, sn.title)}
                        className="p-2 text-red-500 hover:text-red-750 hover:bg-red-50 border border-transparent hover:border-red-150 rounded-xl transition duration-150 cursor-pointer shadow-xs"
                        title="Permanently remove drawing file"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        
        /* List Layout Mode */
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs divide-y divide-slate-100" id="all-sketchnotes-list">
          {processedSketchnotes.map((sn) => {
            const pathInfo = getHierarchyLabel(sn.topicId);
            return (
              <div 
                key={sn.id}
                className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-50/70 transition group"
              >
                {/* Left block (Thumbnail + Meta details) */}
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  
                  {/* Miniature Box preview */}
                  <div 
                    onClick={() => onSelectSketchnote(sn)}
                    className="w-14 h-14 bg-slate-900 rounded-xl overflow-hidden cursor-pointer select-none border border-slate-200 shrink-0 flex items-center justify-center relative"
                  >
                    {sn.imageUrl ? (
                      <img 
                        src={sn.imageUrl}
                        alt={sn.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-500" />
                    )}
                  </div>

                  <div className="min-w-0 space-y-0.5 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] font-mono text-slate-400">
                      <span>ID: {sn.id}</span>
                      <span>•</span>
                      <span className="text-orange-500 font-bold uppercase tracking-tight">{pathInfo.tech}</span>
                      <span>•</span>
                      <span className="text-sky-600 font-bold uppercase tracking-tight">{pathInfo.course}</span>
                      <span>•</span>
                      <span className="text-slate-550 italic font-sans font-light">{pathInfo.topic}</span>
                    </div>

                    <h4 
                      onClick={() => onSelectSketchnote(sn)}
                      className="text-xs font-bold text-slate-800 truncate group-hover:text-indigo-650 transition cursor-pointer"
                    >
                      {sn.title}
                    </h4>

                    <p className="text-[10.5px] text-slate-500 font-sans font-light truncate max-w-xl">
                      {sn.description || "No description indexed."}
                    </p>
                  </div>
                </div>

                {/* Right actions (Views statistics log + delete button trigger) */}
                <div className="flex items-center gap-5 self-end md:self-auto shrink-0 select-none font-mono text-[11px]">
                  
                  {/* Views & Downloads stats badges */}
                  <div className="flex items-center gap-3.5 bg-slate-100 border border-slate-200 p-1.5 px-3 rounded-xl">
                    <div className="flex items-center gap-1.5 text-indigo-700" title="Views">
                      <Eye className="w-3.5 h-3.5" />
                      <span className="font-extrabold">{sn.views || 0}</span>
                    </div>
                    <span className="w-px h-3 bg-slate-250 animate-pulse" />
                    <div className="flex items-center gap-1.5 text-emerald-700" title="Downloads">
                      <Download className="w-3.5 h-3.5" />
                      <span className="font-extrabold">{sn.downloads || 0}</span>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <button
                    onClick={() => handleDeleteClick(sn.id, sn.title)}
                    className="p-2 border border-slate-200 hover:border-red-200 text-red-500 hover:text-red-750 hover:bg-red-50 rounded-xl transition cursor-pointer"
                    title="Permanently Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
