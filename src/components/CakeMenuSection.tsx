"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Plus,
  ArrowUpRight,
  Check,
  Sparkles,
  Phone,
  Camera,
  Clock,
} from "lucide-react";
import {
  SPECIAL_CAKES,
  PRICE_CATEGORIES,
  CUSTOMIZER_OPTIONS,
  EXTRA_OPTIONS,
  BUSINESS_INFO,
  Cake,
  PriceCategory,
  PriceRow,
  formatCLP,
} from "@/data/cakes";

gsap.registerPlugin(ScrollTrigger);

export interface CustomCakePayload {
  title: string;
  details: string;
  price: number;
  image: string;
  bgColor: string;
}

interface CakeMenuSectionProps {
  activeCake: Cake;
  onSelectCake: (index: number) => void;
  onAddSpecialCake: (cake: Cake) => void;
  onAddSizedCake: (category: PriceCategory, row: PriceRow) => void;
  onAddCustomCake: (custom: CustomCakePayload) => void;
}

const MARQUEE_ITEMS = [
  "TORTA AMOR",
  "TORTA ITALIANA",
  "TIRAMISÚ",
  "SELVA NEGRA",
  "PANQUEQUE NARANJA",
  "PANQUEQUE CHOCOLATE",
  "TORTA DIGNA",
  "HECHAS A MANO",
];

