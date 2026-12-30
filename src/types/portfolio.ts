export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  highlights: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  note: string;
}

export interface ProfileData {
  initials: string;
  name: string;
  subtitle: string;
  tagline: string;
  greeting: string;
  coreSkillsLine: string;
  bio: string;
  avatarPlaceholder: string;
  contact: {
    email: string;
    phone: string;
    location: string;
    linkedin: string;
  };
  skills: SkillGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  shortLabel: string;
  title: string;
  role: string;
  period: string;
  summary: string;
  tags: string[];
  metrics: ProjectMetric[];
  actions: string[];
}
