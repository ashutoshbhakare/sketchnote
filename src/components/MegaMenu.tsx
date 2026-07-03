import React, { useState } from "react";
import { 
  Terminal, Award, Layers, Compass, Cpu, Cloud, Server, 
  Workflow, GitBranch, ShieldCheck, Github, Activity, Network, 
  ChevronDown, ArrowRight, X, Menu, Search, Home, Layers2
} from "lucide-react";
import { Technology, Course } from "../types";
import UnnatiLogo from "./UnnatiLogo";

interface MegaMenuProps {
  technologies: Technology[];
  courses: Course[];
  onSelectTech: (tech: Technology) => void;
  onSelectCourse: (course: Course) => void;
  onGoHome: () => void;
  onOpenSearch: () => void;
  username: string;
  role: "admin" | "viewer";
  onSignOut: () => void;
}

export default function MegaMenu({
  technologies,
  courses,
  onSelectTech,
  onSelectCourse,
  onGoHome,
  onOpenSearch,
  username,
  role,
  onSignOut
}: MegaMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);

  const getTechIcon = (slug: string) => {
    switch (slug) {
      case "linux": return <Terminal className="w-4 h-4 text-indigo-500" />;
      case "redhat": return <Award className="w-4 h-4 text-red-500" />;
      case "docker": return <Layers className="w-4 h-4 text-sky-500" />;
      case "kubernetes": return <Compass className="w-4 h-4 text-emerald-500" />;
      case "openshift": return <Cpu className="w-4 h-4 text-rose-500" />;
      case "aws": return <Cloud className="w-4 h-4 text-amber-500" />;
      case "azure": return <Cloud className="w-4 h-4 text-blue-500" />;
      case "terraform": return <Layers className="w-4 h-4 text-violet-500" />;
      case "ansible": return <Terminal className="w-4 h-4 text-red-400" />;
      case "jenkins": return <Workflow className="w-4 h-4 text-orange-500" />;
      case "devops": return <GitBranch className="w-4 h-4 text-emerald-550" />;
      case "devsecops": return <ShieldCheck className="w-4 h-4 text-teal-600" />;
      case "git": return <GitBranch className="w-4 h-4 text-amber-600" />;
      case "github": return <Github className="w-4 h-4 text-slate-800" />;
      case "cicd": return <Workflow className="w-4 h-4 text-sky-450" />;
      case "cloud": return <Server className="w-4 h-4 text-indigo-400" />;
      case "monitoring": return <Activity className="w-4 h-4 text-pink-500" />;
      case "networking": return <Network className="w-4 h-4 text-cyan-600" />;
      default: return <Layers2 className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 px-4 md:px-8 h-16 flex justify-between items-center shadow-sm select-none" id="mega-navigation-bar">
      {/* Brand logo */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={onGoHome} title="Go to Repository Homepage">
        <UnnatiLogo size="sm" showText={true} />
      </div>

      {/* Center Links (Mega dropdown triggers) */}
      <div className="hidden lg:flex items-center gap-6 text-xs font-mono font-bold text-slate-600 relative">
        <button 
          onClick={onGoHome}
          className="hover:text-indigo-600 transition flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-slate-50"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>

        <div 
          className="relative group py-2"
          onMouseEnter={() => { setIsOpen(true); setHoveredTech(technologies[0]?.id || null); }}
          onMouseLeave={() => setIsOpen(false)}
        >
          <button className="hover:text-indigo-600 transition flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-slate-50">
            <span>Browse Technologies</span>
            <ChevronDown className={`w-3.5 h-3.5 transition duration-200 ${isOpen ? "rotate-180 text-indigo-600" : ""}`} />
          </button>

          {/* Mega Menu container dropdown on hover with animation */}
          {isOpen && (
            <div className="absolute left-1/2 -translate-x-[40%] top-full bg-white border border-slate-200 shadow-2xl rounded-2xl p-6 w-[780px] grid grid-cols-12 gap-5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Left Column: Technology list (40% width) */}
              <div className="col-span-5 border-r border-slate-100 pr-4 max-h-[360px] overflow-y-auto space-y-1">
                <span className="block text-[9px] text-indigo-500 font-bold uppercase tracking-wider mb-2">Primary Categories</span>
                {technologies.map((tech) => (
                  <div
                    key={tech.id}
                    onMouseEnter={() => setHoveredTech(tech.id)}
                    onClick={() => {
                      onSelectTech(tech);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between p-2 rounded-xl text-left cursor-pointer transition ${
                      hoveredTech === tech.id 
                        ? "bg-indigo-50 text-indigo-700 font-bold" 
                        : "hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {getTechIcon(tech.logoSlug)}
                      <span className="truncate max-w-[140px] text-[11px]">{tech.name}</span>
                    </div>
                    {hoveredTech === tech.id && <ArrowRight className="w-3 h-3 text-indigo-500 shrink-0" />}
                  </div>
                ))}
              </div>

              {/* Right Column: Courses nested under active hovered category (60% width) */}
              <div className="col-span-7 pl-2 flex flex-col justify-between">
                <div className="space-y-4">
                  {hoveredTech && (() => {
                    const techItem = technologies.find(t => t.id === hoveredTech);
                    const techCourses = courses.filter(c => c.technologyId === hoveredTech);
                    
                    return (
                      <>
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            {techItem && getTechIcon(techItem.logoSlug)}
                            <h3 className="text-sm font-extrabold text-slate-900">{techItem?.name} Room</h3>
                          </div>
                          <p className="text-[10px] text-slate-400 font-sans leading-relaxed line-clamp-2 font-light">
                            {techItem?.description}
                          </p>
                        </div>

                        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                          <span className="block text-[8px] text-slate-400 uppercase tracking-widest font-bold">Available Training Courses</span>
                          {techCourses.length === 0 ? (
                            <p className="text-[10px] text-slate-400 font-sans italic p-2">No courses registered yet inside this category.</p>
                          ) : (
                            techCourses.map(course => (
                              <div
                                key={course.id}
                                onClick={() => {
                                  onSelectCourse(course);
                                  setIsOpen(false);
                                }}
                                className="group/course flex items-start justify-between p-2 rounded-xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-150 hover:border-indigo-150 transition cursor-pointer"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-sans font-bold text-slate-800 group-hover/course:text-indigo-600 transition">{course.name}</span>
                                    <span className={`text-[8px] px-1 rounded-sm font-mono uppercase ${
                                      course.difficulty === "Beginner" ? "bg-green-50 text-green-600 border border-green-150" :
                                      course.difficulty === "Intermediate" ? "bg-amber-50 text-amber-600 border border-amber-150" :
                                      "bg-red-50 text-red-600 border border-red-150"
                                    }`}>{course.difficulty}</span>
                                  </div>
                                  <p className="text-[9px] text-slate-400 font-sans line-clamp-1 font-light">{course.description}</p>
                                </div>
                                <ArrowRight className="w-3 w-3 mt-1 text-slate-350 opacity-0 group-hover/course:opacity-100 group-hover/course:translate-x-0.5 transition duration-150" />
                              </div>
                            ))
                          )}
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  {hoveredTech && (() => {
                    const techItem = technologies.find(t => t.id === hoveredTech);
                    return (
                      <button 
                        onClick={() => {
                          if (techItem) onSelectTech(techItem);
                          setIsOpen(false);
                        }}
                        className="text-[10px] text-indigo-600 hover:text-indigo-700 font-bold hover:underline flex items-center gap-1.5"
                      >
                        <span>Open Category Deck</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={onOpenSearch}
          className="hover:text-indigo-600 transition flex items-center gap-1.5 py-2 px-3 rounded-lg hover:bg-slate-50"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Faceted Search</span>
        </button>
      </div>

      {/* User identity & actions */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSearch}
          title="Open Repository Search Options"
          className="lg:hidden p-2 text-slate-650 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
        >
          <Search className="w-4 h-4" />
        </button>

        <div className="hidden sm:flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <div className={`w-2.5 h-2.5 rounded-full ${role === "admin" ? "bg-emerald-500" : "bg-indigo-500"} animate-pulse`}></div>
          <span className="text-[9px] text-slate-400 font-semibold uppercase">{role}:</span>
          <span className="text-[10px] font-bold text-slate-800 font-mono truncate max-w-[120px]">
            {role === "admin" ? "Administrator" : username}
          </span>
        </div>

        <button
          onClick={onSignOut}
          className="bg-slate-50 hover:bg-slate-100 text-slate-650 hover:text-slate-900 border border-slate-200 hover:border-slate-300 w-9 h-9 sm:w-auto sm:px-3 rounded-xl transition flex items-center justify-center gap-2 text-xs font-bold font-mono"
          title="Exit Session & Logout"
        >
          <X className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className="lg:hidden p-2 text-slate-650 hover:text-slate-950 hover:bg-slate-100 rounded-lg transition"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Drawer Slide Panel */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-[100] lg:hidden flex bg-slate-900/60 backdrop-blur-xs select-none">
          <div className="bg-white w-[290px] h-full p-6 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <UnnatiLogo size="sm" showText={false} />
                  <span className="font-extrabold text-xs text-slate-900 font-mono">Navigation Menu</span>
                </div>
                <button onClick={() => setMobileDrawerOpen(false)} className="p-1 rounded hover:bg-slate-100 text-slate-500">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation list */}
              <div className="space-y-4">
                <button
                  onClick={() => {
                    onGoHome();
                    setMobileDrawerOpen(false);
                  }}
                  className="w-full text-left font-mono font-bold text-xs text-slate-700 hover:text-indigo-600 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50"
                >
                  <Home className="w-4 h-4" />
                  <span>Library Homepage</span>
                </button>
                <button
                  onClick={() => {
                    onOpenSearch();
                    setMobileDrawerOpen(false);
                  }}
                  className="w-full text-left font-mono font-bold text-xs text-slate-700 hover:text-indigo-600 flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50"
                >
                  <Search className="w-4 h-4" />
                  <span>Interactive Facet Search</span>
                </button>

                {/* Sublist: Category list */}
                <div className="space-y-2 pt-2">
                  <span className="block text-[8px] text-slate-400 font-bold uppercase tracking-wider pl-2">System Categories</span>
                  <div className="space-y-1 max-h-[220px] overflow-y-auto border-l border-slate-100 pl-2">
                    {technologies.map(tech => (
                      <button
                        key={tech.id}
                        onClick={() => {
                          onSelectTech(tech);
                          setMobileDrawerOpen(false);
                        }}
                        className="w-full text-left text-[11px] text-slate-600 hover:text-indigo-600 py-1.5 px-2 hover:bg-slate-50 rounded flex items-center gap-2"
                      >
                        {getTechIcon(tech.logoSlug)}
                        <span className="truncate">{tech.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            <div className="pt-4 border-t border-slate-150 text-[10px] text-slate-400 font-mono text-center">
              Logged in: <span className="font-bold text-slate-700 uppercase">{username || "Viewer"}</span>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileDrawerOpen(false)}></div>
        </div>
      )}
    </nav>
  );
}
