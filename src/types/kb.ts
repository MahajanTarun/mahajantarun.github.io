export interface ProfileInfo {
  name: string;
  handle: string;
  headline: string;
  tagline: string;
  bio: string;
  location: string;
  email: string;
  phone?: string;
  linkedin?: string;
  companyName?: string;
  companyWebsite?: string;
  companyLinkedin?: string;
  website: string;
  github: string;
  resumeUrl: string;
  avatarUrl: string;
  availability: string;
  highlights: string[];
}

export interface EducationEntry {
  id: string;
  institution: string;
  degree: string;
  field: string;
  period: string;
  location: string;
  score?: string;
  notes: string[];
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  tech: string[];
  website?: string;
  linkedin?: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  proficiency?: number;
  items: string[];
  description?: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  year: string;
  category: "AI & Agents" | "Systems & Tools" | "Web & Mobile" | "Hardware & IoT" | "Computer Vision";
  featured?: boolean;
  summary: string;
  details: string[];
  tech: string[];
  repoUrl?: string;
  demoUrl?: string;
  aliases: string[];
}

export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  period: string;
  description?: string;
}

export interface CustomQAEntry {
  id: string;
  topic: string;
  questions: string[];
  keywords: string[];
  answer: string;
  followUps?: string[];
}

export interface TarunKnowledgeBase {
  version: string;
  lastUpdated: string;
  profile: ProfileInfo;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  skills: SkillGroup[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  customQA: CustomQAEntry[];
  synonyms: Record<string, string[]>;
  suggestedPrompts: string[];
}
