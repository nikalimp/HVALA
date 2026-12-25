import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { formatDate, getPost, getPosts, type Post } from "@/lib/posts";
import { site } from "@/content/site";
import { Container, Section } from "@/components/container";
import { Crumbs } from "@/components/crumbs";
import { Cta } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { articleSchema, breadcrumbs, graph } from "@/lib/schema";
import { BlogCover, Infographic } from "@/components/blog-art";
import type { Components } from "react-markdown";

function getRelatedPosts(current: Post, all: Post[], limit = 4): Post[] {
  const idx = all.findIndex((item) => item.slug === current.slug);
  const others = all.filter((item) => item.slug !== current.slug);
  if (others.length <= limit) return others;

  const sameRubric = current.rubric ? others.filter((item) => item.rubric === current.rubric) : [];
  const picked: Post[] = [];
  const add = (post: Post | undefined) => {
    if (post && post.slug !== current.slug && !picked.some((x) => x.slug === post.slug)) picked.push(post);
  };

  // Гарантируем циклических соседей, чтобы ни одна статья не оставалась без входящих ссылок
  if (idx >= 0) {
    add(all[(idx + 1) % all.length]);
    add(all[(idx - 1 + all.length) % all.length]);
  }
  for (const post of sameRubric) {
    if (picked.length >= limit) break;
    add(post);
  }
  for (let step = 2; picked.length < limit && step < all.length; step++) {
    add(all[(idx + step) % all.length]);
  }
  return picked.slice(0, limit);
}

// Картинка /infographic/<id> в markdown — векторная инфографика из components/blog-art.tsx
const md: Components = {
  p: ({ node, children }) => {
    const only = node?.children.length === 1 && node.children[0].type === "element" && node.children[0].tagName === "img";
    return only ? <>{children}</> : <p>{children}</p>;
  },
  img: ({ src, alt }) => {
    const s = typeof src === "string" ? src : "";
    if (s.startsWith("/infographic/")) return <Infographic id={s.slice(13)} alt={alt ?? ""} />;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={s} alt={alt ?? ""} loading="lazy" className="rounded-xl" />;
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  const posts = getPosts();
  // Next.js со статическим экспортом требует хотя бы один путь — заглушка не попадает в sitemap
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return { robots: { index: false } };
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/blog/${p.slug}/` },
    openGraph: { type: "article", title: p.title, description: p.description, url: `${site.url}/blog/${p.slug}/`, publishedTime: p.date, modifiedTime: p.updated ?? p.date, images: ["/og.png"] },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const allPosts = getPosts();
  const p = allPosts.find((item) => item.slug === slug);
  if (!p) notFound();
  const relatedPosts = getRelatedPosts(p, allPosts, 4);
  const isEvent = p.slug.includes("event");
  return (
    <>
      <JsonLd data={graph(articleSchema(p), breadcrumbs([{ name: "Главная", path: "/" }, { name: "Блог", path: "/blog/" }, { name: p.title, path: `/blog/${p.slug}/` }]))} />
      <Section className="pt-12">
        <Container className="max-w-3xl">
          <div className="text-center">
          <Crumbs items={[{ name: "Главная", path: "/" }, { name: "Блог", path: "/blog/" }, { name: p.title }]} />
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl">{p.title}</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            {site.person ? site.person.name : site.name} · <time dateTime={p.date}>{formatDate(p.date)}</time>
            {p.updated && p.updated !== p.date && <> · обновлено <time dateTime={p.updated}>{formatDate(p.updated)}</time></>}
          </p>
          </div>
          {p.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.cover} alt={p.coverAlt ?? p.title} className="mt-8 aspect-video w-full rounded-2xl border object-cover" />
          ) : (
            <BlogCover slug={p.slug} className="mt-8" />
          )}
          <article className="prose-site mt-10">
            <Markdown remarkPlugins={[remarkGfm]} components={md}>{p.body}</Markdown>
          </article>

          <div className="mt-12 rounded-2xl border bg-card p-6">
            <p className="text-xs font-medium uppercase tracking-wider text-brand">Подключение под ключ</p>
            <h2 className="mt-1 text-xl font-semibold">
              {isEvent ? "Wi-Fi на конференцию, выставку или фестиваль" : "Гостевой Wi-Fi HVALA с авторизацией по ПП РФ № 2607"}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {isEvent
                ? "Развернём временную гостевую сеть с авторизацией по закону, брендированным порталом и инженером на площадке. Тариф Event — 39 900 ₽."
                : "Настроим Captive Portal, Walled Garden и изоляцию гостевой сети на вашем роутере за 2 рабочих дня. Разовый платёж 29 900 ₽ без абонплаты."}
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              <Link href={isEvent ? "/services/event-wifi/" : "/services/guest-wifi/"} className="font-medium text-brand hover:underline">
                Подробнее об услуге →
              </Link>
              <Link href="/equipment/" className="text-muted-foreground hover:text-foreground hover:underline">
                Совместимое оборудование
              </Link>
              <Link href="/glossary/" className="text-muted-foreground hover:text-foreground hover:underline">
                Глоссарий Wi-Fi
              </Link>
              <Link href="/cities/" className="text-muted-foreground hover:text-foreground hover:underline">
                Города присутствия
              </Link>
            </div>
          </div>

          {relatedPosts.length > 0 && (
            <div className="mt-12">
              <h2 className="text-xl font-semibold">Читайте также</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {relatedPosts.map((rp) => (
                  <li key={rp.slug}>
                    <Link
                      href={`/blog/${rp.slug}/`}
                      className="block h-full rounded-xl border bg-background p-4 transition-colors hover:border-brand"
                    >
                      <p className="font-medium leading-snug">{rp.title}</p>
                      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{rp.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>
      <Cta />
    </>
  );
}
