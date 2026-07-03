import React, { useState } from "react";
import { 
  Folder, Plus, Trash2, Edit, ChevronRight, ChevronDown, Award, 
  Layers, Check, X, FileText, HelpCircle, Eye, AlertCircle
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote } from "../types";

interface AdminOrganizerProps {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  onCreateTech: (fields: any) => Promise<any>;
  onUpdateTech: (fields: any) => Promise<any>;
  onDeleteTech: (id: string) => Promise<any>;
  onCreateCourse: (fields: any) => Promise<any>;
  onUpdateCourse: (fields: any) => Promise<any>;
  onDeleteCourse: (id: string) => Promise<any>;
  onCreateTopic: (fields: any) => Promise<any>;
  onUpdateTopic: (fields: any) => Promise<any>;
  onDeleteTopic: (id: string) => Promise<any>;
  onDeleteSketchnote: (id: string) => Promise<any>;
}

export default function AdminOrganizer({
  technologies,
  courses,
  topics,
  sketchnotes,
  onCreateTech,
  onUpdateTech,
  onDeleteTech,
  onCreateCourse,
  onUpdateCourse,
  onDeleteCourse,
  onCreateTopic,
  onUpdateTopic,
  onDeleteTopic,
  onDeleteSketchnote
}: AdminOrganizerProps) {
  // Navigation expand states
  const [expandedTechId, setExpandedTechId] = useState<string | null>(null);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [expandedTopicSketchnotes, setExpandedTopicSketchnotes] = useState<Record<string, boolean>>({});

  // Operation dialog/form active state parameters
  const [activeFormType, setActiveFormType] = useState<"create_tech" | "edit_tech" | "create_course" | "edit_course" | "create_topic" | "edit_topic" | null>(null);
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);

  // Form Field States
  const [techName, setTechName] = useState("");
  const [techDesc, setTechDesc] = useState("");
  const [techLogo, setTechLogo] = useState("");
  const [techFeatured, setTechFeatured] = useState(false);

  const [courseName, setCourseName] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseTechId, setCourseTechId] = useState("");
  const [courseDifficulty, setCourseDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced">("Intermediate");
  const [courseFeatured, setCourseFeatured] = useState(false);

  const [topicName, setTopicName] = useState("");
  const [topicDesc, setTopicDesc] = useState("");
  const [topicCourseId, setTopicCourseId] = useState("");

  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const resetFormFields = () => {
    setTechName("");
    setTechDesc("");
    setTechLogo("linux");
    setTechFeatured(false);

    setCourseName("");
    setCourseDesc("");
    setCourseTechId("");
    setCourseDifficulty("Intermediate");
    setCourseFeatured(false);

    setTopicName("");
    setTopicDesc("");
    setTopicCourseId("");

    setSubmitError("");
    setSubmitSuccess("");
  };

  const openCreateTech = () => {
    resetFormFields();
    setActiveFormType("create_tech");
  };

  const openQuickCreateCourse = () => {
    resetFormFields();
    const defaultTechId = technologies.length > 0 ? technologies[0].id : "";
    setCourseTechId(defaultTechId);
    setActiveFormType("create_course");
  };

  const openQuickCreateTopic = () => {
    resetFormFields();
    const defaultCourseId = courses.length > 0 ? courses[0].id : "";
    setTopicCourseId(defaultCourseId);
    setActiveFormType("create_topic");
  };

  const openEditTech = (tech: Technology) => {
    resetFormFields();
    setSelectedEntityId(tech.id);
    setTechName(tech.name);
    setTechDesc(tech.description);
    setTechLogo(tech.logoSlug);
    setTechFeatured(!!tech.featured);
    setActiveFormType("edit_tech");
  };

  const openCreateCourse = (techId: string) => {
    resetFormFields();
    setCourseTechId(techId);
    setActiveFormType("create_course");
  };

  const openEditCourse = (course: Course) => {
    resetFormFields();
    setSelectedEntityId(course.id);
    setCourseName(course.name);
    setCourseDesc(course.description);
    setCourseTechId(course.technologyId);
    setCourseDifficulty(course.difficulty);
    setCourseFeatured(!!course.featured);
    setActiveFormType("edit_course");
  };

  const openCreateTopic = (courseId: string) => {
    resetFormFields();
    setTopicCourseId(courseId);
    setActiveFormType("create_topic");
  };

  const openEditTopic = (topic: Topic) => {
    resetFormFields();
    setSelectedEntityId(topic.id);
    setTopicName(topic.name);
    setTopicDesc(topic.description);
    setTopicCourseId(topic.courseId);
    setActiveFormType("edit_topic");
  };

  // Submit Operations
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    try {
      if (activeFormType === "create_tech") {
        if (!techName) throw new Error("Name is required");
        await onCreateTech({ name: techName, description: techDesc, logoSlug: techLogo, featured: techFeatured });
      } else if (activeFormType === "edit_tech") {
        if (!selectedEntityId || !techName) throw new Error("Name is required");
        await onUpdateTech({ id: selectedEntityId, name: techName, description: techDesc, logoSlug: techLogo, featured: techFeatured });
      } else if (activeFormType === "create_course") {
        if (!courseName || !courseTechId) throw new Error("Name and Technology link required");
        await onCreateCourse({ name: courseName, description: courseDesc, technologyId: courseTechId, difficulty: courseDifficulty, featured: courseFeatured });
      } else if (activeFormType === "edit_course") {
        if (!selectedEntityId || !courseName || !courseTechId) throw new Error("Fields missed");
        await onUpdateCourse({ id: selectedEntityId, name: courseName, description: courseDesc, technologyId: courseTechId, difficulty: courseDifficulty, featured: courseFeatured });
      } else if (activeFormType === "create_topic") {
        if (!topicName || !topicCourseId) throw new Error("Name and Course link required");
        await onCreateTopic({ name: topicName, description: topicDesc, courseId: topicCourseId });
      } else if (activeFormType === "edit_topic") {
        if (!selectedEntityId || !topicName || !topicCourseId) throw new Error("Fields missed");
        await onUpdateTopic({ id: selectedEntityId, name: topicName, description: topicDesc, courseId: topicCourseId });
      }

      setSubmitSuccess("Operation committed successfully.");
      setTimeout(() => {
        setActiveFormType(null);
        resetFormFields();
      }, 800);
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred compiling form");
    }
  };

  return (
    <div className="space-y-6 select-none" id="admin-organizer-view">
      
      {/* Quick Action Center Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="admin-syllabus-quick-creators">
        {/* Card 1: New Technology */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-xs hover:border-indigo-300 transition flex flex-col justify-between space-y-3.5">
          <div className="flex gap-3 items-start">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shrink-0">
              <Folder className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-800">Add Technology Category</h4>
              <p className="text-[10px] text-slate-400 leading-normal">Register a high-level technology category like Docker, AWS, or Linux.</p>
            </div>
          </div>
          <button
            onClick={openCreateTech}
            className="w-full py-2 bg-indigo-50 hover:bg-indigo-600 hover:text-white border border-indigo-150 hover:border-indigo-600 transition duration-150 text-indigo-700 font-mono text-[10px] font-extrabold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Create Category</span>
          </button>
        </div>

        {/* Card 2: New Course */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-xs hover:border-amber-300 transition flex flex-col justify-between space-y-3.5">
          <div className="flex gap-3 items-start">
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl border border-amber-100 shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-800">Add Course Track</h4>
              <p className="text-[10px] text-slate-400 leading-normal">Define a logical certificate or learning pathway under a parent category.</p>
            </div>
          </div>
          <button
            onClick={openQuickCreateCourse}
            className="w-full py-2 bg-amber-50 hover:bg-amber-600 hover:text-white border border-amber-150 hover:border-amber-600 transition duration-150 text-amber-700 font-mono text-[10px] font-extrabold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Create Course Track</span>
          </button>
        </div>

        {/* Card 3: New Topic */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4.5 shadow-xs hover:border-sky-300 transition flex flex-col justify-between space-y-3.5">
          <div className="flex gap-3 items-start">
            <div className="p-2 bg-sky-50 text-sky-605 rounded-xl border border-sky-100 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-slate-800">Add Topic Subject</h4>
              <p className="text-[10px] text-slate-400 leading-normal">Outline subject topics where individual sketchnote drawings are mapped.</p>
            </div>
          </div>
          <button
            onClick={openQuickCreateTopic}
            className="w-full py-2 bg-sky-50 hover:bg-sky-600 hover:text-white border border-sky-150 hover:border-sky-600 transition duration-150 text-sky-750 font-mono text-[10px] font-extrabold rounded-xl flex items-center justify-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Create Topic Subject</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="admin-organizer-split-grid">
        
        {/* Left Column: Repository Tree (7/12 cols) */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between min-h-[480px]">
          
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div>
                <h4 className="text-xs font-mono font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <Folder className="w-4 h-4 text-indigo-500" />
                  <span>Tree Directory Structure</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-mono">Navigate, edit and branch categories cascade-safely</p>
              </div>
            </div>

          <div className="space-y-2 mt-4 max-h-[480px] overflow-y-auto pr-1">
            {technologies.length === 0 ? (
              <p className="text-center py-10 font-mono text-slate-400 text-xs">No technology categories available yet.</p>
            ) : (
              technologies.map((tech) => {
                const subCourses = courses.filter((c) => c.technologyId === tech.id);
                const isTechExpanded = expandedTechId === tech.id;

                return (
                  <div key={tech.id} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                    {/* Technology Tier Header */}
                    <div className="flex items-center justify-between p-3.5 hover:bg-slate-50 transition border-b border-slate-100">
                      <div 
                        className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                        onClick={() => setExpandedTechId(isTechExpanded ? null : tech.id)}
                      >
                        {isTechExpanded ? <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" /> : <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
                        <Folder className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span className="font-extrabold text-xs text-slate-900 truncate">{tech.name}</span>
                        <span className="text-[9px] bg-indigo-50 text-indigo-600 font-mono px-1.5 py-0.5 rounded-sm border border-indigo-100 shrink-0">
                          {subCourses.length} Courses
                        </span>
                        {tech.featured && <span className="text-[8px] uppercase bg-amber-50 text-amber-600 border border-amber-100 px-1 rounded-sm shrink-0 font-bold font-mono">Featured</span>}
                      </div>

                      {/* Controls right */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openCreateCourse(tech.id)}
                          className="p-1 px-1.5 rounded text-indigo-600 hover:bg-indigo-50 text-[10px] font-mono font-bold flex items-center gap-0.5"
                          title="Add Course under this Category"
                        >
                          <Plus className="w-3 h-3" />
                          <span>+Course</span>
                        </button>
                        <button
                          onClick={() => openEditTech(tech)}
                          className="p-1.5 rounded text-slate-500 hover:bg-slate-200"
                          title="Edit Technology Details"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`CRITICAL WARNING: Deleting "${tech.name}" category is permanent and will cascade delete all ${subCourses.length} courses, matching topics, and drawings. Are you absolutely certain?`)) {
                              onDeleteTech(tech.id);
                            }
                          }}
                          className="p-1.5 rounded text-red-500 hover:bg-red-50"
                          title="Delete Category (Cascaded)"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Courses Sub-Tier List */}
                    {isTechExpanded && (
                      <div className="p-3 bg-white space-y-2.5 border-b border-slate-100 pl-7 transition">
                        {subCourses.length === 0 ? (
                          <div className="text-[10px] text-slate-400 font-mono italic p-2 bg-slate-50 rounded-lg">
                            No courses defined. Use '+Course' to add.
                          </div>
                        ) : (
                          subCourses.map((course) => {
                            const subTopics = topics.filter((t) => t.courseId === course.id);
                            const isCourseExpanded = expandedCourseId === course.id;

                            return (
                              <div key={course.id} className="border border-slate-100 rounded-lg bg-slate-50/50">
                                <div className="flex items-center justify-between p-2.5 hover:bg-slate-50 transition">
                                  <div 
                                    className="flex items-center gap-2 cursor-pointer flex-1 min-w-0"
                                    onClick={() => setExpandedCourseId(isCourseExpanded ? null : course.id)}
                                  >
                                    {isCourseExpanded ? <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
                                    <Award className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                    <span className="font-extrabold text-[11.5px] text-slate-800 truncate">{course.name}</span>
                                    <span className="text-[8.5px] bg-slate-100 px-1 py-0.5 rounded text-slate-550 shrink-0">
                                      {subTopics.length} Topics
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      onClick={() => openCreateTopic(course.id)}
                                      className="p-1 px-1.5 rounded text-amber-600 hover:bg-amber-50 text-[9px] font-mono font-bold flex items-center gap-0.5"
                                      title="Add Topic under Course"
                                    >
                                      <Plus className="w-3 h-3" />
                                      <span>+Topic</span>
                                    </button>
                                    <button
                                      onClick={() => openEditCourse(course)}
                                      className="p-1 border border-transparent hover:border-slate-200 rounded text-slate-500 hover:bg-slate-100"
                                    >
                                      <Edit className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => {
                                        if (confirm(`Deleting "${course.name}" permanently removes its topics and sketches. Proceed?`)) {
                                          onDeleteCourse(course.id);
                                        }
                                      }}
                                      className="p-1 border border-transparent hover:border-red-200 rounded text-red-500 hover:bg-red-50"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>

                                {/* Topics Leaf Nodes */}
                                {isCourseExpanded && (
                                  <div className="p-2 bg-white space-y-1.5 pl-5 border-t border-slate-100">
                                    {subTopics.length === 0 ? (
                                      <p className="text-[9.5px] text-slate-400 font-mono italic pl-2 py-1">No topics under this folder.</p>
                                    ) : (
                                      subTopics.map((topic) => {
                                        const drawings = sketchnotes.filter((sn) => sn.topicId === topic.id);
                                        const isSketchnotesExpanded = !!expandedTopicSketchnotes[topic.id];

                                        return (
                                          <div key={topic.id} className="p-1.5 rounded border border-slate-100 bg-white">
                                            <div className="flex items-center justify-between p-1">
                                              <div className="flex items-center gap-1.5 min-w-0">
                                                <Layers className="w-3 h-3 text-sky-500 shrink-0" />
                                                <span className="font-medium text-[11px] text-slate-700 truncate">{topic.name}</span>
                                                <span
                                                  onClick={() => {
                                                    if (drawings.length > 0) {
                                                      setExpandedTopicSketchnotes(prev => ({
                                                        ...prev,
                                                        [topic.id]: !prev[topic.id]
                                                      }));
                                                    }
                                                  }}
                                                  className={`text-[8.5px] font-mono px-1.5 py-0.5 rounded-sm shrink-0 select-none transition ${
                                                    drawings.length > 0
                                                      ? "bg-indigo-50 text-indigo-650 hover:bg-indigo-100 font-bold border border-indigo-100 cursor-pointer"
                                                      : "bg-slate-100 text-slate-500 border border-slate-150 cursor-not-allowed"
                                                  }`}
                                                  title={drawings.length > 0 ? "Click to toggle list of sketchnotes" : ""}
                                                >
                                                  {drawings.length} {drawings.length === 1 ? "Sketchnote" : "Sketchnotes"}{drawings.length > 0 && (isSketchnotesExpanded ? " ▲" : " ▼")}
                                                </span>
                                              </div>

                                              <div className="flex items-center gap-1">
                                                <button
                                                  onClick={() => openEditTopic(topic)}
                                                  className="p-0.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                                                >
                                                  <Edit className="w-2.5 h-2.5" />
                                                </button>
                                                <button
                                                  onClick={() => {
                                                    if (confirm(`Delete topic "${topic.name}" and cancel associated sketches?`)) {
                                                      onDeleteTopic(topic.id);
                                                    }
                                                  }}
                                                  className="p-0.5 rounded text-red-400 hover:text-red-600 hover:bg-red-50"
                                                >
                                                  <Trash2 className="w-2.5 h-2.5" />
                                                </button>
                                              </div>
                                            </div>

                                            {/* Sub-list of individual sketchnotes with specific delete handles */}
                                            {isSketchnotesExpanded && drawings.length > 0 && (
                                              <div className="mt-1.5 ml-4 pl-3.5 border-l-2 border-indigo-100 space-y-1 py-1 font-mono text-[9.5px]">
                                                {drawings.map((sn) => (
                                                  <div key={sn.id} className="flex justify-between items-center bg-slate-50 hover:bg-slate-100/60 p-1.5 px-2.5 rounded border border-slate-150 transition">
                                                    <span className="truncate max-w-[75%] label-text text-slate-650" title={sn.title}>
                                                      🖼️ {sn.title}
                                                    </span>
                                                    <button
                                                      onClick={async () => {
                                                        if (confirm(`Are you absolutely sure you want to permanently delete this sketchnote?\n\n"${sn.title}"\n\nThis action cannot be undone.`)) {
                                                          try {
                                                            await onDeleteSketchnote(sn.id);
                                                          } catch (err: any) {
                                                            alert(err.message || "Failed to delete sketchnote.");
                                                          }
                                                        }
                                                      }}
                                                      className="p-1 rounded hover:bg-red-50 text-red-450 hover:text-red-700 transition"
                                                      title="Delete Sketchnote"
                                                    >
                                                      <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                  </div>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-mono">
          📁 Total cataloged nodes: <strong>{technologies.length}</strong> categories • <strong>{courses.length}</strong> courses • <strong>{topics.length}</strong> topics
        </div>

      </div>

      {/* Right Column: Reactive Edit/Add Action Panel (5/12 cols) */}
      <div className="xl:col-span-12 xl:col-span-5">
        {activeFormType ? (
          <form 
            onSubmit={handleFormSubmit}
            className="bg-white border border-slate-350 shadow-lg rounded-2xl p-6 space-y-4 animate-in fade-in slide-in-from-right-4 duration-200"
          >
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h4 className="text-xs font-mono font-extrabold uppercase text-indigo-700 font-mono">
                {activeFormType === "create_tech" && "✨ Launch New Category"}
                {activeFormType === "edit_tech" && "⚙️ Adjust Category Settings"}
                {activeFormType === "create_course" && "✨ Outline New Course Track"}
                {activeFormType === "edit_course" && "⚙️ Adjust Course Settings"}
                {activeFormType === "create_topic" && "✨ Add Syllabus Subject"}
                {activeFormType === "edit_topic" && "⚙️ Edit Subject Settings"}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setActiveFormType(null);
                  resetFormFields();
                }}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-650"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error alerts */}
            {submitError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-750 font-mono text-[10.5px] rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}
            {submitSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-250 text-emerald-805 font-mono text-[10.5px] rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0 animate-bounce" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {/* Render Form Inputs dynamically based on Active Form Selection */}
            
            {/* 1. Technology parameters */}
            {(activeFormType === "create_tech" || activeFormType === "edit_tech") && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Category Name *</label>
                  <input
                    type="text"
                    required
                    value={techName}
                    onChange={(e) => setTechName(e.target.value)}
                    placeholder="e.g. Docker, Ansible, Azure..."
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Vector Logo Slug</label>
                  <select
                    value={techLogo}
                    onChange={(e) => setTechLogo(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 focus:ring-1 focus:focus:ring-indigo-500 outline-none"
                  >
                    <option value="linux">Linux terminal bash</option>
                    <option value="redhat">Redhat System admin</option>
                    <option value="docker">Docker containers layers</option>
                    <option value="kubernetes">Kubernetes CKA steering wheel</option>
                    <option value="openshift">OpenShift chip CPU</option>
                    <option value="aws">AWS orange clouds</option>
                    <option value="azure">Azure blue cloud computing</option>
                    <option value="terraform">Terraform violet box</option>
                    <option value="ansible">Ansible red terminal</option>
                    <option value="jenkins">Jenkins chef cap</option>
                    <option value="devops">DevOps loop infinity</option>
                    <option value="devsecops">DevSecOps security shield</option>
                    <option value="git">Git branches merge</option>
                    <option value="github">GitHub actions cat</option>
                    <option value="cicd">CI/CD automation pipelines</option>
                    <option value="cloud">Cloud computing host rack</option>
                    <option value="monitoring">Monitoring stats graphs</option>
                    <option value="networking">Networking routes LAN</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Scope Description</label>
                  <textarea
                    rows={3}
                    value={techDesc}
                    onChange={(e) => setTechDesc(e.target.value)}
                    placeholder="Short paragraph reviewing boundaries of category..."
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 focus:ring-1 focus:focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1.5">
                  <input
                    type="checkbox"
                    id="featured-tech-chk"
                    checked={techFeatured}
                    onChange={(e) => setTechFeatured(e.target.checked)}
                    className="w-3.5 h-3.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-400 cursor-pointer"
                  />
                  <label htmlFor="featured-tech-chk" className="text-[10px] text-slate-600 font-mono cursor-pointer font-bold uppercase select-none">
                    Feature on Homepage Core Shelf
                  </label>
                </div>
              </div>
            )}

            {/* 2. Course parameters */}
            {(activeFormType === "create_course" || activeFormType === "edit_course") && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Course Title *</label>
                  <input
                    type="text"
                    required
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="e.g. Certified Kubernetes Administrator (CKA)"
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 focus:ring-1 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Difficulty Rating</label>
                    <select
                      value={courseDifficulty}
                      onChange={(e) => setCourseDifficulty(e.target.value as any)}
                      className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none"
                    >
                      <option value="Beginner">Beginner core</option>
                      <option value="Intermediate">Intermediate specialist</option>
                      <option value="Advanced">Advanced expert</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Parent Category Link</label>
                    <select
                      value={courseTechId}
                      onChange={(e) => setCourseTechId(e.target.value)}
                      className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none"
                    >
                      {technologies.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Course Focus Description</label>
                  <textarea
                    rows={3}
                    value={courseDesc}
                    onChange={(e) => setCourseDesc(e.target.value)}
                    placeholder="Brief summaries of certificate outcomes, tracks..."
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 focus:ring-1 focus:focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1.5">
                  <input
                    type="checkbox"
                    id="featured-course-chk"
                    checked={courseFeatured}
                    onChange={(e) => setCourseFeatured(e.target.checked)}
                    className="w-3.5 h-3.5 text-indigo-600 border-slate-300 rounded focus:ring-indigo-400 cursor-pointer"
                  />
                  <label htmlFor="featured-course-chk" className="text-[10px] text-slate-600 font-mono cursor-pointer font-bold uppercase select-none">
                    Pin course inside Recommended learning shelves
                  </label>
                </div>
              </div>
            )}

            {/* 3. Topic parameters */}
            {(activeFormType === "create_topic" || activeFormType === "edit_topic") && (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Topic Title *</label>
                  <input
                    type="text"
                    required
                    value={topicName}
                    onChange={(e) => setTopicName(e.target.value)}
                    placeholder="e.g. Network Ingress Rules & Traefik"
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Parent Course Link</label>
                  <select
                    value={topicCourseId}
                    onChange={(e) => setTopicCourseId(e.target.value)}
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{courses.find(parentTech => parentTech.id === c.id)?.name} ({technologies.find(t=>t.id===c.technologyId)?.name} → {c.name})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-500 font-mono font-bold uppercase text-[9px]">Core concepts description</label>
                  <textarea
                    rows={3}
                    value={topicDesc}
                    onChange={(e) => setTopicDesc(e.target.value)}
                    placeholder="Detailed bulletpoints of the subject nodes taught..."
                    className="w-full text-xs font-sans rounded-lg border border-slate-200 p-2 outline-none"
                  />
                </div>
              </div>
            )}

            {/* Submit keys */}
            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-mono text-[11px] font-bold py-2 px-4 rounded-xl shadow-xs transition"
              >
                Save Changes Setup
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveFormType(null);
                  resetFormFields();
                }}
                className="bg-slate-100 hover:bg-slate-205 border border-slate-250 text-slate-650 text-[11px] font-mono font-bold py-2 px-4 rounded-xl"
              >
                Cancel
              </button>
            </div>

          </form>
        ) : (
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 text-white shadow-xl rounded-2xl p-6 flex flex-col justify-between min-h-[320px] relative overflow-hidden select-none">
            <div className="space-y-4 relative z-10">
              <span className="text-[9px] bg-white/10 text-white/90 border border-white/20 font-mono py-1 px-2 rounded-full uppercase tracking-widest font-extrabold shadow-sm">
                System Intelligence
              </span>
              <h4 className="text-sm font-extrabold tracking-tight pt-2 leading-relaxed font-sans">
                Unified Category Configurator
              </h4>
              <p className="text-[11px] text-indigo-200 font-sans leading-relaxed">
                Click directory nodes inside the repository tree panel (on the left) to launch deep properties modifications:
              </p>
              <ul className="text-[10px] text-indigo-305 space-y-1.5 pl-2 list-none font-mono">
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Update and cascade-delete Technologies</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Branch certificate levels into Courses</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>Create leaf Topic directories dynamically</span>
                </li>
              </ul>
            </div>

            <div className="pt-6 relative z-10 border-t border-white/10">
              <button
                onClick={openCreateTech}
                className="w-full bg-white text-indigo-900 hover:bg-indigo-50 font-mono font-bold text-xs py-2 px-4 rounded-xl transition shadow-lg text-center"
              >
                + Register New Core Tech Category
              </button>
            </div>

            {/* Glowing orb backgrounds */}
            <div className="absolute top-1/2 -right-12 w-48 h-48 bg-indigo-500/20 blur-3xl rounded-full"></div>
            <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-indigo-400/10 blur-2xl rounded-full"></div>
          </div>
        )}
      </div>

    </div>
    </div>
  );
}
