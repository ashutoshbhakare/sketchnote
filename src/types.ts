export interface Technology {
  id: string;
  name: string;
  description: string;
  logoSlug: string; // e.g. "linux", "aws", "kubernetes", "docker" to resolve beautiful vector panels
  featured?: boolean;
}

export interface Course {
  id: string;
  name: string;
  description: string;
  technologyId: string; // Parent Technology link
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  featured?: boolean;
}

export interface Topic {
  id: string;
  name: string;
  description: string;
  courseId: string; // Parent Course link
}

export interface Sketchnote {
  id: string;
  title: string;
  description: string;
  topicId: string; // Parent Topic link
  imageUrl: string | null;
  thumbnailUrl?: string | null;
  pdfUrl?: string | null;
  additionalFiles?: string[]; // Multiple resources
  tags: string[];
  keywords: string[];
  views: number;
  downloads: number;
  date: string;
}

export interface SearchMetric {
  query: string;
  count: number;
  timestamp: string;
}

export interface UserActivity {
  id: string;
  username: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface DBState {
  technologies: Technology[];
  courses: Course[];
  topics: Topic[];
  sketchnotes: Sketchnote[];
  searchMetrics?: SearchMetric[];
  userActivities?: UserActivity[];
}