export default function CakeMenuSection({
  activeCake,
  onSelectCake,
  onAddSpecialCake,
  onAddSizedCake,
  onAddCustomCake,
}: CakeMenuSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const pricesRef = useRef<HTMLDivElement>(null);

  // Interactive "Arma tu torta" state
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(1); // 10 personas ($20.000)
  const [selectedBizcochos, setSelectedBizcochos] = useState<string[]>([
    "Bizcocho de vainilla",
  ]);
  const [selectedRellenos, setSelectedRellenos] = useState<string[]>([
    "Frambuesa",
    "Manjar nuez",
  ]);
  const [selectedCremaFuera, setSelectedCremaFuera] = useState<string>(
    "Crema chantilly semidulce"
  );
  const [addPersonalizada, setAddPersonalizada] = useState(false);

  const normalRows = PRICE_CATEGORIES[1].rows; // Tortas normales
  const chosenSize = normalRows[selectedSizeIdx];
  const extraRellenosCost = selectedRellenos.length > 3 ? 3000 : 0;
  const personalizadaCost = addPersonalizada ? 3000 : 0;
  const customTotal =
    chosenSize.priceNumber + extraRellenosCost + personalizadaCost;

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardsRef.current) {
        const cards = cardsRef.current.querySelectorAll(".cake-card");
        gsap.fromTo(
          cards,
          { y: 45, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      if (pricesRef.current) {
        const priceCards = pricesRef.current.querySelectorAll(".price-card");
        gsap.fromTo(
          priceCards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: pricesRef.current,
              start: "top 85%",
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleInspect = (index: number) => {
    onSelectCake(index);
    const heroEl = document.getElementById("hero");
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  const toggleBizcocho = (flavor: string) => {
    setSelectedBizcochos((prev) => {
      if (prev.includes(flavor)) {
        return prev.length > 1 ? prev.filter((item) => item !== flavor) : prev;
      }
      if (prev.length >= 2) {
        return [prev[1], flavor];
      }
      return [...prev, flavor];
    });
  };

  const toggleRelleno = (filling: string) => {
    setSelectedRellenos((prev) =>
      prev.includes(filling)
        ? prev.filter((item) => item !== filling)
        : [...prev, filling]
    );
  };

  const handleAddCustom = () => {
    const parts = [
      `Tamaño: ${chosenSize.servings}`,
      `Bizcocho: ${selectedBizcochos.join(" + ")}`,
      `Rellenos: ${
        selectedRellenos.length > 0 ? selectedRellenos.join(", ") : "A definir"
      }`,
      `Cobertura: ${selectedCremaFuera}`,
    ];
    if (extraRellenosCost > 0) parts.push("Extra: Más de 3 rellenos (+$3.000)");
    if (addPersonalizada) parts.push("Extra: Personalizada / Topper (+$3.000)");

    onAddCustomCake({
      title: `Torta a Medida (${chosenSize.servings})`,
      details: parts.join(" · "),
      price: customTotal,
      image: activeCake.cakeImage,
      bgColor: activeCake.bgColor,
    });
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-[#111111] text-white"
    >
      {/* Infinite Horizontal Marquee */}
      <div
        style={{ backgroundColor: activeCake.accentColor }}
        className="w-full overflow-hidden py-3.5 text-[#141414] transition-colors duration-700 border-y border-black/15"
      >
        <div className="animate-marquee flex items-center">
          {[0, 1].map((loopIndex) => (
            <div
              key={loopIndex}
              className="flex shrink-0 items-center gap-8 pr-8"
            >
              {MARQUEE_ITEMS.map((item, idx) => (
                <React.Fragment key={`${loopIndex}-${idx}`}>
                  <span className="font-display text-2xl sm:text-3xl font-black uppercase tracking-[0.08em] whitespace-nowrap">
                    {item}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#141414]" />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 1: LAS DE LA CASA (Tortas Especiales) */}
      <div
        id="especiales"
        className="mx-auto max-w-6xl px-5 py-20 sm:px-10 md:px-16 md:py-24"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <span
              style={{ color: activeCake.accentColor }}
              className="text-xs font-bold uppercase tracking-[0.26em] transition-colors duration-500"
            >
              Las de la Casa
            </span>
            <h2 className="mt-2 font-display text-6xl sm:text-7xl md:text-8xl font-black uppercase tracking-tight leading-[0.88]">
              TORTAS ESPECIALES
            </h2>
          </div>

          <p className="max-w-sm text-sm sm:text-base text-white/65 leading-relaxed">
            {BUSINESS_INFO.tagline} Explora nuestras recetas emblemáticas de
            hojarasca, panqueque y bizcocho artesanal.
          </p>
        </div>

        <div
          ref={cardsRef}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {SPECIAL_CAKES.map((cake, index) => (
            <article
              key={cake.id}
              className="cake-card group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1a1a1a] p-5 transition-all duration-300 hover:-translate-y-2 hover:border-white/25 overflow-hidden"
            >
              <div
                style={{ backgroundColor: cake.bgColor }}
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-56 rounded-full opacity-40 blur-3xl transition-opacity duration-500 group-hover:opacity-80"
              />

              <div className="relative z-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-widest">
                <span
                  style={{
                    color: cake.accentColor,
                    borderColor: `${cake.accentColor}44`,
                  }}
                  className="rounded-full border bg-black/30 px-2.5 py-0.5"
                >
                  {cake.badge ?? "Artesanal"}
                </span>
                <span className="text-white/50 text-[10px]">
                  {cake.priceTableId
                    ? `Tabla ${cake.priceTableId}`
                    : "A pedido"}
                </span>
              </div>

              <button
                onClick={() => handleInspect(index)}
                className="relative z-10 my-5 flex h-48 items-center justify-center cursor-pointer"
                aria-label={`Ver ${cake.name} en pantalla completa`}
              >
                <img
                  src={cake.cakeImage}
                  alt={cake.name}
                  draggable={false}
                  className="h-44 w-auto max-w-full object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-2"
                />
              </button>

              <div className="relative z-10 space-y-2">
                <p
                  style={{ color: cake.accentColor }}
                  className="text-[11px] font-bold uppercase tracking-widest"
                >
                  {cake.subtitle}
                </p>
                <h3 className="font-display text-3xl font-black uppercase tracking-tight leading-none">
                  {cake.name}
                </h3>
                <p className="text-xs text-white/65 leading-relaxed line-clamp-3">
                  {cake.description}
                </p>
              </div>

              <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <span className="font-display text-2xl font-extrabold">
                  {cake.priceLabel}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleInspect(index)}
                    title="Ver en Hero"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white transition cursor-pointer"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onAddSpecialCake(cake)}
                    style={{ backgroundColor: cake.accentColor }}
                    className="flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-extrabold uppercase tracking-wider text-[#141414] hover:brightness-110 active:scale-95 transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Pedir</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* SECTION 2: PRECIOS POR PORCIONES */}
      <div
        id="precios"
        className="border-t border-white/10 bg-[#151515] py-20 md:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-10 md:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <span
                style={{ color: activeCake.accentColor }}
                className="text-xs font-bold uppercase tracking-[0.26em] transition-colors duration-500"
              >
                Nuestras Tortas
              </span>
              <h2 className="mt-2 font-display text-6xl sm:text-7xl font-black uppercase tracking-tight leading-[0.88]">
                PRECIOS
              </h2>
            </div>

            <p className="max-w-md text-sm text-white/65 leading-relaxed">
              Elige el tipo de torta y la cantidad de personas. Haz clic en{" "}
              <strong className="text-white">+</strong> en cualquier tamaño para
              sumarlo directo a tu pedido.
            </p>
          </div>

          <div
            ref={pricesRef}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {PRICE_CATEGORIES.map((category) => (
              <div
                key={category.id}
                className="price-card flex flex-col justify-between rounded-3xl border border-white/10 bg-[#1c1c1c] p-6 shadow-xl"
              >
                <div>
                  <h3
                    style={{ color: activeCake.accentColor }}
                    className="font-display text-3xl font-black uppercase tracking-tight leading-tight transition-colors duration-500"
                  >
                    {category.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-white/60 leading-relaxed">
                    {category.description}
                  </p>

                  <ul className="mt-6 divide-y divide-white/10">
                    {category.rows.map((row) => (
                      <li
                        key={row.servings}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <span className="text-white/85">
                          Torta de {row.servings}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-display text-2xl font-bold text-white">
                            {row.price}
                          </span>
                          <button
                            onClick={() => onAddSizedCake(category, row)}
                            title={`Agregar ${category.title} (${row.servings})`}
                            style={{ backgroundColor: activeCake.accentColor }}
                            className="flex h-7 w-7 items-center justify-center rounded-full text-[#141414] hover:brightness-110 active:scale-90 transition cursor-pointer"
                          >
                            <Plus className="w-4 h-4 stroke-[2.5]" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 3: ARMA TU TORTA (Sabores, Rellenos y Extras) */}
      <div
        id="arma-tu-torta"
        className="border-t border-white/10 bg-[#111111] py-20 md:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-10 md:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span
                style={{ color: activeCake.accentColor }}
                className="text-xs font-bold uppercase tracking-[0.26em] transition-colors duration-500"
              >
                Arma tu Torta
              </span>
              <h2 className="mt-2 font-display text-6xl sm:text-7xl font-black uppercase tracking-tight leading-[0.88]">
                SABORES Y RELLENOS
              </h2>
            </div>

            <div
              style={{ borderColor: `${activeCake.accentColor}55` }}
              className="rounded-2xl border bg-white/5 px-4 py-3 text-xs sm:text-sm text-white/85"
            >
              Puedes mezclar los bizcochos y los rellenos como gustes.
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns: Interactive Options */}
            <div className="lg:col-span-2 space-y-6">
              {/* Bizcochos */}
              <div className="rounded-3xl border border-white/10 bg-[#1a1a1a] p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-3xl font-black uppercase">
                    Sabores de bizcocho
                  </h3>
                  <span className="text-xs text-white/50">
                    Elige hasta 2 bizcochos
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {CUSTOMIZER_OPTIONS.bizcochos.map((item) => {
                    const active = selectedBizcochos.includes(item);
                    return (
                      <button
                        key={item}
                        onClick={() => toggleBizcocho(item)}
                        style={
                          active
                            ? {
                                backgroundColor: activeCake.accentColor,
                                color: "#141414",
                                borderColor: activeCake.accentColor,
                              }
                            : undefined
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                          active
                            ? "shadow-md"
                            : "border-white/15 bg-white/5 text-white/80 hover:border-white/35"
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rellenos de Fruta + Crema */}
              <div className="rounded-3xl border border-white/10 bg-[#1a1a1a] p-6 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display text-3xl font-black uppercase">
                      Rellenos de fruta
                    </h3>
                    <span className="text-xs text-white/50">
                      Incluye 3 rellenos · más de 3 (+$3.000)
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {CUSTOMIZER_OPTIONS.rellenosFruta.map((item) => {
                      const active = selectedRellenos.includes(item);
                      return (
                        <button
                          key={item}
                          onClick={() => toggleRelleno(item)}
                          style={
                            active
                              ? {
                                  backgroundColor: activeCake.accentColor,
                                  color: "#141414",
                                  borderColor: activeCake.accentColor,
                                }
                              : undefined
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                            active
                              ? "shadow-md"
                              : "border-white/15 bg-white/5 text-white/80 hover:border-white/35"
                          }`}
                        >
                          {active && (
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          )}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <h3 className="font-display text-3xl font-black uppercase mb-3">
                    Rellenos de crema
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {CUSTOMIZER_OPTIONS.rellenosCrema.map((item) => {
                      const active = selectedRellenos.includes(item);
                      return (
                        <button
                          key={item}
                          onClick={() => toggleRelleno(item)}
                          style={
                            active
                              ? {
                                  backgroundColor: activeCake.accentColor,
                                  color: "#141414",
                                  borderColor: activeCake.accentColor,
                                }
                              : undefined
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                            active
                              ? "shadow-md"
                              : "border-white/15 bg-white/5 text-white/80 hover:border-white/35"
                          }`}
                        >
                          {active && (
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          )}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Crema por fuera */}
              <div className="rounded-3xl border border-white/10 bg-[#1a1a1a] p-6">
                <h3 className="font-display text-3xl font-black uppercase mb-4">
                  Crema por fuera
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {CUSTOMIZER_OPTIONS.cremaPorFuera.map((item) => {
                    const active = selectedCremaFuera === item;
                    return (
                      <button
                        key={item}
                        onClick={() => setSelectedCremaFuera(item)}
                        style={
                          active
                            ? {
                                backgroundColor: activeCake.accentColor,
                                color: "#141414",
                                borderColor: activeCake.accentColor,
                              }
                            : undefined
                        }
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                          active
                            ? "shadow-md"
                            : "border-white/15 bg-white/5 text-white/80 hover:border-white/35"
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column: Live Summary & Extras */}
            <div className="space-y-6">
              <div className="rounded-3xl border border-white/15 bg-[#1b1b1b] p-6 space-y-5 sticky top-6">
                <div className="flex items-center gap-2">
                  <Sparkles
                    className="w-4 h-4"
                    style={{ color: activeCake.accentColor }}
                  />
                  <h3 className="font-display text-3xl font-black uppercase">
                    Tu Torta a Medida
                  </h3>
                </div>

                {/* Size Selector */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-widest text-white/55 mb-2">
                    Porciones (Torta normal)
                  </label>
                  <select
                    value={selectedSizeIdx}
                    onChange={(e) => setSelectedSizeIdx(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2.5 text-sm font-semibold text-white outline-none focus:border-white/40 cursor-pointer"
                  >
                    {normalRows.map((row, idx) => (
                      <option key={row.servings} value={idx}>
                        {row.servings} — {row.price}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Selection Summary */}
                <div className="space-y-2.5 text-xs text-white/75 border-y border-white/10 py-4">
                  <p>
                    <strong className="text-white">Bizcocho:</strong>{" "}
                    {selectedBizcochos.join(" + ")}
                  </p>
                  <p>
                    <strong className="text-white">
                      Rellenos ({selectedRellenos.length}):
                    </strong>{" "}
                    {selectedRellenos.length > 0
                      ? selectedRellenos.join(", ")
                      : "Selecciona al menos 1"}
                  </p>
                  <p>
                    <strong className="text-white">Cobertura:</strong>{" "}
                    {selectedCremaFuera}
                  </p>
                </div>

                {/* Extras */}
                <div className="space-y-3">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-white/55">
                    Extras disponibles
                  </span>

                  {EXTRA_OPTIONS.map((extra) => {
                    const isExtraRellenos = extra.id === "extra-rellenos";
                    const checked = isExtraRellenos
                      ? extraRellenosCost > 0
                      : addPersonalizada;

                    return (
                      <div
                        key={extra.id}
                        onClick={() => {
                          if (!isExtraRellenos) {
                            setAddPersonalizada((prev) => !prev);
                          }
                        }}
                        className={`rounded-2xl border p-3.5 transition ${
                          !isExtraRellenos ? "cursor-pointer" : ""
                        } ${
                          checked
                            ? "border-white/35 bg-white/10"
                            : "border-white/10 bg-black/20 hover:border-white/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-white">
                            {extra.title}
                          </span>
                          <span
                            style={{ color: activeCake.accentColor }}
                            className="font-display text-lg font-black"
                          >
                            {extra.priceLabel}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-white/60 leading-relaxed">
                          {extra.description}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Total + CTA */}
                <div className="pt-2 space-y-3">
                  <div className="flex items-end justify-between">
                    <span className="text-xs uppercase tracking-widest text-white/55">
                      Valor estimado
                    </span>
                    <span className="font-display text-4xl font-black">
                      {formatCLP(customTotal)}
                    </span>
                  </div>

                  <button
                    onClick={handleAddCustom}
                    style={{ backgroundColor: activeCake.accentColor }}
                    className="w-full rounded-full py-3.5 text-sm font-extrabold uppercase tracking-wider text-[#141414] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
                  >
                    Agregar Torta al Pedido
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Contact Bar */}
          <footer className="mt-20 pt-10 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-white/60">
            <div>
              <span className="font-display text-2xl font-black tracking-[0.14em] text-white uppercase block">
                {BUSINESS_INFO.brand}
              </span>
              <span className="inline-flex items-center gap-1.5 mt-1 text-white/55">
                <Clock className="w-3.5 h-3.5" />
                {BUSINESS_INFO.leadTime}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-semibold text-white hover:bg-white/15 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>WhatsApp {BUSINESS_INFO.whatsappDisplay}</span>
              </a>
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-semibold text-white hover:bg-white/15 transition"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{BUSINESS_INFO.instagram}</span>
              </a>
            </div>
          </footer>
        </div>
      </div>
    </section>
  );
}
