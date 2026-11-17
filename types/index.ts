export type ProjectStatus = "active" | "deprecated";

export type ProjectShot = {
  src: string;
  label: string;
  caption?: string;
};

export type ProjectSurface = {
  name: string;
  detail: string;
};

export type Project = {
  id: number;
  title: string;
  slug: string;
  desc: string;
  overview: string;
  img: string;
  link?: string;
  github?: string;
  githubRepo?: string;
  tags: string[];
  status: ProjectStatus;
  /** Shown on deprecated projects, e.g. who maintains the site now. */
  statusNote?: string;
  /**
   * A copy of the original build that I host (e.g. on Plesk). Deprecated projects link here instead of
   * the live site, because the live site may no longer reflect my work.
   */
  preview?: string;
  featured?: boolean;
  year?: number;
  liveScreenshot?: boolean;
  noindex?: boolean;
  highlights?: string[];
  dashboards?: ProjectShot[];
  gallery?: ProjectShot[];
  surfaces?: ProjectSurface[];
};
