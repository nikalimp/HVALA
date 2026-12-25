"use client";

import { useState } from "react";
import Link from "next/link";
import { cities } from "@/content/cities";
import { cn } from "@/lib/utils";

// Схематическая карта городов присутствия HVALA (равнопромежуточная проекция с поправкой cos(φ)).
// Полностью на SVG и CSS-токенах без внешних скриптов и карт, блокируемых в РФ.
const WIDTH = 960;
const HEIGHT = 480;
const LAT_MIN = 41.5;
const LAT_MAX = 62.5;
const LON_MIN = 27.0;
const LON_MAX = 71.0;
const COS = Math.cos((((LAT_MIN + LAT_MAX) / 2) * Math.PI) / 180);

function project(lat: number, lon: number) {
  const padX = 64;
  const padY = 48;
  const usableW = WIDTH - padX * 2;
  const usableH = HEIGHT - padY * 2;
  const spanX = (LON_MAX - LON_MIN) * COS;
  const spanY = LAT_MAX - LAT_MIN;
  const scale = Math.min(usableW / spanX, usableH / spanY);
  const drawW = spanX * scale;
  const drawH = spanY * scale;
  const offsetX = (WIDTH - drawW) / 2;
  const offsetY = (HEIGHT - drawH) / 2;
  const x = offsetX + (lon - LON_MIN) * COS * scale;
  const y = offsetY + (LAT_MAX - lat) * scale;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

const points = cities.map((c) => ({
  ...c,
  ...project(c.geo.lat, c.geo.lon),
}));

const hqPoint = points.find((p) => p.hq) ?? points[0];

const latLines = [45, 50, 55, 60];
const lonLines = [30, 40, 50, 60];

export function CitiesMap({ activeSlug, compact = false }: { activeSlug?: string; compact?: boolean }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const focusSlug = hovered ?? activeSlug ?? null;

  return (
    <div className={cn("grid gap-8", !compact && "lg:grid-cols-[1.4fr_1fr] lg:items-start")}>
      <figure className="overflow-hidden rounded-2xl border bg-card p-4 sm:p-5">
        <figcaption className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-medium uppercase tracking-wider">География присутствия HVALA</span>
          <span>25+ городов РФ · {cities.length} ключевых направлений</span>
        </figcaption>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Карта городов присутствия HVALA: ${cities.map((c) => c.name).join(", ")}`}
          className="h-auto w-full rounded-xl bg-muted/35"
          onMouseLeave={() => setHovered(null)}
        >
          {/* Координатная сетка */}
          <g className="stroke-border" strokeWidth={1} strokeDasharray="3 5">
            {latLines.map((lat) => {
              const p1 = project(lat, LON_MIN);
              const p2 = project(lat, LON_MAX);
              return <line key={`lat-${lat}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />;
            })}
            {lonLines.map((lon) => {
              const p1 = project(LAT_MIN, lon);
              const p2 = project(LAT_MAX, lon);
              return <line key={`lon-${lon}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />;
            })}
          </g>

          {/* Подписи параллелей и меридианов */}
          <g className="fill-muted-foreground text-[11px]">
            {latLines.map((lat) => {
              const p = project(lat, LON_MIN);
              return <text key={`ll-${lat}`} x={p.x + 4} y={p.y - 4}>{lat}° N</text>;
            })}
            {lonLines.map((lon) => {
              const p = project(LAT_MIN, lon);
              return <text key={`ln-${lon}`} x={p.x + 4} y={p.y - 6}>{lon}° E</text>;
            })}
          </g>

          {/* Линии связи от штаб-квартиры в Екатеринбурге */}
          <g className="stroke-brand/30" strokeWidth={1.5} strokeDasharray="4 4">
            {points
              .filter((p) => p.slug !== hqPoint.slug)
              .map((p) => (
                <line key={`link-${p.slug}`} x1={hqPoint.x} y1={hqPoint.y} x2={p.x} y2={p.y} />
              ))}
          </g>

          {/* Точки городов */}
          {points.map((p) => {
            const isHighlighted = focusSlug === p.slug;
            const isDimmed = focusSlug !== null && focusSlug !== p.slug;
            const offsets: Record<string, { dx: number; dy: number; anchor: "start" | "middle" | "end" }> = {
              moscow: { dx: -12, dy: 5, anchor: "end" },
              "nizhny-novgorod": { dx: 0, dy: -14, anchor: "middle" },
              kazan: { dx: 12, dy: 16, anchor: "start" },
              ufa: { dx: -12, dy: 16, anchor: "end" },
              ekaterinburg: { dx: 0, dy: -15, anchor: "middle" },
              chelyabinsk: { dx: 12, dy: 18, anchor: "start" },
              tyumen: { dx: 12, dy: 5, anchor: "start" },
              krasnodar: { dx: 12, dy: -8, anchor: "start" },
              sochi: { dx: 12, dy: 14, anchor: "start" },
            };
            const off = offsets[p.slug] ?? { dx: 14, dy: 5, anchor: "start" as const };
            const labelX = p.x + off.dx;
            const labelAnchor = off.anchor;
            const labelY = p.y + off.dy;
            return (
              <Link
                key={p.slug}
                href={`/cities/${p.slug}/`}
                aria-label={`${p.name} — гостевой Wi-Fi HVALA`}
                onMouseEnter={() => setHovered(p.slug)}
                onFocus={() => setHovered(p.slug)}
                onBlur={() => setHovered(null)}
              >
                <circle cx={p.x} cy={p.y} r={22} fill="transparent" />
                {(p.hq || isHighlighted) && (
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHighlighted ? 16 : 13}
                    fill="none"
                    className="stroke-brand transition-all"
                    strokeWidth={1.5}
                    opacity={isDimmed ? 0.25 : 0.75}
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHighlighted || p.hq ? 7 : 5.5}
                  className={cn(
                    "transition-all",
                    p.hq || isHighlighted ? "fill-brand" : "fill-foreground",
                    isDimmed && "opacity-35",
                  )}
                />
                <text
                  x={labelX}
                  y={labelY}
                  textAnchor={labelAnchor}
                  className={cn(
                    "fill-foreground text-[14px] font-medium transition-opacity",
                    isDimmed && "opacity-45",
                  )}
                >
                  {p.name}
                </text>
              </Link>
            );
          })}
        </svg>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block size-2.5 rounded-full bg-brand" aria-hidden />
            Основной офис (Екатеринбург) / выбранный город
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="inline-block size-2.5 rounded-full bg-foreground" aria-hidden />
            Город присутствия с подключением за 2 дня
          </span>
        </div>
      </figure>

      {!compact && (
        <div className="rounded-2xl border bg-background p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Города на карте</p>
          <ul className="mt-4 divide-y">
            {cities.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/cities/${c.slug}/`}
                  onMouseEnter={() => setHovered(c.slug)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(c.slug)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "flex items-center justify-between gap-4 py-3 text-sm transition-colors hover:text-brand",
                    focusSlug === c.slug && "font-medium text-brand",
                  )}
                >
                  <span>{c.name}</span>
                  <span className="text-xs text-muted-foreground">{c.district}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Работаем в 25+ городах России. Если вашего города нет в списке — подключим заведение удалённо за 2 рабочих дня.
          </p>
        </div>
      )}
    </div>
  );
}
