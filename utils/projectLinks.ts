import type { Project } from "types";

export type ProjectLink = { href: string; label: string; kind: "live" | "preview" | "current" };

/**
 * Where "view site" should go. A maintained project links to the live site. A deprecated one prefers my
 * hosted preview of the original build, and only falls back to the live site labelled as "current site",
 * since it may have been changed by whoever runs it now.
 */
export function primaryLink(project: Project): ProjectLink | null {
  if (project.status !== "deprecated") {
    return project.link ? { href: project.link, label: "Live site", kind: "live" } : null;
  }
  if (project.preview) return { href: project.preview, label: "Original build", kind: "preview" };
  if (project.link) return { href: project.link, label: "Current site", kind: "current" };
  return null;
}

export const isDeprecated = (project: Project) => project.status === "deprecated";
