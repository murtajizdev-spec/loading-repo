export interface SiteConfig {
  name: string;
  title: string;
  roles: string[];
  tagline: string;
  email: string;
  meta: {
    description: string;
    keywords: string;
  };
}

export interface AboutData {
  bio: string;
  stats: {
    years: number;
    projects: number;
    clients: number;
  };
  avatarPlaceholder: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tech: string[];
  github: string;
  live: string;
  image: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  achievements: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  text: string;
  avatar: string;
}

export interface Socials {
  github: string;
  linkedin: string;
  twitter: string;
  email: string;
}
