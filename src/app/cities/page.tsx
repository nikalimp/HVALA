import type { Metadata } from "next";
import Link from "next/link";
import { cities } from "@/content/cities";
import { site } from "@/content/site";
import { Container, Section } from "@/components/container";
import { Bitmap } from "@/components/bitmap";
import { CitiesMap } from "@/components/cities-map";
import { Cta } from "@/components/cta";
import { JsonLd } from "@/components/json-ld";
import { citiesListSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Гостевой Wi-Fi в городах России — подключение",
  description:
    "Подключаем гостевой Wi-Fi HVALA с авторизацией по ПП РФ № 2607 в Екатеринбурге, Москве, Санкт-Петербурге, Челябинске и Сочи за 2 рабочих дня. От 29 900 ₽.",
  alternates: { canonical: "/cities/" },
};

export default function CitiesPage() {
  return (
    <>
      <JsonLd data={graph(citiesListSchema(cities))} />
      <Section className="relative isolate overflow-hidden pt-12">
        <Bitmap variant="ripple" alpha={0.2} density={0.45} className="[mask-image:linear-gradient(to_top,black_10%,transparent_90%)]" />
        <Container className="max-w-3xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Гостевой Wi-Fi в городах России</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            {site.name} работает более чем в 25 городах России и обслуживает свыше 2 000 заведений. Подключаем гостевой Wi-Fi с авторизацией по номеру телефона согласно ПП РФ № 2607 за 2 рабочих дня — на вашем действующем провайдере и роутере. Выберите город на карте или в списке ниже, чтобы узнать условия запуска и особенности настройки.
          </p>
        </Container>

        <Container className="mt-12">
          <CitiesMap />
        </Container>

        <Container className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">Ключевые города присутствия</h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((c) => (
              <li key={c.slug} className="flex">
                <Link
                  href={`/cities/${c.slug}/`}
                  className="group flex w-full flex-col rounded-2xl border bg-background p-5 transition-colors hover:border-brand"
                >
                  <p className="text-xs font-medium uppercase tracking-wider text-brand">{c.district}</p>
                  <h3 className="mt-1 text-lg font-semibold leading-snug group-hover:text-brand">{c.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{c.answer}</p>
                  <span className="mt-auto pt-4 text-sm font-medium text-brand">Условия в городе →</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>

        <Container className="mt-12 max-w-3xl">
          <div className="rounded-2xl border bg-card p-6 text-sm leading-relaxed text-muted-foreground">
            <h2 className="text-lg font-semibold text-foreground">Как подключить заведение в любом городе РФ</h2>
            <p className="mt-2">
              Настройка HVALA проходит удалённо и не зависит от часового пояса. Вы присылаете модель роутера (MikroTik, Ubiquiti UniFi, Cisco, TP-Link Omada, Ruckus, Grandstream, Keenetic или другого совместимого вендора), инженер настраивает гостевую сеть и страницу авторизации, а заведение получает личный кабинет с базой гостей и круглосуточную техподдержку.
            </p>
            <p className="mt-3">
              Стоимость одинакова для всех регионов: разовый платёж 29 900 ₽ без абонентской платы или годовая подписка 29 900 ₽ в год без сторонней рекламы. Для выставок, конференций и фестивалей действует тариф Event — 39 900 ₽.
            </p>
          </div>
        </Container>
      </Section>
      <Cta />
    </>
  );
}
