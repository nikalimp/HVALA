import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/site";
import { Container, Section } from "@/components/container";
import { Button } from "@/components/ui/button";
import { Bitmap } from "@/components/bitmap";
import { JsonLd } from "@/components/json-ld";
import { graph, orgId } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Контакты: телефон, почта, Telegram и поддержка", // бренд добавит шаблон title из layout
  description: `Контакты ${site.name}: телефон 8 800 234-11-66, почта sales@hvalacloud.ru, менеджер и техподдержка в Telegram. Подключение гостевого Wi-Fi за 2 дня.`,
  alternates: { canonical: "/contacts/" },
};

export default function Contacts() {
  const c = site.contacts;
  const rows = [
    c.phone && { label: "Телефон", value: c.phoneDisplay || c.phone, href: `tel:${c.phone}` },
    c.email && { label: "Почта", value: c.email, href: `mailto:${c.email}` },
    c.telegram && { label: "Менеджер в Telegram", value: c.telegram.replace("https://t.me/", "@"), href: c.telegram },
    c.support && { label: "Техподдержка", value: c.support.replace("https://t.me/", "@"), href: c.support },
    c.whatsapp && { label: "WhatsApp", value: "Написать в WhatsApp", href: c.whatsapp },
    c.address.street && { label: "Адрес", value: [c.address.postalCode, c.address.city, c.address.street].filter(Boolean).join(", ") },
    c.hours && { label: "Часы работы", value: c.hours },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <>
      <JsonLd data={graph({ "@type": "ContactPage", about: { "@id": orgId } })} />
      <Section className="relative isolate overflow-hidden pt-12">
        <Bitmap variant="ripple" alpha={0.2} density={0.45} className="[mask-image:linear-gradient(to_top,black_10%,transparent_90%)]" />
        <Container className="max-w-3xl">
          <h1 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">Контакты</h1>
          <p className="mt-4 text-center text-base leading-relaxed text-muted-foreground">
            Свяжитесь с командой {site.name}, чтобы подключить гостевой Wi-Fi с авторизацией по ПП РФ № 2607, проверить совместимость роутера или заказать Wi-Fi для мероприятия. Подключаем заведения более чем в 25 городах России удалённо за 2 рабочих дня.
          </p>
          <dl className="mt-8 divide-y border-y">
            {rows.length === 0 && <p className="py-4 text-muted-foreground">TODO(клиент): контакты в src/content/site.ts</p>}
            {rows.map((r) => (
              <div key={r.label} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted-foreground">{r.label}</dt>
                <dd>{r.href ? <a href={r.href} className="underline underline-offset-4">{r.value}</a> : r.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex justify-center"><Button asChild size="lg" className="h-12 px-8 text-base"><a href={site.cta.href} data-os-app="mail">{site.cta.label}</a></Button></div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="text-base font-semibold">Новое подключение и тарифы</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Напишите менеджеру в Telegram или на почту {c.email}. Укажите город, формат заведения и модель роутера — проверим совместимость и подготовим страницу входа. Разовый платёж 29 900 ₽ без абонплаты или годовая подписка 29 900 ₽ в год.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <h2 className="text-base font-semibold">Поддержка действующих клиентов</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Инженеры техподдержки отвечают в Telegram {c.support.replace("https://t.me/", "@")}. Помогаем при смене роутера, смене провайдера, обновлении дизайна портала и настройке лимитов скорости. Работаем ежедневно и сопровождаем все подключённые площадки по всей России.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-2xl border bg-background p-5">
            <h2 className="text-base font-semibold">Полезные разделы перед заявкой</h2>
            <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <li><Link href="/services/guest-wifi/" className="text-brand hover:underline">Гостевой Wi-Fi для заведений →</Link></li>
              <li><Link href="/services/event-wifi/" className="text-brand hover:underline">Wi-Fi на мероприятия (Event) →</Link></li>
              <li><Link href="/equipment/" className="text-brand hover:underline">Совместимое оборудование (12 вендоров) →</Link></li>
              <li><Link href="/cities/" className="text-brand hover:underline">Города присутствия в РФ →</Link></li>
              <li><Link href="/glossary/pp-2607/" className="text-brand hover:underline">Требования ПП РФ № 2607 →</Link></li>
              <li><Link href="/cases/" className="text-brand hover:underline">Кейсы заведений →</Link></li>
            </ul>
          </div>

          <p className="mt-10 text-center text-sm text-muted-foreground">{site.legalName} · ИНН {site.legal.inn} · ОГРН {site.legal.ogrn} · г. {c.address.city}</p>
        </Container>
      </Section>
    </>
  );
}
