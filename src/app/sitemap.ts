import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { glossaryTerms } from "@/content/glossary";
import { equipmentVendors } from "@/content/equipment";
import { cities } from "@/content/cities";
import { getPosts } from "@/lib/posts";

export const dynamic = "force-static";

// Новая страница = новая строка здесь. Правила (стандарт AI-Ready сайта, §2 «Индексация»):
// - только страницы, открытые для индексации: noindex-страниц и политики конфиденциальности здесь нет;
// - lastmod — только настоящая дата изменения (у статей — updated/date из frontmatter). Дату сборки не ставим:
//   сайт пересобирается при каждом push, и «всё обновилось сегодня» приучает Google игнорировать lastmod.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  return [
    { url: `${site.url}/`, lastModified: "2026-12-25", priority: 1 },
    { url: `${site.url}/services/`, lastModified: "2026-11-26", priority: 0.9 },
    ...services.map((s) => ({ url: `${site.url}/services/${s.slug}/`, lastModified: "2026-12-25", priority: 0.8 })),
    { url: `${site.url}/cases/`, lastModified: "2026-11-26", priority: 0.8 },
    { url: `${site.url}/about/`, lastModified: "2026-11-26", priority: 0.6 },
    { url: `${site.url}/contacts/`, lastModified: "2026-12-25", priority: 0.6 },
    ...(posts.length ? [{ url: `${site.url}/blog/`, lastModified: posts.map((p) => p.updated ?? p.date).sort().at(-1), priority: 0.7 }] : []),
    ...posts.map((p) => ({ url: `${site.url}/blog/${p.slug}/`, lastModified: p.updated ?? p.date, priority: 0.7 })),
    { url: `${site.url}/glossary/`, lastModified: glossaryTerms.map((t) => t.updated).sort().at(-1), priority: 0.7 },
    ...glossaryTerms.map((t) => ({ url: `${site.url}/glossary/${t.slug}/`, lastModified: t.updated, priority: 0.6 })),
    { url: `${site.url}/equipment/`, lastModified: equipmentVendors.map((v) => v.updated).sort().at(-1), priority: 0.7 },
    ...equipmentVendors.map((v) => ({ url: `${site.url}/equipment/${v.slug}/`, lastModified: v.updated, priority: 0.6 })),
    { url: `${site.url}/cities/`, lastModified: cities.map((c) => c.updated).sort().at(-1), priority: 0.7 },
    ...cities.map((c) => ({ url: `${site.url}/cities/${c.slug}/`, lastModified: c.updated, priority: 0.6 })),
  ];
}
