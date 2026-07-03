import React, { useState, useEffect } from "react";
import { 
  Search, Filter, X, Trash2, Clock, TrendingUp, Check, Award, Layers,
  Eye, FileText, Download, HelpCircle, Layers2, BookOpen
} from "lucide-react";
import { Technology, Course, Topic, Sketchnote, SearchMetric } from "../types";

interface AdvancedSearchProps {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  searchMetrics?: SearchMetric[];
  onOpenSketchnote: (sn: Sketchnote) => void;
  onRecordSearchQuery: (query: string) => void;
}

export default function AdvancedSearch({
  technologies,
  courses,
  topics,
  sketchnotes,
  searchMetrics = [],
  onOpenSketchnote,
  onRecordSearchQuery
}: AdvancedSearchProps) {
  
  // Search Inputs
  const [query, setQuery] = useState("");
  const [techFilter, setTechFilter] = useState<string[]>([]);
  const [diffFilter, setDiffFilter] = useState<string>("All"); // All | Beginner | Intermediate | Advanced
  const [hasPdfSelected, setHasPdfSelected] = useState(false);

  // Focus and helpers states
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    const list = localStorage.getItem("sketchtone_search_history");
    if (list) {
      try {
        setRecentSearches(JSON.parse(list));
      } catch {
        setRecentSearches([]);
      }
    }
  }, []);

  // Save history to storage
  const saveSearchToHistory = (term: string) => {
    const tClean = term.trim().toLowerCase();
    if (!tClean || tClean.length < 2) return;

    let updated = [tClean, ...recentSearches.filter(s => s !== tClean)];
    updated = updated.slice(0, 8); // Hold max 8 recent queries
    setRecentSearches(updated);
    localStorage.setItem("sketchtone_search_history", JSON.stringify(updated));
    onRecordSearchQuery(tClean);
  };

  const handleClearHistoryItem = (termTerm: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentSearches.filter(s => s !== termTerm);
    setRecentSearches(updated);
    localStorage.setItem("sketchtone_search_history", JSON.stringify(updated));
  };

  const handleClearAllHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem("sketchtone_search_history");
  };

  // Compute Autocomplete suggestions dynamically on type
  useEffect(() => {
    if (!query.trim()) {
      setAutocompleteSuggestions([]);
      return;
    }
    const qLower = query.toLowerCase().trim();
    const matchesSet = new Set<string>();

    // Suggest fitting tags
    sketchnotes.forEach(sn => {
      sn.tags.forEach(tag => {
        if (tag.includes(qLower) && tag !== qLower) {
          matchesSet.add(tag);
        }
      });
      // Suggest fitting keywords
      sn.keywords.forEach(kw => {
        if (kw.includes(qLower) && kw !== qLower) {
          matchesSet.add(kw);
        }
      });
      // Suggest technology segments
      technologies.forEach(tech => {
        const nameLower = tech.name.toLowerCase();
        if (nameLower.startsWith(qLower) && nameLower !== qLower) {
          matchesSet.add(tech.name.toLowerCase());
        }
      });
    });

    setAutocompleteSuggestions(Array.from(matchesSet).slice(0, 5));
  }, [query, sketchnotes, technologies]);

  // Faceted Search Filtering Workhorse: Matches query recursively across ALL 7 elements requested:
  // Technology Name, Course Name, Topic Name, Sketchnote Name, Description, Tags, and Keywords.
  const searchResults = React.useMemo(() => {
    const qClean = query.toLowerCase().trim();

    return sketchnotes.filter(sn => {
      // 1. Core facet filters
      const topic = topics.find(t => t.id === sn.topicId);
      if (!topic) return false;

      const course = courses.find(c => c.id === topic.courseId);
      if (!course) return false;

      const tech = technologies.find(t => t.id === course.technologyId);
      if (!tech) return false;

      // Filter by Technology
      if (techFilter.length > 0 && !techFilter.includes(tech.id)) {
        return false;
      }

      // Filter by Difficulty
      if (diffFilter !== "All" && course.difficulty !== diffFilter) {
        return false;
      }

      // Filter by PDF attachment
      if (hasPdfSelected && !sn.pdfUrl) {
        return false;
      }

      // 2. Term queries (Matches all 7 elements requested in objective!)
      if (qClean) {
        const matchTechName = tech.name.toLowerCase().includes(qClean);
        const matchCourseName = course.name.toLowerCase().includes(qClean);
        const matchTopicName = topic.name.toLowerCase().includes(qClean);
        const matchSketchName = sn.title.toLowerCase().includes(qClean);
        const matchDescription = sn.description.toLowerCase().includes(qClean);
        const matchTags = sn.tags.some(tag => tag.toLowerCase().includes(qClean));
        const matchKeywords = sn.keywords.some(kw => kw.toLowerCase().includes(qClean));

        const matchesQuery = matchTechName || matchCourseName || matchTopicName || matchSketchName || matchDescription || matchTags || matchKeywords;
        if (!matchesQuery) return false;
      }

      return true;
    });
  }, [query, techFilter, diffFilter, hasPdfSelected, sketchnotes, topics, courses, technologies]);

  // Handle click of a recommendation token
  const handleSelectSearchTerm = (term: string) => {
    setQuery(term);
    saveSearchToHistory(term);
    setSearchFocused(false);
  };

  const toggleTechFilter = (techId: string) => {
    if (techFilter.includes(techId)) {
      setTechFilter(techFilter.filter(id => id !== techId));
    } else {
      setTechFilter([...techFilter, techId]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && query.trim()) {
      saveSearchToHistory(query);
      setSearchFocused(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none animate-in fade-in duration-200" id="advanced-search-deck">
      
      {/* Left Column: Facetted search filter dials (3/12 cols) */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-5 h-fit">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100 text-slate-705">
          <Filter className="w-4 h-4 text-indigo-550" />
          <h4 className="text-xs font-mono font-extrabold uppercase tracking-widest">Faceted Filters</h4>
        </div>

        {/* Difficulty buttons */}
        <div className="space-y-2">
          <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">1. Difficulty Tier</label>
          <div className="flex flex-col gap-1 text-[10.5px]">
            {["All", "Beginner", "Intermediate", "Advanced"].map(lvl => (
              <button
                key={lvl}
                onClick={() => setDiffFilter(lvl)}
                className={`w-full text-left p-2 rounded-lg border font-medium flex items-center justify-between transition ${
                  diffFilter === lvl 
                    ? "bg-indigo-50 text-indigo-755 border-indigo-200 font-bold" 
                    : "hover:bg-slate-50 border-slate-100 text-slate-650"
                }`}
              >
                <span>{lvl === "All" ? "All Levels" : `${lvl} level`}</span>
                {diffFilter === lvl && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Technology checkboxes */}
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">2. Filter by Technology</label>
          <div className="space-y-1.5 max-h-[195px] overflow-y-auto pr-1">
            {technologies.map(tech => {
              const matched = techFilter.includes(tech.id);
              const sketchesUnderTech = sketchnotes.filter(s => {
                const topic = topics.find(t => t.id === s.topicId);
                const course = topic ? courses.find(c => c.id === topic.courseId) : null;
                return course?.technologyId === tech.id;
              });

              return (
                <div
                  key={tech.id}
                  onClick={() => toggleTechFilter(tech.id)}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50/50 hover:bg-slate-50 border border-slate-100 cursor-pointer text-[10.5px] font-light"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <input
                      type="checkbox"
                      checked={matched}
                      onChange={() => {}} // handled by outer click
                      className="w-3 h-3 text-indigo-600 border-slate-300 rounded focus:ring-0 shrink-0"
                    />
                    <span className="truncate font-sans font-medium text-slate-750">{tech.name}</span>
                  </div>
                  <span className="text-[8.5px] text-slate-400 font-mono pr-0.5">({sketchesUnderTech.length})</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* PDF selector attachment */}
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <label className="block text-[8.5px] font-mono font-bold text-slate-500 uppercase">3. Resource Format</label>
          <div
            onClick={() => setHasPdfSelected(!hasPdfSelected)}
            className={`flex items-center justify-between p-2 rounded-lg border cursor-pointer text-[11px] transition ${
              hasPdfSelected ? "bg-indigo-50 border-indigo-200 font-bold text-indigo-750" : "border-slate-100 text-slate-650"
            }`}
          >
            <div className="flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-red-500 shrink-0" />
              <span>Includes PDF study guides</span>
            </div>
            {hasPdfSelected && <Check className="w-3.5 h-3.5 text-indigo-605" />}
          </div>
        </div>

        {/* Reset filter buttons */}
        <button
          onClick={() => {
            setQuery("");
            setTechFilter([]);
            setDiffFilter("All");
            setHasPdfSelected(false);
          }}
          className="w-full text-center p-2 rounded-xl bg-slate-100 hover:bg-slate-150 border text-slate-650 text-[10.5px] font-mono font-bold transition duration-150"
        >
          Reset All Filters
        </button>

      </div>

      {/* Right Column: Dynamic index results area (9/12 cols) */}
      <div className="lg:col-span-9 space-y-4">
        
        {/* Search bar with overlay hints */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm relative">
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)} // delay to allow clicks
              onKeyDown={handleKeyPress}
              placeholder="Search across Technologies, Courses, Topics, Tags, Descriptions, and Sketchnotes..."
              className="w-full rounded-xl border border-slate-250 p-3 pl-9 pr-14 outline-none font-sans text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
            
            {query && (
              <button
                onClick={() => setQuery("")}
                className="absolute right-3 top-3 bg-slate-100 text-slate-400 hover:text-slate-700 hover:bg-slate-200 p-1.5 rounded-lg"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Inline Auto Suggestions HUD (focused drop container) */}
          {searchFocused && (
            <div className="absolute left-4 right-4 top-full bg-white border border-slate-250 rounded-2xl shadow-2xl p-4 mt-2 grid grid-cols-1 md:grid-cols-2 gap-4 z-50 animate-in fade-in duration-100">
              
              {/* Autocomplete Suggestions */}
              {autocompleteSuggestions.length > 0 && (
                <div className="space-y-1.5 border-b md:border-b-0 md:border-r border-slate-100 pb-3 md:pb-0 md:pr-4">
                  <span className="block text-[8px] text-indigo-550 font-mono font-bold uppercase tracking-wider">Autocomplete Hints</span>
                  {autocompleteSuggestions.map((term, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSelectSearchTerm(term)}
                      className="p-2 rounded-lg hover:bg-indigo-50/50 cursor-pointer text-[11px] font-mono text-slate-700 flex items-center justify-between"
                    >
                      <span>{term}</span>
                      <Search className="w-3 h-3 text-indigo-400" />
                    </div>
                  ))}
                </div>
              )}

              {/* History Shelf */}
              <div className="space-y-2">
                <div className="flex justify-between items-center pb-1">
                  <span className="block text-[8px] text-slate-404 font-mono font-bold uppercase tracking-wider text-slate-400">Recent Searches</span>
                  {recentSearches.length > 0 && (
                    <button onClick={handleClearAllHistory} className="text-[8px] text-red-500 hover:underline font-mono">
                      Clear All
                    </button>
                  )}
                </div>

                {recentSearches.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-sans italic p-2">Search history is empty.</p>
                ) : (
                  <div className="space-y-1 max-h-[145px] overflow-y-auto">
                    {recentSearches.map((term, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleSelectSearchTerm(term)}
                        className="p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer text-[10.5px] font-sans font-light text-slate-650 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-1.5 min-w-0 text-slate-600">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{term}</span>
                        </div>
                        <button
                          onClick={(e) => handleClearHistoryItem(term, e)}
                          className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Telemetry popular search indexes (Spans full length at bottom) */}
              {searchMetrics.length > 0 && (
                <div className="col-span-1 md:col-span-2 pt-3 border-t border-slate-100 flex flex-wrap gap-2 items-center text-[10px] font-mono select-none">
                  <span className="text-slate-400 flex items-center gap-1 shrink-0 font-bold text-[8.5px] uppercase">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Popular Searches:</span>
                  </span>
                  
                  {searchMetrics.slice(0, 4).map((m, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectSearchTerm(m.query)}
                      className="bg-indigo-50 hover:bg-indigo-100 text-indigo-755 border border-indigo-100 rounded-lg px-2 py-0.5 text-[9.5px]"
                    >
                      {m.query}
                    </button>
                  ))}
                </div>
              )}

            </div>
          )}
        </div>

        {/* Results Info Counter */}
        <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono px-1">
          <span>Active Facets match results: <strong>{searchResults.length}</strong> diagrams</span>
          {query && (
            <span>Matched term: <span className="text-indigo-600 font-bold">"{query}"</span></span>
          )}
        </div>

        {/* Output list of search result cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {searchResults.length === 0 ? (
            <div className="col-span-3 bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-400 font-mono text-xs space-y-3 shadow-xs">
              <Layers2 className="w-8 h-8 text-slate-350 mx-auto animate-pulse" />
              <p className="font-bold">No sketchnotes found matching search filters.</p>
              <p className="font-sans text-[11px] font-light text-slate-400">
                Try widening your technology checklists or using simpler keywords.
              </p>
            </div>
          ) : (
            searchResults.map(sn => {
              // resolve paths
              const topic = topics.find(t => t.id === sn.topicId);
              const course = topic ? courses.find(c => c.id === topic.courseId) : null;
              const tech = course ? technologies.find(t => t.id === course.technologyId) : null;

              return (
                <div
                  key={sn.id}
                  onClick={() => onOpenSketchnote(sn)}
                  className="group flex flex-col justify-between p-3.5 border border-slate-200 hover:border-indigo-400 rounded-2xl bg-white hover:shadow-md transition cursor-zoom-in overflow-hidden relative"
                >
                  <div className="space-y-3">
                    {/* drawing preview */}
                    <div className="h-28 rounded-xl bg-slate-50 border flex items-center justify-center p-2 relative overflow-hidden select-none shrink-0 border-slate-150">
                      {sn.imageUrl ? (
                        <img src={sn.imageUrl} referrerPolicy="no-referrer" alt={sn.title} className="w-full h-full object-cover rounded-md" />
                      ) : (
                        <Layers className="w-7 h-7 text-indigo-400 opacity-40 animate-pulse" />
                      )}
                      
                      {sn.pdfUrl && (
                        <div className="absolute top-1.5 left-1.5 bg-red-105 border border-red-200 text-red-655 font-mono font-extrabold text-[7.5px] py-0.5 px-1.5 rounded uppercase flex items-center gap-0.5 shadow-sm bg-red-50 text-red-600">
                          <FileText className="w-2.5 h-2.5" />
                          <span>PDF Book</span>
                        </div>
                      )}
                      
                      <div className="absolute top-1.5 right-1.5 bg-white/95 backdrop-blur-xs text-[7px] font-mono font-bold py-0.5 px-1.5 rounded shadow text-indigo-700">
                        {sn.id}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[8px] bg-slate-100 text-slate-500 font-mono py-0.5 px-1.5 rounded uppercase max-w-full truncate block leading-none font-bold">
                        🛣️ {tech?.name} ➔ {topic?.name}
                      </span>
                      <h4 className="text-xs font-extrabold text-slate-850 line-clamp-1 group-hover:text-indigo-650 transition leading-snug tracking-tight">{sn.title}</h4>
                      <p className="text-[10px] text-slate-450 font-sans line-clamp-2 leading-relaxed font-light">{sn.description}</p>
                    </div>

                    {/* hit term highlights indicators */}
                    <div className="flex gap-1 flex-wrap">
                      {sn.tags.slice(0, 3).map((t, idx) => (
                        <span key={idx} className="text-[8.5px] bg-indigo-50/60 text-indigo-755 border border-indigo-100 px-1.5 py-0.5 rounded-md font-mono">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Eye className="w-3 h-3 text-indigo-400" />
                      <span><strong>{sn.views || 0}</strong> views</span>
                    </span>
                    <span className="text-indigo-600 font-bold uppercase tracking-widest text-[8px] group-hover:translate-x-0.5 transition">
                      Launch viewer
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
}
