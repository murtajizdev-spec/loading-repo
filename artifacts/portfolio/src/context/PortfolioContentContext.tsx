import { createContext, useContext, useEffect, useState } from "react";
import staticSiteConfig from "@/content/siteConfig.json";
import staticAbout from "@/content/about.json";
import staticSkills from "@/content/skills.json";
import staticProjects from "@/content/projects.json";
import staticSocials from "@/content/socials.json";
import staticExperience from "@/content/experience.json";
import staticServices from "@/content/services.json";

export interface SiteConfig {
  name: string;
  title: string;
  roles: string[];
  tagline: string;
  email: string;
}
export interface AboutData {
  bio: string;
  stats: { years: number; projects: number; clients: number };
}
export interface SkillCategory { category: string; items: string[] }
export interface Project { id: string; title: string; description: string; tech: string[]; github: string; live: string }
export interface Socials { github: string; linkedin: string; twitter: string; email: string }
export interface Experience {
  id: string; company: string; role: string; period: string; description: string; achievements: string[];
}
export interface Service { id: string; title: string; description: string; icon: string }

export interface PortfolioContent {
  siteConfig: SiteConfig;
  about: AboutData;
  skills: SkillCategory[];
  projects: Project[];
  socials: Socials;
  experience: Experience[];
  services: Service[];
}

const DEFAULT: PortfolioContent = {
  siteConfig: staticSiteConfig as SiteConfig,
  about: staticAbout as AboutData,
  skills: staticSkills as SkillCategory[],
  projects: staticProjects as Project[],
  socials: staticSocials as Socials,
  experience: staticExperience as Experience[],
  services: staticServices as Service[],
};

const PortfolioContentContext = createContext<PortfolioContent>(DEFAULT);

export function PortfolioContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<PortfolioContent>(DEFAULT);

  useEffect(() => {
    fetch("/api/portfolio/content")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setContent({
          siteConfig: data.siteConfig ?? DEFAULT.siteConfig,
          about: data.about ?? DEFAULT.about,
          skills: data.skills?.length ? data.skills : DEFAULT.skills,
          projects: data.projects?.length ? data.projects : DEFAULT.projects,
          socials: data.socials ?? DEFAULT.socials,
          experience: data.experience?.length ? data.experience : DEFAULT.experience,
          services: data.services?.length ? data.services : DEFAULT.services,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <PortfolioContentContext.Provider value={content}>
      {children}
    </PortfolioContentContext.Provider>
  );
}

export function usePortfolioContent() {
  return useContext(PortfolioContentContext);
}
