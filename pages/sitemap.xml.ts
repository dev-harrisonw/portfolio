import type { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import projects from "@/data/content/projects";

const ORIGIN = "https://www.harrisonwarburton.com";

const entry = (path: string, lastmod?: Date | null) =>
  `<url><loc>${ORIGIN}${path}</loc>${lastmod ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`;

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const posts = await prisma.post
    .findMany({ where: { published: true }, select: { slug: true, updatedAt: true } })
    .catch(() => []);

  const urls = [
    entry("/"),
    entry("/projects"),
    entry("/hire"),
    entry("/designs"),
    ...projects.filter((p) => !p.noindex).map((p) => entry(`/projects/${p.slug}`)),
    ...(posts.length > 0 ? [entry("/blog"), ...posts.map((p) => entry(`/blog/${p.slug}`, p.updatedAt))] : []),
  ];

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.write(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`);
  res.end();
  return { props: {} };
};

export default function Sitemap() {
  return null;
}
