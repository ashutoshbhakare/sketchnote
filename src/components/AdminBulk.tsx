import React, { useState } from "react";
import { 
  CheckSquare, Square, Trash2, Tag, ArrowRight, CornerDownRight, 
  AlertCircle, Check, FileText, Layers, RefreshCw, FolderSearch
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote } from "../types";

interface AdminBulkProps {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  onTriggerBulkOperation: (fields: any) => Promise<any>;
  onDeleteSketchnote: (id: string) => Promise<any>;
}

export default function AdminBulk({
  technologies,
  courses,
  topics,
  sketchnotes,
  onTriggerBulkOperation,
  onDeleteSketchnote
}: AdminBulkProps) {
  // Multiselect Tracker
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Bulk Actions Form Parameters
  const [bulkAction, setBulkAction] = useState<"delete" | "move" | "assign" | "">("");
  
  // Destination pointers
  const [bulkTargetTopicId, setBulkTargetTopicId] = useState("");
  const [bulkTargetTags, setBulkTargetTags] = useState("");
  const [bulkTargetKeywords, setBulkTargetKeywords] = useState("");

  // UI Processing logs
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");

  // Toggle selection checklists
  const handleToggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleToggleSelectAll = () => {
    if (selectedIds.length === sketchnotes.length) {
      setSelectedIds([]); // Deselect all
    } else {
      setSelectedIds(sketchnotes.map(sn => sn.id)); // Select all
    }
  };

  // Run batch pipeline
  const handleExecuteBulk = async () => {
    setStatusMsg("");

    if (selectedIds.length === 0) {
      setStatusMsg("No sketchnotes checked. Please select at least one drawing first.");
      setStatus("error");
      return;
    }

    if (!bulkAction) {
      setStatusMsg("Please select a target batch action ('Delete', 'Move', or 'Assign metadata').");
      setStatus("error");
      return;
    }

    if (bulkAction === "delete") {
      if (!confirm(`Are you absolutely certain you want to BULK DELETE all ${selectedIds.length} chosen sketchnote blueprints permanently across the entire repository?`)) {
        return;
      }
    }

    if (bulkAction === "move" && !bulkTargetTopicId) {
      setStatusMsg("Please pick a destination Topic folder to relocate materials.");
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
      const tagsList = bulkTargetTags.split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
      const keywordsList = bulkTargetKeywords.split(",").map(k => k.trim().toLowerCase()).filter(Boolean);

      const resp = await onTriggerBulkOperation({
        action: bulkAction,
        ids: selectedIds,
        targetTopicId: bulkAction === "move" ? bulkTargetTopicId : undefined,
        targetTags: bulkAction === "assign" ? tagsList : undefined,
        targetKeywords: bulkAction === "assign" ? keywordsList : undefined
      });

      setStatus("success");
      setStatusMsg(resp?.message || "Batch operation processed successfully. Connected browsers synced!");
      setSelectedIds([]);
      setTimeout(() => {
        setBulkAction("");
        setStatus("idle");
        setStatusMsg("");
      }, 2500);
    } catch (err: any) {
      setStatus("error");
      setStatusMsg(err.message || "A terminal database timeout occurred during bulk transaction.");
    }
  };

  const resolvePathName = (topicId: string) => {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return "Unorganized";
    const course = courses.find(c => c.id === topic.courseId);
    if (!course) return `${topic.name}`;
    const tech = technologies.find(t => t.id === course.technologyId);
    return `${tech?.name} ➔ ${course.name} ➔ ${topic.name}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs select-none" id="admin-bulk-ops-deck">
      <div className="pb-3 border-b border-slate-100 mb-5">
        <h4 className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-indigo-650" />
          <span>Batch Bulk operations toolkit</span>
        </h4>
        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Filter, multi-select, relocate and tag large sets of drawing assets simultaneously</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Column: Sketch Catalog checklist (7/12 cols) */}
        <div className="xl:col-span-7 space-y-4">
          <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100 mb-2">
            <button
              onClick={handleToggleSelectAll}
              className="text-[10.5px] text-indigo-700 hover:text-indigo-805 font-mono font-bold flex items-center gap-1.5"
            >
              {selectedIds.length === sketchnotes.length && sketchnotes.length > 0 ? (
                <>
                  <CheckSquare className="w-4 h-4" />
                  <span>Unselect All Drawings ({selectedIds.length})</span>
                </>
              ) : (
                <>
                  <Square className="w-4 h-4" />
                  <span>Check All Drawings ({selectedIds.length} of {sketchnotes.length} selected)</span>
                </>
              )}
            </button>

            <span className="text-[9px] text-slate-400 font-mono italic">
              Checkbox list format
            </span>
          </div>

          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
            {sketchnotes.length === 0 ? (
              <p className="text-center py-12 text-slate-400 font-mono text-xs">No sketchnotes hosted in database.</p>
            ) : (
              sketchnotes.map(sn => {
                const checked = selectedIds.includes(sn.id);
                return (
                  <div
                    key={sn.id}
                    onClick={() => handleToggleSelectOne(sn.id)}
                    className={`flex items-start justify-between gap-3 p-3 rounded-xl border cursor-pointer select-none transition ${
                      checked 
                        ? "border-indigo-300 bg-indigo-50/25" 
                        : "border-slate-150 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 shrink-0">
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-indigo-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-350" />
                        )}
                      </div>
                      <div className="min-w-0 pr-2 space-y-0.5">
                        <h5 className="text-xs font-extrabold text-slate-800 truncate">{sn.title}</h5>
                        <p className="text-[9px] text-slate-400 font-mono uppercase tracking-tight">
                          📍 {resolvePathName(sn.topicId)}
                        </p>
                        <div className="flex gap-1 flex-wrap pt-1">
                          {sn.tags.slice(0, 3).map((t, idx) => (
                            <span key={idx} className="text-[8px] bg-slate-100 text-slate-500 font-mono font-bold px-1 rounded-sm border">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    {/* Specific individual delete action button */}
                    <button
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (confirm(`Are you absolutely sure you want to permanently delete the sketchnote "${sn.title}"?\n\nThis will take effect immediately across all user screens.`)) {
                          try {
                            setStatus("loading");
                            await onDeleteSketchnote(sn.id);
                            setSelectedIds(prev => prev.filter(id => id !== sn.id));
                            setStatus("success");
                            setStatusMsg(`Successfully removed drawing "${sn.title}"`);
                            setTimeout(() => {
                              setStatus("idle");
                              setStatusMsg("");
                            }, 2000);
                          } catch (err: any) {
                            setStatus("error");
                            setStatusMsg(err.message || "Failed to delete sketchnote.");
                          }
                        }
                      }}
                      className="p-2 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-750 transition self-center shrink-0 border border-transparent hover:border-red-150"
                      title="Permanently delete this specific sketchnote"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Execution control center (5/12 cols) */}
        <div className="xl:col-span-5 bg-slate-50/50 p-5 rounded-2xl border border-slate-150 flex flex-col justify-between min-h-[360px]">
          <div className="space-y-4">
            <span className="block text-[8px] text-indigo-500 font-mono uppercase tracking-widest font-extrabold">Batch Transaction Settings</span>

            {/* Select Action tab buttons */}
            <div className="space-y-1">
              <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase">1. Select Target Batch Action</label>
              <div className="grid grid-cols-3 gap-1.5 pt-0.5 font-mono text-[9px]">
                <button
                  type="button"
                  onClick={() => { setBulkAction("delete"); setStatus("idle"); }}
                  className={`py-2 px-1.5 rounded-lg border text-center font-bold transition ${
                    bulkAction === "delete" 
                      ? "bg-red-50 text-red-700 border-red-300 shadow-xs" 
                      : "bg-white hover:bg-slate-50 text-slate-650"
                  }`}
                >
                  Bulk Delete
                </button>
                <button
                  type="button"
                  onClick={() => { setBulkAction("move"); setStatus("idle"); }}
                  className={`py-2 px-1.5 rounded-lg border text-center font-bold transition ${
                    bulkAction === "move" 
                      ? "bg-indigo-50 text-indigo-700 border-indigo-250 shadow-xs" 
                      : "bg-white hover:bg-slate-50 text-slate-650"
                  }`}
                >
                  Relocate topic
                </button>
                <button
                  type="button"
                  onClick={() => { setBulkAction("assign"); setStatus("idle"); }}
                  className={`py-2 px-1.5 rounded-lg border text-center font-bold transition ${
                    bulkAction === "assign" 
                      ? "bg-sky-50 text-sky-750 border-sky-250 shadow-xs" 
                      : "bg-white hover:bg-slate-50 text-slate-650"
                  }`}
                >
                  Append Metadata
                </button>
              </div>
            </div>

            {/* Parameter panels depending on selection */}
            {bulkAction === "move" && (
              <div className="space-y-2 p-3 bg-white border border-slate-150 rounded-xl animate-in slide-in-from-top-1 duration-100">
                <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">Select Target Leaf Topic Destination</label>
                <select
                  value={bulkTargetTopicId}
                  onChange={(e) => setBulkTargetTopicId(e.target.value)}
                  className="w-full text-[11px] font-mono border rounded p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                >
                  <option value="">-- Choose Target Subject --</option>
                  {topics.map(t => (
                    <option key={t.id} value={t.id}>
                      {resolvePathName(t.id)}
                    </option>
                  ))}
                </select>
                <p className="text-[8.5px] text-slate-400 font-sans leading-relaxed">
                  Relocating sketches moves their binding keys so they automatically adapt to their new course dashboards dynamically.
                </p>
              </div>
            )}

            {bulkAction === "assign" && (
              <div className="space-y-3 p-3 bg-white border border-slate-155 rounded-xl animate-in slide-in-from-top-1 duration-100 text-xs">
                <div className="space-y-1">
                  <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">Append tags (comma-spaced)</label>
                  <input
                    type="text"
                    value={bulkTargetTags}
                    onChange={(e) => setBulkTargetTags(e.target.value)}
                    placeholder="e.g. secure, compliance, baseline"
                    className="w-full text-[11px] font-mono border rounded p-1.5 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">Append keywords (comma-spaced)</label>
                  <input
                    type="text"
                    value={bulkTargetKeywords}
                    onChange={(e) => setBulkTargetKeywords(e.target.value)}
                    placeholder="e.g. automated audits, snyk scanning"
                    className="w-full text-[11px] font-mono border rounded p-1.5 outline-none"
                  />
                </div>
                <p className="text-[8px] text-slate-400 font-sans font-light">
                  Appended tags will merge gracefully with existing item descriptors, avoiding duplicates.
                </p>
              </div>
            )}

            {bulkAction === "delete" && (
              <div className="p-3 bg-red-50 border border-red-150 rounded-xl text-red-750 text-[10px] space-y-2">
                <div className="flex gap-1.5 items-center font-bold uppercase shrink-0 font-mono">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Destructive Operations Warning</span>
                </div>
                <p className="font-sans leading-relaxed">
                  Bulk deletion of checked objects will permanently clean out drawings and resource packs database-wide.
                </p>
              </div>
            )}
          </div>

          <div className="pt-6 space-y-3 border-t border-slate-200 mt-6 md:mt-0">
            {/* Action status banners */}
            {status === "error" && (
              <div className="p-3 bg-red-55 text-red-800 border border-red-200 font-mono text-[10px] rounded-xl flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
            {status === "success" && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] rounded-xl flex items-center gap-1.5">
                <Check className="w-4 h-4 shrink-0 animate-bounce" />
                <span>{statusMsg}</span>
              </div>
            )}
            {status === "loading" && (
              <div className="text-[10px] text-slate-500 font-mono italic animate-pulse flex items-center gap-1.5 pl-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                <span>Batching database changes, sending streams...</span>
              </div>
            )}

            <button
              onClick={handleExecuteBulk}
              disabled={selectedIds.length === 0 || !bulkAction || status === "loading"}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-350 text-white font-mono text-xs font-bold py-2.5 px-4 rounded-xl transition shadow-md disabled:shadow-none"
            >
              Execute Bulk Actions ({selectedIds.length} Checked)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
