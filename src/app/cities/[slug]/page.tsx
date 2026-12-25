import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cities, cityBySlug } from "@/content/cities";
import { equipmentBySlug } from "@/content/equipment";
import { glossaryBySlug } from "@/content/glossary";
import { serviceBySlug } from "@/content/services";
import { site } from "@/content/site";
import { Container, Section } from "@/components/container";
import { Crumbs } from "@/components/crumbs";
import { CitiesMap } from "@/components/cities-map";
import { Cta } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbs, cityServiceSchema, faqSchema, graph } from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return cities.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = cityBySlug((await params).slug);
  if (!c) return { robots: { index: false } };
  return {
    title: c.metaTitle,
    description: c.metaDescription,
    alternates: { canonical: `/cities/${c.slug}/` },
    openGraph: {
      type: "article",
      title: `${c.metaTitle} — ${site.name}`,
      description: c.metaDescription,
      url: `${site.url}/cities/${c.slug}/`,
      images: ["/og.png"],
    },
  };
}

export default async function CityDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = cityBySlug((await params).slug);
  if (!c) notFound();
  const service = serviceBySlug("guest-wifi");
  const relatedCities = c.relatedCities.map(cityBySlug).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const relatedEquipment = c.relatedEquipment.map(equipmentBySlug).filter((x): x is NonNullable<typeof x> => Boolean(x));
  const relatedGlossary = c.relatedGlossary.map(glossaryBySlug).filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <>
      <JsonLd
        data={graph(
          cityServiceSchema(c),
          faqSchema(c.faq),
          breadcrumbs([
            { name: "Главная", path: "/" },
            { name: "Города", path: "/cities/" },
            { name: c.name, path: `/cities/${c.slug}/` },
          ]),
        )}
      />
      <Section className="pt-12">
        <Container className="max-w-3xl">
          <div className="text-center">
            <Crumbs
              items={[
                { name: "Главная", path: "/" },
                { name: "Города", path: "/cities/" },
                { name: c.name },
              ]}
            />
            <p className="text-xs font-medium uppercase tracking-wider text-brand">{c.district}</p>
            <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-5xl">{c.h1}</h1>
          </div>

          <dl className="mt-8 grid gap-4 rounded-2xl border bg-card p-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {c.facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{k}</dt>
                <dd className="mt-1 font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>

          <article className="prose-site mt-8">
            <p className="rounded-2xl border bg-card p-5 font-medium text-foreground">{c.answer}</p>

            <div className="not-prose my-8">
              <CitiesMap activeSlug={c.slug} compact />
            </div>

            {c.sections.map((sec) => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {sec.bullets && (
                  <ul>
                    {sec.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {c.faq.length > 0 && (
              <section>
                <h2>Частые вопросы</h2>
                <div className="space-y-4">
                  {c.faq.map((f) => (
                    <details key={f.q} open className="rounded-xl border bg-background p-4">
                      <summary className="cursor-pointer font-semibold text-foreground">{f.q}</summary>
                      <p className="mt-2 text-muted-foreground">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </article>

          {service && (
            <div className="mt-10 rounded-2xl border bg-card p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-brand">Подключение под ключ</p>
              <h2 className="mt-1 text-xl font-semibold">{service.title} {c.nameIn}</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Настроим гостевой Wi-Fi и авторизацию по ПП РФ № 2607 за 2 рабочих дня на вашем оборудовании. Разовый платёж 29 900 ₽ без абонентской платы.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={site.cta.href}
                  data-os-app="mail"
                  data-os-payload={`Wi-Fi для заведений (${c.name})`}
                  className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Подключить Wi-Fi
                </a>
                <Link
                  href={`/services/${service.slug}/`}
                  className="inline-flex h-10 items-center rounded-md border px-5 text-sm font-medium transition-colors hover:bg-accent"
                >
                  Подробнее об услуге →
                </Link>
              </div>
            </div>
          )}

          {relatedEquipment.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Популярное оборудование</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {relatedEquipment.map((eq) => (
                  <li key={eq.slug}>
                    <Link
                      href={`/equipment/${eq.slug}/`}
                      className="block rounded-xl border bg-background p-4 transition-colors hover:border-brand"
                    >
                      <p className="font-medium">{eq.shortName}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{eq.models}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedGlossary.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Полезные термины</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-3">
                {relatedGlossary.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={`/glossary/${t.slug}/`}
                      className="block rounded-xl border bg-background p-4 transition-colors hover:border-brand"
                    >
                      <p className="font-medium">{t.shortTitle}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{t.metaDescription}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedCities.length > 0 && (
            <div className="mt-10">
              <h2 className="text-xl font-semibold">Другие города присутствия</h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-3">
                {relatedCities.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={`/cities/${r.slug}/`}
                      className="block rounded-xl border bg-background p-4 transition-colors hover:border-brand"
                    >
                      <p className="font-medium">{r.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{r.district}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </Section>
      <Cta payload={`Wi-Fi для заведений (${c.name})`} />
    </>
  );
}
