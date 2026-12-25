// JSON-LD по стандарту AI-Ready сайта, §5. Один @graph на страницу, сущности связаны через @id.
import { site } from "@/content/site";
import type { Faq, Service } from "@/content/services";
import type { GlossaryTerm } from "@/content/glossary";
import type { EquipmentVendor } from "@/content/equipment";
import type { CityPage } from "@/content/cities";

export const orgId = `${site.url}/#org`;
export const websiteId = `${site.url}/#website`;
export const personId = `${site.url}/#person`;

const c = site.contacts;

export const orgSchema: Record<string, unknown> = {
  "@type": site.orgType,
  "@id": orgId,
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  description: site.description,
  foundingDate: String(site.foundingYear),
  areaServed: site.areaServed,
  ...(site.sameAs.length && { sameAs: site.sameAs }),
  ...(c.phone && { telephone: c.phone }),
  ...(c.email && { email: c.email }),
  ...(c.address.street && {
    address: { "@type": "PostalAddress", streetAddress: c.address.street, addressLocality: c.address.city, addressRegion: c.address.region, postalCode: c.address.postalCode, addressCountry: c.address.country },
  }),
  ...(c.geo && { geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng } }),
  ...(c.openingHours.length && {
    openingHoursSpecification: c.openingHours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
  }),
  ...(site.person && { founder: { "@id": personId } }),
};

export const personSchema: Record<string, unknown> | null = site.person && {
  "@type": "Person",
  "@id": personId,
  name: site.person.name,
  jobTitle: site.person.jobTitle,
  description: site.person.description,
  worksFor: { "@id": orgId },
  url: `${site.url}/about/`,
  ...(site.person.sameAs.length && { sameAs: site.person.sameAs }),
};

export const websiteSchema = { "@type": "WebSite", "@id": websiteId, url: site.url, name: site.name, inLanguage: "ru-RU", publisher: { "@id": orgId } };

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${site.url}${it.path}` })),
  };
}

export function faqSchema(faq: Faq[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function serviceSchema(s: Service) {
  return {
    "@type": "Service",
    name: s.title,
    serviceType: s.h1,
    description: s.answer,
    url: `${site.url}/services/${s.slug}/`,
    provider: { "@id": orgId },
    areaServed: site.areaServed,
    offers: s.prices.map((p) => ({
      "@type": "Offer",
      name: p.name,
      description: [p.value, p.note].filter(Boolean).join(". "),
      priceCurrency: "RUB",
      ...(p.amount ? { price: String(p.amount) } : {}),
    })),
  };
}

export function articleSchema(p: { slug: string; title: string; description: string; date: string; updated?: string }) {
  return {
    "@type": "BlogPosting",
    headline: p.title,
    description: p.description,
    url: `${site.url}/blog/${p.slug}/`,
    datePublished: p.date,
    dateModified: p.updated ?? p.date,
    inLanguage: "ru-RU",
    author: site.person ? { "@id": personId } : { "@id": orgId },
    publisher: { "@id": orgId },
    mainEntityOfPage: `${site.url}/blog/${p.slug}/`,
  };
}

export function definedTermSetSchema(terms: GlossaryTerm[]) {
  return {
    "@type": "DefinedTermSet",
    "@id": `${site.url}/glossary/#termset`,
    name: `Глоссарий гостевого Wi-Fi — ${site.name}`,
    url: `${site.url}/glossary/`,
    inLanguage: "ru-RU",
    hasDefinedTerm: terms.map((t) => ({
      "@type": "DefinedTerm",
      name: t.term,
      description: t.answer,
      url: `${site.url}/glossary/${t.slug}/`,
    })),
  };
}

export function definedTermSchema(t: GlossaryTerm) {
  return {
    "@type": "DefinedTerm",
    name: t.term,
    description: t.answer,
    url: `${site.url}/glossary/${t.slug}/`,
    inDefinedTermSet: `${site.url}/glossary/#termset`,
    inLanguage: "ru-RU",
  };
}

export function equipmentListSchema(vendors: EquipmentVendor[]) {
  return {
    "@type": "ItemList",
    "@id": `${site.url}/equipment/#list`,
    name: `Совместимое оборудование для гостевого Wi-Fi — ${site.name}`,
    url: `${site.url}/equipment/`,
    itemListElement: vendors.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: v.name,
      url: `${site.url}/equipment/${v.slug}/`,
    })),
  };
}

export function equipmentSchema(v: EquipmentVendor) {
  return {
    "@type": "TechArticle",
    headline: v.name,
    description: v.metaDescription,
    url: `${site.url}/equipment/${v.slug}/`,
    dateModified: v.updated,
    inLanguage: "ru-RU",
    author: { "@id": orgId },
    publisher: { "@id": orgId },
    mainEntityOfPage: `${site.url}/equipment/${v.slug}/`,
  };
}

export function citiesListSchema(list: CityPage[]) {
  return {
    "@type": "ItemList",
    "@id": `${site.url}/cities/#list`,
    name: `Гостевой Wi-Fi в городах России — ${site.name}`,
    url: `${site.url}/cities/`,
    itemListElement: list.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.h1,
      url: `${site.url}/cities/${c.slug}/`,
    })),
  };
}

export function cityServiceSchema(c: CityPage) {
  return {
    "@type": "Service",
    name: c.h1,
    serviceType: "Подключение гостевого Wi-Fi с авторизацией",
    description: c.answer,
    url: `${site.url}/cities/${c.slug}/`,
    provider: { "@id": orgId },
    areaServed: {
      "@type": "City",
      name: c.name,
      address: {
        "@type": "PostalAddress",
        addressLocality: c.name,
        addressRegion: c.region,
        addressCountry: "RU",
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: c.geo.lat,
        longitude: c.geo.lon,
      },
    },
    offers: [
      {
        "@type": "Offer",
        name: "Разовый платёж без абонентской платы",
        price: "29900",
        priceCurrency: "RUB",
      },
      {
        "@type": "Offer",
        name: "Годовая подписка без сторонней рекламы",
        price: "29900",
        priceCurrency: "RUB",
      },
    ],
  };
}

export function graph(...nodes: (Record<string, unknown> | null | false | undefined)[]) {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}
