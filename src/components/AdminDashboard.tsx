import React from "react";
import { 
  BarChart2, FileText, Database, Layers, Eye, Download, Users, 
  Search, Activity, Calendar, ArrowUpRight, TrendingUp, RefreshCw, Award
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote, SearchMetric, UserActivity } from "../types";

interface AdminDashboardProps {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  searchMetrics?: SearchMetric[];
  userActivities?: UserActivity[];
  onSelectSketchnote: (sn: Sketchnote) => void;
  onRefresh: () => void;
  loading: boolean;
}

export default function AdminDashboard({
  technologies,
  courses,
  topics,
  sketchnotes,
  searchMetrics = [],
  userActivities = [],
  onSelectSketchnote,
  onRefresh,
  loading
}: AdminDashboardProps) {

  // Dynamically calculate unique users logging activity
  const activeUsersCount = React.useMemo(() => {
    const names = new Set<string>();
    userActivities.forEach(act => {
      if (act.username) names.add(act.username.trim().toUpperCase());
    });
    return Math.max(names.size, 1); // minimum of 1 (the current admin)
  }, [userActivities]);

  // Sort sketchnotes by Views
  const mostViewed = React.useMemo(() => {
    return [...sketchnotes]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 4);
  }, [sketchnotes]);

  // Sort sketchnotes by Downloads
  const mostDownloaded = React.useMemo(() => {
    return [...sketchnotes]
      .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
      .slice(0, 4);
  }, [sketchnotes]);

  // Clean dates or show local ISO strings
  const formatTimeAgo = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "numeric", second: "numeric" });
    } catch {
      return "Just now";
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 select-none" id="admin-dashboard-container">
      
      {/* Upper action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-sm font-mono uppercase tracking-wider text-slate-700 font-extrabold flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-indigo-600" />
            <span>Analytical Telemetry System</span>
          </h3>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">Real-time engagement figures, search indexes & audit logs</p>
        </div>
        <button
          onClick={onRefresh}
          className="bg-white hover:bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-lg text-slate-650 text-xs font-bold font-mono transition flex items-center gap-1.5 shadow-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Live Metrics</span>
        </button>
      </div>

      {/* Grid of Key Performance Counters */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Technologies */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-start gap-3">
          <div className="p-2 bg-indigo-50 text-indigo-700 border border-indigo-150 rounded-lg">
            <Database className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">Technologies</span>
            <span className="text-xl font-bold text-slate-900 font-mono block mt-0.5">{technologies.length}</span>
            <span className="text-[9px] text-slate-400 font-sans block mt-1">Direct Categories</span>
          </div>
        </div>

        {/* Card 2: Courses */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-start gap-3">
          <div className="p-2 bg-amber-50 text-amber-700 border border-amber-150 rounded-lg">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">Courses</span>
            <span className="text-xl font-bold text-slate-900 font-mono block mt-0.5">{courses.length}</span>
            <span className="text-[9px] text-slate-400 font-sans block mt-1">Logical Tracks</span>
          </div>
        </div>

        {/* Card 3: Topics */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-start gap-3">
          <div className="p-2 bg-sky-50 text-sky-750 border border-sky-150 rounded-lg">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">Topics</span>
            <span className="text-xl font-bold text-slate-900 font-mono block mt-0.5">{topics.length}</span>
            <span className="text-[9px] text-slate-400 font-sans block mt-1">Syllabus Subject Notes</span>
          </div>
        </div>

        {/* Card 4: Sketchnotes */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-start gap-3">
          <div className="p-2 bg-emerald-50 text-emerald-700 border border-emerald-150 rounded-lg">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">Sketchnotes</span>
            <span className="text-xl font-bold text-slate-900 font-mono block mt-0.5">{sketchnotes.length}</span>
            <span className="text-[9px] text-slate-400 font-sans block mt-1">Drawing Vectors</span>
          </div>
        </div>

        {/* Card 5: Users */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm col-span-2 lg:col-span-1 flex items-start gap-3">
          <div className="p-2 bg-pink-50 text-pink-750 border border-pink-150 rounded-lg">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-mono font-extrabold">Active Guests</span>
            <span className="text-xl font-bold text-slate-900 font-mono block mt-0.5">{activeUsersCount}</span>
            <span className="text-[9px] text-slate-400 font-sans block mt-1">Unique Audited Sessions</span>
          </div>
        </div>
      </div>

      {/* Row 2: Most Popular Content Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Block A: Most Viewed Sketchnotes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-500" />
              <h4 className="text-xs font-mono uppercase tracking-wider font-extrabold text-slate-700">Most Viewed Blueprints</h4>
            </div>
            <TrendingUp className="w-4 h-4 text-indigo-500 animate-pulse" />
          </div>

          <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
            {mostViewed.length === 0 ? (
              <p className="text-center py-6 text-slate-400 font-mono text-[10px]">No views reported yet.</p>
            ) : (
              mostViewed.map((sn, idx) => (
                <div
                  key={sn.id}
                  onClick={() => onSelectSketchnote(sn)}
                  className="group flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:border-indigo-150 hover:bg-slate-50 transition cursor-pointer"
                  title="Click to zoom illustration"
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">Rank #{idx+1} • {sn.id}</span>
                    <h5 className="text-xs font-extrabold text-slate-800 truncate group-hover:text-indigo-600 transition">{sn.title}</h5>
                  </div>
                  <div className="flex items-center gap-1.5 text-indigo-600 font-mono font-bold text-xs shrink-0 select-none py-1 px-2 rounded-lg bg-indigo-50 border border-indigo-100">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{sn.views || 0}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Block B: Most Downloaded Sketchnotes */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-500" />
              <h4 className="text-xs font-mono uppercase tracking-wider font-extrabold text-slate-700">Most Downloaded Resource Packs</h4>
            </div>
            <TrendingUp className="w-4 h-4 text-emerald-500 animate-pulse" />
          </div>

          <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
            {mostDownloaded.length === 0 ? (
              <p className="text-center py-6 text-slate-400 font-mono text-[10px]">No download triggers logged yet.</p>
            ) : (
              mostDownloaded.map((sn, idx) => (
                <div
                  key={sn.id}
                  onClick={() => onSelectSketchnote(sn)}
                  className="group flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:border-emerald-150 hover:bg-slate-50 transition cursor-pointer"
                  title="Click to zoom illustration"
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-[9px] text-slate-400 font-mono block uppercase">Rank #{idx+1} • {sn.id}</span>
                    <h5 className="text-xs font-extrabold text-slate-800 truncate group-hover:text-emerald-700 transition">{sn.title}</h5>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-700 font-mono font-bold text-xs shrink-0 select-none py-1 px-2 rounded-lg bg-emerald-50 border border-emerald-100">
                    <Download className="w-3.5 h-3.5" />
                    <span>{sn.downloads || 0}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Live Search Keywords Analytics & Live User Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Grid: Popular Search query trackers (40% width) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-100 flex items-center gap-2">
            <Search className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-mono uppercase tracking-wider font-extrabold text-slate-700">Top Search Keywords</h4>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {searchMetrics.length === 0 ? (
              <p className="text-center py-12 text-slate-400 font-mono text-[10px]">No search metrics recorded on this machine yet.</p>
            ) : (
              searchMetrics.map((met, idx) => {
                const colors = ["bg-indigo-50 border-indigo-150 text-indigo-700", "bg-sky-50 border-sky-150 text-sky-700", "bg-amber-50 border-amber-150 text-amber-700"];
                const colToUse = colors[idx % colors.length];

                return (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 font-mono text-[11px]">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase shrink-0 ${colToUse}`}>
                        Query
                      </span>
                      <span className="text-slate-800 font-medium truncate italic">"{met.query}"</span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-bold shrink-0 bg-white border border-slate-250 py-0.5 px-2 rounded">
                      Checked: {met.count} times
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Grid: Live Auditing Trace Log (70% width) */}
        <div className="lg:col-span-12 xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-108 flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-pink-500 animate-pulse" />
              <h4 className="text-xs font-mono uppercase tracking-wider font-extrabold text-slate-700">Live system Activity Audit Log</h4>
            </div>
            <div className="text-[9px] bg-slate-100 text-slate-500 font-mono py-0.5 px-2 rounded border border-slate-200 uppercase">
              System Audited Logs
            </div>
          </div>

          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 font-mono text-[10.5px]">
            {userActivities.length === 0 ? (
              <p className="text-center py-12 text-slate-400">No operations logged.</p>
            ) : (
              userActivities.map((act) => {
                // Determine action badge styling
                const badgeStyle = 
                  act.action === "DOWNLOAD" ? "bg-emerald-100 text-emerald-800 border-emerald-200" :
                  act.action === "UPLOAD" ? "bg-blue-105 text-blue-700 border-blue-200" :
                  act.action === "CREATE_TECH" || act.action === "CREATE_COURSE" || act.action === "CREATE_TOPIC" ? "bg-indigo-50 text-indigo-700 border-indigo-200" :
                  act.action === "DELETE_TECH" || act.action === "DELETE_COURSE" || act.action === "DELETE_TOPIC" ? "bg-red-50 text-red-700 border-red-200" :
                  "bg-slate-100 text-slate-700 border-slate-200";

                return (
                  <div key={act.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                    <div className="space-y-1 w-full">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-200 pb-1.5 mb-1 bg-white/40 px-1 py-0.5 rounded">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-extrabold text-slate-800">
                            👤 {act.username || "Guest"}
                          </span>
                          <span className={`text-[8.5px] font-bold px-1.5 rounded border uppercase ${badgeStyle}`}>
                            {act.action}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-450 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {formatTimeAgo(act.timestamp)}
                        </span>
                      </div>
                      <p className="text-slate-650 font-light leading-relaxed leading-snug pl-1">
                        {act.details}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
