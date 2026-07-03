import React, { useState, useRef } from "react";
import { 
  Upload, Check, AlertCircle, FileText, Image as ImageIcon, Plus, 
  Trash, Tag, HelpCircle, ArrowRight, CornerDownRight, FileUp, Link
} from "lucide-react";
import { Technology, Course, Topic } from "../types";

interface AdminUploaderProps {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  onUploadSketchnote: (fields: any) => Promise<any>;
}

export default function AdminUploader({
  technologies,
  courses,
  topics,
  onUploadSketchnote
}: AdminUploaderProps) {
  // Cascaded Selector States
  const [selectedTechId, setSelectedTechId] = useState("");
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedTopicId, setSelectedTopicId] = useState("");

  const filteredCourses = courses.filter(c => c.technologyId === selectedTechId);
  const filteredTopics = topics.filter(t => t.courseId === selectedCourseId);

  // Form Fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");

  // Multiple files attachment (e.g. dynamic additional files array)
  const [attachmentInputs, setAttachmentInputs] = useState<string[]>([""]);
  
  const [tagsInput, setTagsInput] = useState("");
  const [keywordsInput, setKeywordsInput] = useState("");

  // Drag & Drop visual state indicators
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Notification Banner triggers
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [warningMsg, setWarningMsg] = useState("");

  // Read dragged or selected image and encode as base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Uploaded asset must be an image file type.");
      setStatus("error");
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  // Add/remove extra resource file fields
  const handleAddAttachmentField = () => {
    setAttachmentInputs([...attachmentInputs, ""]);
  };

  const handleUpdateAttachmentField = (index: number, val: string) => {
    const list = [...attachmentInputs];
    list[index] = val;
    setAttachmentInputs(list);
  };

  const handleRemoveAttachmentField = (index: number) => {
    const list = [...attachmentInputs];
    list.splice(index, 1);
    setAttachmentInputs(list.length === 0 ? [""] : list);
  };

  // Reset form helper
  const handleResetForm = () => {
    setTitle("");
    setDescription("");
    setImageUrl("");
    setThumbnailUrl("");
    setPdfUrl("");
    setAttachmentInputs([""]);
    setTagsInput("");
    setKeywordsInput("");
    setFileName("");
    setStatus("idle");
    setErrorMsg("");
    setWarningMsg("");
  };

  // Publish / Upload
  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!selectedTopicId) {
      setErrorMsg("Smart categorization incomplete: Please map sketchnote to a target Topic.");
      setStatus("error");
      return;
    }

    if (!title || !description) {
      setErrorMsg("Title and Description areas are required.");
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
      // Parse multi-files block, filtering blanks
      const extraFiles = attachmentInputs.map(f => f.trim()).filter(Boolean);

      // Parse tags + keywords from comma string to array
      const tags = tagsInput.split(",").map(t => t.trim().toLowerCase()).filter(Boolean);
      const keywords = keywordsInput.split(",").map(k => k.trim().toLowerCase()).filter(Boolean);

      const response = await onUploadSketchnote({
        title,
        description,
        topicId: selectedTopicId,
        imageUrl,
        thumbnailUrl: thumbnailUrl || null,
        pdfUrl: pdfUrl || null,
        additionalFiles: extraFiles,
        tags,
        keywords
      });

      if (response && response.warning) {
        setWarningMsg(response.warning);
      } else {
        setWarningMsg("");
      }

      setStatus("success");
      setTimeout(() => {
        handleResetForm();
      }, 3500);
    } catch (err: any) {
      setErrorMsg(err.message || "An exception occurred uploading drawing.");
      setStatus("error");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs select-none" id="admin-uploader-deck">
      <div className="pb-3 border-b border-slate-100 mb-5">
        <h4 className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-750 flex items-center gap-2">
          <Upload className="w-4 h-4 text-indigo-500 animate-pulse" />
          <span>Smart Upload & Organization Workshop</span>
        </h4>
        <p className="text-[10px] text-slate-400 font-mono mt-0.5">Publish scalable sketch vectors matching the syllabus hierarchy automatically</p>
      </div>

      <form onSubmit={handlePublishSubmit} className="space-y-6">

        {/* Level 1: Smart Hierarchy Chained Selector (Technology -> Course -> Topic) */}
        <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-4">
          <div className="flex items-center gap-2 pb-1.5 border-b border-indigo-50">
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 w-5 h-5 rounded-full flex items-center justify-center font-mono shrink-0">1</span>
            <span className="text-[10.5px] font-mono font-bold text-slate-700 uppercase">Hierarchical Content Routing Shelf</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tech Selector */}
            <div className="space-y-1">
              <label className="block text-[9px] font-mono font-bold text-slate-500 uppercase">Technology Room *</label>
              <select
                required
                value={selectedTechId}
                onChange={(e) => {
                  setSelectedTechId(e.target.value);
                  setSelectedCourseId("");
                  setSelectedTopicId("");
                }}
                className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2.5 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">-- Choose Tech --</option>
                {technologies.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            {/* Course Selector */}
            <div className="space-y-1">
              <label className="block text-[9px] font-mono font-bold text-slate-550 uppercase">Course Track Link *</label>
              <select
                required
                disabled={!selectedTechId}
                value={selectedCourseId}
                onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setSelectedTopicId("");
                }}
                className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2.5 bg-white disabled:bg-slate-100 outline-none focus:ring-1 focus:ring-indigo-505"
              >
                <option value="">-- Choose Course --</option>
                {filteredCourses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Topic Selector */}
            <div className="space-y-1">
              <label className="block text-[9px] font-mono font-bold text-slate-550 uppercase">Leaf Topic Subject *</label>
              <select
                required
                disabled={!selectedCourseId}
                value={selectedTopicId}
                onChange={(e) => setSelectedTopicId(e.target.value)}
                className="w-full text-xs font-mono rounded-lg border border-slate-250 p-2.5 bg-white disabled:bg-slate-100 outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">-- Choose Topic --</option>
                {filteredTopics.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Level 2: Drawing Image and attachments parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Box A: Visual File Upload Arena */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-1.5 border-b border-indigo-50">
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 w-5 h-5 rounded-full flex items-center justify-center font-mono shrink-0">2</span>
              <span className="text-[10.5px] font-mono font-bold text-slate-700 uppercase">Illustration Drawing Asset</span>
            </div>

            {/* Drag Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col justify-center items-center gap-2 min-h-[160px] ${
                dragActive ? "border-indigo-500 bg-indigo-50/45" : "border-slate-250 hover:border-indigo-400 hover:bg-slate-50"
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileInput}
                accept="image/*"
                className="hidden"
              />
              <FileUp className="w-8 h-8 text-indigo-500 animate-bounce" />
              <div>
                <p className="text-xs font-bold text-slate-700">Drag & Drop sketch illustration here</p>
                <p className="text-[9.5px] text-slate-400 mt-1">Accepts PNG, JPG, JPEG vectors up to 10MB</p>
              </div>
              {fileName && (
                <div className="mt-2 text-[10px] text-emerald-600 font-mono font-bold bg-emerald-50 px-3 py-1 rounded-sm border border-emerald-100 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  <span className="truncate max-w-[190px]">{fileName}</span>
                </div>
              )}
            </div>

            {/* Fallback layout input fields */}
            <div className="space-y-1">
              <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">Or provide schematic url</label>
              <input
                type="url"
                value={imageUrl.startsWith("data:") ? "" : imageUrl}
                onChange={(e) => {
                  setFileName("");
                  setImageUrl(e.target.value);
                }}
                placeholder="https://example.com/drawing.png"
                className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Box B: Supplementary Resource Attachments */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-1.5 border-b border-indigo-50">
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 w-5 h-5 rounded-full flex items-center justify-center font-mono shrink-0">3</span>
              <span className="text-[10.5px] font-mono font-bold text-slate-700 uppercase">Supplemental PDF & Code packs</span>
            </div>

            {/* Cloud PDF File */}
            <div className="space-y-1">
              <label className="block text-[8.5px] font-mono font-bold text-slate-550 uppercase flex items-center gap-1">
                <FileText className="w-3 h-3 text-red-500" />
                <span>Primary Training PDF Booklet URL</span>
              </label>
              <input
                type="url"
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="https://example.com/fulltechguide.pdf"
                className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Multiple Supplementary resources */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="block text-[8px] font-mono font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Link className="w-3 h-3 text-sky-500" />
                  <span>Extra Resource Packs & files urls</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddAttachmentField}
                  className="text-[9px] text-indigo-600 hover:text-indigo-700 font-mono font-bold flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add URL Field</span>
                </button>
              </div>

              <div className="space-y-1.5 max-h-[105px] overflow-y-auto pr-1">
                {attachmentInputs.map((val, idx) => (
                  <div key={idx} className="flex gap-1">
                    <input
                      type="url"
                      value={val}
                      onChange={(e) => handleUpdateAttachmentField(idx, e.target.value)}
                      placeholder="e.g. https://github.com/setup-repo.git or yaml code configs"
                      className="flex-1 text-xs font-mono rounded-lg border border-slate-205 p-1.5 outline-none font-light"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveAttachmentField(idx)}
                      className="p-1 px-2 bg-slate-50 hover:bg-slate-100 hover:text-red-500 border border-slate-200 rounded-lg"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Level 3: Metadata Details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-1.5 border-b border-indigo-55">
            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 w-5 h-5 rounded-full flex items-center justify-center font-mono shrink-0">4</span>
            <span className="text-[10.5px] font-mono font-bold text-slate-700 uppercase">Diagram Descriptions & Indexes</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="space-y-1">
              <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Drawing Blueprint Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Highly Available Multi-AZ Elastic Beanstalk cluster setup"
                className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-slate-550 font-mono font-bold uppercase text-[9px]">Comprehensive Description & Explanations *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe key configurations, core modules, structural topologies illustrated..."
                className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-slate-500 font-mono font-bold uppercase text-[9px] flex items-center gap-1">
                  <Tag className="w-3 h-3 text-indigo-500" />
                  <span>Metadata Tags (comma-spaced)</span>
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. k8s, routing, ingress, proxy"
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-500 font-mono font-bold uppercase text-[9px] flex items-center gap-1">
                  <Tag className="w-3 h-3 text-sky-505 text-sky-500" />
                  <span>Search Keywords (comma-spaced)</span>
                </label>
                <input
                  type="text"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  placeholder="e.g. virtual routing, cluster-ip, iptables rules"
                  className="w-full text-xs font-mono rounded-lg border border-slate-200 p-2 outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications and publication controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex-1">
            {status === "error" && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-750 font-mono text-[10px] rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {status === "success" && (
              <div className="flex flex-col gap-2">
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono text-[10px] rounded-xl flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0 animate-bounce" />
                  <span>Published successfully! State synced database-wide.</span>
                </div>
                {warningMsg && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 font-mono text-[10px] rounded-xl flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span><strong>GCS Warning:</strong> {warningMsg}</span>
                  </div>
                )}
              </div>
            )}
            {status === "loading" && (
              <div className="text-[10px] text-slate-500 font-mono italic animate-pulse">
                Publishing sketch records, generating vectors... Please wait.
              </div>
            )}
          </div>

          <div className="flex gap-2 shrink-0 w-full md:w-auto">
            <button
              type="submit"
              disabled={status === "loading"}
              className="flex-1 md:flex-initial bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-mono text-xs font-bold py-2.5 px-6 rounded-xl shadow-md shadow-indigo-100 transition"
            >
              Publish Sketchnote Blueprint
            </button>
            <button
              type="button"
              onClick={handleResetForm}
              className="bg-slate-100 hover:bg-slate-150 border border-slate-200 text-slate-650 font-mono text-xs font-bold py-2.5 px-5 rounded-xl"
            >
              Reset Form
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}
