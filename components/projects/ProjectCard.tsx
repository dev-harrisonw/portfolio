import React from "react";
import Image from "next/image";
import { kebabCase } from "@/utils/utils";
import Link from "next/link";
import { Project } from "types";
import ProjectImage from "./ProjectImage";
import { motion } from "framer-motion";
import { fadeUp } from "@/utils/motion";
import { isDeprecated, primaryLink } from "@/utils/projectLinks";

function ProjectCard({ project }: { project: Project }) {
  const href = `/projects/${project.slug}`;
  const deprecated = isDeprecated(project);
  const site = primaryLink(project);

  const card = (
    <div className="max-w-sm mx-auto flex flex-col items-stretch md:justify-center">
      <Link
        href={href}
        className="group w-full relative rounded-xl border-fun-gray border p-2 transition hover:-translate-y-1 hover:border-fun-pink will-change-projectCard">

        <ProjectImage project={project} />
        {deprecated && (
          <span className="absolute left-4 top-4 z-20 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
            No longer maintained by me
          </span>
        )}
      </Link>
      <div className="w-full mt-5">
        <div className="flex items-center justify-between gap-3">
          <Link href={href} className="min-w-0">
            <h3 className="text-lg font-bold leading-snug">{project.title}</h3>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            {site && (
              <a
                href={site.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex p-1"
                title={`${site.label}: ${project.title}`}
                aria-label={`${site.label} for ${project.title} (opens in a new tab)`}
              >
                <Image src="/static/icons/external-link.svg" width={16} height={16} alt="" />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex p-1"
                title={`${project.title} on GitHub`}
                aria-label={`${project.title} on GitHub (opens in a new tab)`}
              >
                <Image src="/static/icons/github.svg" width={16} height={16} alt="" />
              </a>
            )}
          </div>
        </div>
        <p className="text-fun-gray text-left text-sm">{project.desc}</p>
        <ul className="flex flex-wrap items-center mt-2 -ml-2 list-none">
          {project.tags.map((tag) => {
            return (
              <li key={tag}>
                <Link href={`/projects/tag/${kebabCase(tag)}`}>
                  <div className="m-1 rounded-lg text-sm bg-fun-pink-dark py-1 px-2 cursor-pointer hover:opacity-75">
                    {tag}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  // Fade in on load, not on scroll: a scroll-triggered reveal left cards blank when the scroll event came
  // late (fast scrolling, some mobile browsers, full-page screenshots).
  return (
    <motion.div variants={fadeUp} initial="hidden" animate="show">
      {card}
    </motion.div>
  );
}

export default ProjectCard;
