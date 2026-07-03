import React, { useState } from "react";
import { 
  ChevronRight, ArrowLeft, Terminal, Award, Layers, Compass, Cpu, 
  Cloud, Server, Workflow, GitBranch, ShieldCheck, Github, Activity, 
  Network, Search, Eye, Download, FileText, ExternalLink, HelpCircle, 
  Image as ImageIcon, Award as AwardIcon, CheckCircle, ArrowRight, CornerDownRight, Layers2
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote } from "../types";

interface TechExplorerProps {
  currentTech: Technology | null;
  currentCourse: Course | null;
  currentTopic: Topic | null;
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  onSelectTech: (tech: Technology | null) => void;
  onSelectCourse: (course: Course | null) => void;
  onSelectTopic: (topic: Topic | null) => void;
  onOpenSketchnote: (sn: Sketchnote) => void;
  onDownloadSketchnote: (sn: Sketchnote) => void;
}

export default function TechExplorer({
  currentTech,
  currentCourse,
  currentTopic,
  technologies,
  courses,
  topics,
  sketchnotes,
  onSelectTech,
  onSelectCourse,
  onSelectTopic,
  onOpenSketchnote,
  onDownloadSketchnote
}: TechExplorerProps) {
  
  // Search within a specific Technology Page
  const [techSearchQuery, setTechSearchQuery] = useState("");

  const getTechIcon = (slug: string, className = "w-6 h-6 text-indigo-650") => {
    switch (slug) {
      case "linux": return <Terminal className={className} />;
      case "redhat": return <Award className={className} />;
      case "docker": return <Layers className={className} />;
      case "kubernetes": return <Compass className={className} />;
      case "openshift": return <Cpu className={className} />;
      case "aws": return <Cloud className={className} />;
      case "azure": return <Cloud className={className} />;
      case "terraform": return <Layers className={className} />;
      case "ansible": return <Terminal className={className} />;
      case "jenkins": return <Workflow className={className} />;
      case "devops": return <GitBranch className={className} />;
      case "devsecops": return <ShieldCheck className={className} />;
      case "git": return <GitBranch className={className} />;
      case "github": return <Github className={className} />;
      case "cicd": return <Workflow className={className} />;
      case "cloud": return <Server className={className} />;
      case "monitoring": return <Activity className={className} />;
      case "networking": return <Network className={className} />;
      default: return <Layers2 className={className} />;
    }
  };

  // Helper selectors
  const techCourses = currentTech 
    ? courses.filter(c => c.technologyId === currentTech.id) 
    : [];

  const courseTopics = currentCourse 
    ? topics.filter(t => t.courseId === currentCourse.id) 
    : [];

  // Find all sketchnotes belonging to the active filtered criteria
  const filteredSketchnotes = React.useMemo(() => {
    if (currentTopic) {
      return sketchnotes.filter(s => s.topicId === currentTopic.id);
    }
    if (currentCourse) {
      const topicIds = topics.filter(t => t.courseId === currentCourse.id).map(t => t.id);
      return sketchnotes.filter(s => topicIds.includes(s.topicId));
    }
    if (currentTech) {
      const courseIds = courses.filter(c => c.technologyId === currentTech.id).map(c => c.id);
      const topicIds = topics.filter(t => courseIds.includes(t.courseId)).map(t => t.id);
      let sketches = sketchnotes.filter(s => topicIds.includes(s.topicId));

      if (techSearchQuery.trim()) {
        const query = techSearchQuery.toLowerCase();
        sketches = sketches.filter(s => 
          s.title.toLowerCase().includes(query) || 
          s.description.toLowerCase().includes(query) || 
          s.tags.some(t => t.toLowerCase().includes(query)) ||
          s.keywords.some(k => k.toLowerCase().includes(query))
        );
      }
      return sketches;
    }
    return [];
  }, [currentTech, currentCourse, currentTopic, sketchnotes, topics, courses, techSearchQuery]);

  // Find recommended/related sketchnotes in similar category
  const relatedSketchnotes = React.useMemo(() => {
    if (!currentTopic) return [];
    // Same course, different topics
    const siblingTopics = topics.filter(t => t.courseId === currentTopic.courseId && t.id !== currentTopic.id).map(t => t.id);
    return sketchnotes.filter(s => siblingTopics.includes(s.topicId)).slice(0, 3);
  }, [currentTopic, topics, sketchnotes]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200 select-none" id="tech-explorer-deck">

      {/* Breadcrumbs Banner (Interactive, customizable) */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 px-4 flex items-center justify-between flex-wrap gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5 flex-wrap text-slate-550 font-bold">
          <button 
            onClick={() => { onSelectTech(null); onSelectCourse(null); onSelectTopic(null); }}
            className="hover:text-indigo-600 transition"
          >
            HOME
          </button>
          
          {currentTech && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-350" />
              <button 
                onClick={() => { onSelectCourse(null); onSelectTopic(null); }}
                className="hover:text-indigo-650 transition uppercase"
              >
                {currentTech.name}
              </button>
            </>
          )}

          {currentCourse && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-350" />
              <button 
                onClick={() => { onSelectTopic(null); }}
                className="hover:text-indigo-650 transition uppercase truncate max-w-[120px]"
                title={currentCourse.name}
              >
                {currentCourse.name}
              </button>
            </>
          )}

          {currentTopic && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-350" />
              <span className="text-indigo-600 font-extrabold uppercase truncate max-w-[150px] bg-indigo-50 px-1 rounded" title={currentTopic.name}>
                {currentTopic.name}
              </span>
            </>
          )}
        </div>

        {/* Back navigation action */}
        {(currentTech || currentCourse || currentTopic) && (
          <button
            onClick={() => {
              if (currentTopic) onSelectTopic(null);
              else if (currentCourse) onSelectCourse(null);
              else onSelectTech(null);
            }}
            className="text-[10.5px] font-bold text-slate-600 hover:text-indigo-600 transition flex items-center gap-1"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Go Back</span>
          </button>
        )}
      </div>

      {/* Render layout depending on drilldown states */}
      
      {/* CASE 1: Viewing Specific Technology Category */}
      {currentTech && !currentCourse && !currentTopic && (
        <div className="space-y-6">
          {/* Tech Jumbotron Header */}
          <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 rounded-2xl relative overflow-hidden border border-indigo-400/20 shadow-lg">
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-3 max-w-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/10 rounded-xl border border-white/25 flex items-center justify-center backdrop-blur-md shadow-sm">
                    {getTechIcon(currentTech.logoSlug, "w-7 h-7 text-white")}
                  </div>
                  <div>
                    <span className="text-[10px] bg-indigo-500/20 border border-indigo-500/35 text-indigo-200 font-mono py-0.5 px-2 rounded uppercase tracking-widest font-extrabold">
                      Technology Room
                    </span>
                    <h2 className="text-2xl font-extrabold tracking-tight pt-1">{currentTech.name} Repository</h2>
                  </div>
                </div>

                <p className="text-slate-300 text-xs leading-relaxed font-light font-sans max-w-lg">
                  {currentTech.description}
                </p>

                <div className="flex gap-4 pt-1 font-mono text-[10px] text-indigo-200">
                  <span className="py-1 px-2.5 bg-white/5 border border-white/10 rounded-md">
                    📚 Courses: <strong className="text-white">{techCourses.length}</strong>
                  </span>
                  <span className="py-1 px-2.5 bg-white/5 border border-white/10 rounded-md">
                    🎨 Sketchnotes: <strong className="text-white">{filteredSketchnotes.length}</strong>
                  </span>
                </div>
              </div>

              {/* Instant selective search within this Technology */}
              <div className="w-full md:w-[280px] bg-white/10 p-3 rounded-xl border border-white/15 backdrop-blur-sm self-stretch flex flex-col justify-between">
                <span className="block text-[8px] text-indigo-300 font-mono font-bold uppercase tracking-wider pl-1">Search inside {currentTech.name}</span>
                <div className="relative mt-2">
                  <input
                    type="text"
                    value={techSearchQuery}
                    onChange={(e) => setTechSearchQuery(e.target.value)}
                    placeholder="Search titles, tags, keynotes..."
                    className="w-full text-[10.5px] bg-white text-slate-800 rounded-lg p-2 pl-7 placeholder-slate-400 font-sans border-none focus:ring-1 focus:ring-indigo-400 outline-none"
                  />
                  <Search className="w-3.5 h-3.5 absolute left-2 top-2.5 text-slate-400" />
                </div>
              </div>
            </div>

            {/* Glowing orb decorations */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-3xl rounded-full"></div>
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-sky-400/10 blur-2xl rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Deck: Dynamic Course modules list (5/12 cols) */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <span className="block text-[8px] text-slate-400 font-mono uppercase tracking-widest font-extrabold pb-2 border-b border-slate-100">
                Course Tracks ({techCourses.length})
              </span>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {techCourses.length === 0 ? (
                  <p className="text-center py-10 font-mono italic text-slate-400 text-[11px]">No courses registered under {currentTech.name} yet.</p>
                ) : (
                  techCourses.map(course => {
                    const siblingTopics = topics.filter(t => t.courseId === course.id);
                    return (
                      <div
                        key={course.id}
                        onClick={() => onSelectCourse(course)}
                        className="group flex flex-col justify-between p-3.5 border border-slate-150 hover:border-indigo-400 hover:bg-slate-50/50 rounded-xl cursor-pointer transition"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-[8px] px-1 rounded-sm font-mono border uppercase font-bold shrink-0 ${
                              course.difficulty === "Beginner" ? "bg-green-50 text-green-600 border-green-150" :
                              course.difficulty === "Intermediate" ? "bg-amber-50 text-amber-600 border-amber-150" :
                              "bg-red-50 text-red-600 border-red-150"
                            }`}>
                              {course.difficulty}
                            </span>
                          </div>
                          <h4 className="text-xs font-extrabold text-slate-850 group-hover:text-indigo-650 transition leading-snug">{course.name}</h4>
                          <p className="text-[10px] text-slate-400 font-sans line-clamp-2 leading-relaxed font-light">{course.description}</p>
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-500 font-mono">
                          <span>Syllabus: <strong>{siblingTopics.length}</strong> Topics</span>
                          <span className="group-hover:translate-x-1 transition duration-150 text-indigo-600 font-bold flex items-center gap-0.5">
                            Open Details <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Deck: Filtered Sketchnotes (7/12 cols) */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <span className="block text-[8px] text-slate-400 font-mono uppercase tracking-widest font-extrabold pb-2 border-b border-slate-105">
                Current Drawings within category ({filteredSketchnotes.length})
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[385px] overflow-y-auto pr-1">
                {filteredSketchnotes.length === 0 ? (
                  <div className="col-span-2 text-center py-16 text-slate-400 font-mono font-light text-[11px] space-y-2">
                    <p>No sketchnotes match search parameters.</p>
                    {techSearchQuery && (
                      <button onClick={() => setTechSearchQuery("")} className="text-indigo-600 underline font-bold text-[10px]">
                        Clear Search Query
                      </button>
                    )}
                  </div>
                ) : (
                  filteredSketchnotes.map(sn => (
                    <div
                      key={sn.id}
                      onClick={() => onOpenSketchnote(sn)}
                      className="group/sketch flex flex-col justify-between p-3 border border-slate-150 hover:border-indigo-400 hover:shadow-sm rounded-xl cursor-copy bg-slate-50/25 hover:bg-white transition relative overflow-hidden"
                      title="Click to zoom vector diagram"
                    >
                      <div className="space-y-2">
                        {/* thumbnail placeholder if blank */}
                        <div className="h-24 rounded-lg bg-gradient-to-tr from-slate-100 to-indigo-100 border border-slate-200 flex items-center justify-center p-2 relative overflow-hidden shrink-0">
                          {sn.imageUrl ? (
                            <img src={sn.imageUrl} referrerPolicy="no-referrer" alt={sn.title} className="w-full h-full object-cover rounded-md" />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-450 opacity-40 animate-pulse" />
                          )}
                          <div className="absolute bottom-1 right-1 bg-white/90 backdrop-blur-xs text-[7px] font-mono font-bold py-0.5 px-1 rounded shadow text-indigo-700">
                            DRAWING {sn.id}
                          </div>
                        </div>

                        <div className="space-y-1">
                          <h5 className="text-[11.5px] font-extrabold text-slate-800 line-clamp-1 group-hover/sketch:text-indigo-605 transition tracking-tight leading-snug">{sn.title}</h5>
                          <p className="text-[9.5px] text-slate-400 font-sans line-clamp-2 leading-relaxed font-light">{sn.description}</p>
                        </div>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3 h-3 text-indigo-400" />
                          <strong>{sn.views || 0}</strong> views
                        </span>
                        <span className="text-indigo-600 font-bold uppercase tracking-widest text-[8px] flex items-center gap-0.5 group-hover/sketch:translate-x-0.5 transition">
                          Fullscreen <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* CASE 2: Viewing Specific Course Details & syllabus topics */}
      {currentTech && currentCourse && !currentTopic && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left info bento (4/12 cols) */}
          <div className="lg:col-span-4 bg-slate-900 border border-indigo-950 text-white rounded-2xl p-5 space-y-4 shadow-md flex flex-col justify-between">
            <div className="space-y-4">
              <span className="text-[8px] bg-indigo-500/20 border border-indigo-500/35 text-indigo-250 font-mono py-1 px-2.5 rounded uppercase tracking-widest font-extrabold">
                Active Course Track
              </span>

              <div className="space-y-1">
                <h3 className="text-sm font-extrabold tracking-tight leading-snug">{currentCourse.name}</h3>
                <p className="text-[9.5px] text-indigo-305 font-mono">Parent Category: {currentTech.name}</p>
              </div>

              <p className="text-[11px] text-slate-300 font-sans leading-relaxed font-light">{currentCourse.description}</p>

              <div className="space-y-2 border-t border-white/10 pt-4">
                <span className="block text-[8px] text-indigo-300 font-mono uppercase tracking-widest font-extrabold">Course parameters</span>
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="bg-white/5 border border-white/10 p-2 rounded-lg">
                    <span className="block text-slate-400 text-[8px] uppercase">Level</span>
                    <strong className="text-white mt-0.5 block">{currentCourse.difficulty}</strong>
                  </div>
                  <div className="bg-white/5 border border-white/10 p-2 rounded-lg">
                    <span className="block text-slate-400 text-[8px] uppercase">Syllabus</span>
                    <strong className="text-white mt-0.5 block">{courseTopics.length} Topics</strong>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onSelectTech(currentTech)}
              className="w-full text-center bg-white/10 hover:bg-white/20 border border-white/15 text-white py-2 rounded-xl transition text-[10.5px] font-mono flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Tech Category</span>
            </button>
          </div>

          {/* Right listing topics & drawings (8/12 cols) */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <span className="block text-[8px] text-slate-400 font-mono uppercase tracking-widest font-bold pb-2 border-b border-slate-100">
              Syllabus Leaf Topics inside {currentCourse.name}
            </span>

            <div className="space-y-3 max-h-[385px] overflow-y-auto pr-1">
              {courseTopics.length === 0 ? (
                <p className="text-center py-12 font-mono text-slate-400 text-xs">No topics defined inside this course track.</p>
              ) : (
                courseTopics.map(topic => {
                  const siblingSketches = sketchnotes.filter(s => s.topicId === topic.id);
                  return (
                    <div
                      key={topic.id}
                      onClick={() => onSelectTopic(topic)}
                      className="group flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 border border-slate-150 hover:border-indigo-400 hover:bg-slate-50/50 rounded-xl cursor-pointer transition"
                    >
                      <div className="space-y-1 flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-sky-505 text-indigo-550 shrink-0" />
                          <h4 className="font-extrabold text-xs text-slate-850 truncate group-hover:text-indigo-650 transition leading-snug">{topic.name}</h4>
                        </div>
                        <p className="text-[10.5px] text-slate-450 font-sans line-clamp-1 font-light leading-relaxed">{topic.description}</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 text-right">
                        <span className="text-[9.5px] font-mono text-slate-400 border border-slate-200 py-0.5 px-2 rounded-full font-bold bg-slate-50 shrink-0">
                          {siblingSketches.length} Sketches
                        </span>
                        <span className="text-[10px] font-mono text-indigo-600 font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition shrink-0">
                          Open Folder <ChevronRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* CASE 3: Active Leaf Topic drawings room view */}
      {currentTech && currentCourse && currentTopic && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Drawing and assets grid list (8/12 cols) */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[8px] bg-slate-100 border text-slate-500 font-mono py-0.5 px-2.5 rounded uppercase tracking-widest font-extrabold">
                  Leaf Topic Vault
                </span>
                <h3 className="text-sm font-extrabold text-slate-900 pt-1 tracking-tight leading-relaxed">{currentTopic.name} Drawings</h3>
                <p className="text-[10.5px] text-slate-400 font-sans font-light leading-snug">{currentTopic.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[380px] overflow-y-auto pr-1">
              {filteredSketchnotes.length === 0 ? (
                <div className="col-span-2 text-center py-16 text-slate-400 font-mono text-[10.5px]">
                  No sketchnotes have been published under this topic folder yet.
                </div>
              ) : (
                filteredSketchnotes.map(sn => (
                  <div
                    key={sn.id}
                    className="p-3.5 border border-slate-200 hover:border-indigo-400 rounded-xl bg-slate-50/25 hover:bg-white flex flex-col justify-between transition relative overflow-hidden"
                  >
                    <div className="space-y-3">
                      <div className="h-32 rounded-lg bg-gradient-to-tr from-indigo-50 to-indigo-100/50 border border-slate-200 flex items-center justify-center relative overflow-hidden select-none shrink-0">
                        {sn.imageUrl ? (
                          <img src={sn.imageUrl} referrerPolicy="no-referrer" alt={sn.title} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-7 h-7 text-indigo-400 opacity-40 animate-pulse" />
                        )}
                        <div className="absolute top-1 right-1 bg-white/95 text-[7px] font-mono font-bold p-1 rounded shadow text-indigo-650 uppercase">
                          No. {sn.id}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h4 className="text-[11.5px] font-mono font-bold text-slate-800 line-clamp-1 tracking-tight leading-snug">{sn.title}</h4>
                        <p className="text-[10px] text-slate-450 font-sans line-clamp-2 leading-relaxed font-light">{sn.description}</p>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {sn.tags.slice(0, 3).map((tag, idx) => (
                          <span key={idx} className="text-[8.5px] text-indigo-750 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 font-mono">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-105 flex justify-between items-center text-[10px] font-mono">
                      <span className="text-slate-400 shrink-0 font-bold flex items-center gap-1">
                        <Download className="w-3.5 h-3.5 text-slate-450" />
                        <span>Downloads: <strong>{sn.downloads || 0}</strong></span>
                      </span>

                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => onOpenSketchnote(sn)}
                          className="bg-indigo-600 hover:bg-indigo-750 text-white font-mono font-bold text-[9px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Fullscreen</span>
                        </button>
                        <button
                          onClick={() => onDownloadSketchnote(sn)}
                          className="bg-white hover:bg-slate-100 text-slate-650 border border-slate-250 font-mono font-bold text-[9px] px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                        >
                          <Download className="w-3 h-3" />
                          <span>Packs</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Supplemental downloads, recommended similar paths index (4/12 cols) */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5">
            {/* Sector A: Siblings Recommended Maps */}
            <div className="space-y-3">
              <span className="block text-[8px] text-slate-400 font-mono uppercase tracking-widest font-extrabold pb-1.5 border-b border-slate-100">
                ⭐ Recommended maps in course
              </span>

              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {relatedSketchnotes.length === 0 ? (
                  <p className="text-[9.5px] text-slate-450 font-mono italic p-1.5 bg-slate-50 rounded">No alternative drawings inside track.</p>
                ) : (
                  relatedSketchnotes.map(sn => (
                    <div
                      key={sn.id}
                      onClick={() => onOpenSketchnote(sn)}
                      className="group p-2 rounded-xl border border-slate-105 hover:bg-slate-50 transition cursor-help flex items-center justify-between"
                      title="Quick audit drawing"
                    >
                      <div className="min-w-0 pr-1.5 space-y-0.5">
                        <span className="text-[8px] text-slate-400 font-mono block">Topic: {topics.find(t=>t.id===sn.topicId)?.name}</span>
                        <h5 className="text-[10.5px] font-extrabold text-slate-800 truncate group-hover:text-indigo-600 transition leading-snug">{sn.title}</h5>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 group-hover:translate-x-0.5 transition duration-150" />
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Sector B: Learning Map Progression summary */}
            <div className="bg-indigo-900 text-white rounded-xl p-4 space-y-3 shadow-sm relative overflow-hidden select-none">
              <span className="text-[8px] bg-white/10 text-white/90 border border-white/20 font-mono py-0.5 px-2 rounded-full uppercase tracking-wider font-extrabold">
                Training Tracker
              </span>
              <div className="space-y-1">
                <h5 className="text-[11px] font-bold">Certification Pathfinder Progress</h5>
                <p className="text-[9px] text-indigo-200 leading-relaxed font-sans font-light">
                  Completing this syllabus module unlocks advanced competencies inside the <strong>{currentCourse.name}</strong> curriculum path safely.
                </p>
              </div>

              <div className="bg-white/10 h-1.5 rounded-full overflow-hidden border border-white/5">
                <div className="bg-indigo-305 bg-white h-full w-[45%]" title="45% complete"></div>
              </div>
              <div className="text-[8px] font-mono text-indigo-200 flex justify-between">
                <span>Modules logged: 2/5</span>
                <span>Active Track: 45%</span>
              </div>
            </div>

            {/* General help tip */}
            <div className="text-[10px] text-slate-450 leading-relaxed flex items-start gap-1.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <HelpCircle className="w-4 h-4 text-indigo-505 shrink-0" />
              <p className="font-sans">
                Have custom sketchnotes matching this training syllabus? Log in as Administrator to register and broadcast them.
              </p>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
