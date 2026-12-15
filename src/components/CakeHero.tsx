"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  ArrowDown,
  Database,
} from "lucide-react";
import { SPECIAL_CAKES, BUSINESS_INFO, Cake } from "@/data/cakes";
import FloatingIngredients from "./FloatingIngredients";

interface CakeHeroProps {
  currentIndex: number;
  onSelectIndex: (index: number) => void;
  onAddSpecialCake: (cake: Cake) => void;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
  cartCount: number;
  pendingOrdersCount: number;
}

export default function CakeHero({
  currentIndex,
  onSelectIndex,
  onAddSpecialCake,
  onOpenCart,
  onOpenAdmin,
  cartCount,
  pendingOrdersCount,
}: CakeHeroProps) {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const dragStartXRef = useRef<number | null>(null);
  const directionRef = useRef<1 | -1>(1);

  const containerRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const cakeStageRef = useRef<HTMLDivElement>(null);
  const cakeRef = useRef<HTMLImageElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);

  const currentCake = SPECIAL_CAKES[currentIndex];

  const handleNext = useCallback(() => {
    directionRef.current = 1;
    onSelectIndex((currentIndex + 1) % SPECIAL_CAKES.length);
  }, [currentIndex, onSelectIndex]);

  const handlePrev = useCallback(() => {
    directionRef.current = -1;
    onSelectIndex(
      (currentIndex - 1 + SPECIAL_CAKES.length) % SPECIAL_CAKES.length
    );
  }, [currentIndex, onSelectIndex]);

  const handleDirectSelect = (index: number) => {
    if (index === currentIndex) return;
    directionRef.current = index > currentIndex ? 1 : -1;
    onSelectIndex(index);
  };

  // GSAP transitions on cake change
  useEffect(() => {
    const dir = directionRef.current;

    const ctx = gsap.context(() => {
      gsap.to(containerRef.current, {
        backgroundColor: currentCake.bgColor,
        duration: 0.75,
        ease: "power2.out",
      });

      gsap.fromTo(
        glowRef.current,
        { scale: 0.75, opacity: 0.35 },
        { scale: 1, opacity: 0.65, duration: 0.85, ease: "power2.out" }
      );

      gsap.fromTo(
        cakeRef.current,
        {
          x: dir * 65,
          y: 45,
          scale: 0.82,
          opacity: 0,
          rotation: dir * -6,
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.75,
          ease: "back.out(1.4)",
        }
      );

      gsap.fromTo(
        titleRef.current,
        { y: -35, scale: 0.94, opacity: 0 },
        { y: 0, scale: 1, opacity: 0.15, duration: 0.65, ease: "power3.out" }
      );

      gsap.fromTo(
        infoRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [currentIndex, currentCake]);

  // Continuous gentle levitation loop
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(cakeStageRef.current, {
        y: -12,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, handlePrev]);

  // Unified mouse & touch drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    dragStartXRef.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      setMouseOffset({ x: nx, y: ny });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (dragStartXRef.current === null) return;
    const distance = dragStartXRef.current - e.clientX;
    if (distance > 55) {
      handleNext();
    } else if (distance < -55) {
      handlePrev();
    }
    dragStartXRef.current = null;
    setIsDragging(false);
  };

  const handlePointerCancel = () => {
    dragStartXRef.current = null;
    setIsDragging(false);
  };

  return (
    <section
      id="hero"
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerCancel}
      style={{ backgroundColor: currentCake.bgColor }}
      className={`relative min-h-screen w-full overflow-hidden flex flex-col justify-between text-white select-none px-5 py-6 sm:px-10 md:px-16 md:py-8 ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Subtle studio vignette & radial accent glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 20%, rgba(0,0,0,0.42) 100%)",
        }}
      />
      <div
        ref={glowRef}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] md:w-[560px] md:h-[560px] rounded-full blur-[120px] transition-colors duration-700"
        style={{ backgroundColor: currentCake.accentColor }}
      />

      {/* Top Navigation Header */}
      <header className="relative z-30 flex items-center justify-between gap-4">
        <a href="#hero" className="flex items-center gap-2.5 group">
          <span
            style={{ backgroundColor: currentCake.accentColor }}
            className="w-2.5 h-2.5 rounded-full transition-colors duration-500"
          />
          <span className="font-display text-2xl sm:text-3xl font-black tracking-[0.14em] uppercase leading-none">
            {BUSINESS_INFO.brand}
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.2em] text-white/80">
          <a href="#especiales" className="hover:text-white transition-colors">
            Especiales
          </a>
          <a href="#precios" className="hover:text-white transition-colors">
            Precios
          </a>
          <a href="#arma-tu-torta" className="hover:text-white transition-colors">
            Arma tu Torta
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenAdmin}
            title="Panel de clientes y órdenes"
            className="relative flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 backdrop-blur-md px-3.5 py-2.5 text-xs font-bold tracking-wide text-white hover:bg-white/15 transition cursor-pointer"
          >
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">Gestión BD</span>
            {pendingOrdersCount > 0 && (
              <span
                style={{ backgroundColor: currentCake.accentColor }}
                className="flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold text-[#141414]"
              >
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenCart}
            style={{ backgroundColor: currentCake.accentColor }}
            className="relative flex items-center gap-2 text-[#141414] font-bold px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm tracking-wide shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Mi Pedido</span>
            {cartCount > 0 && (
              <span className="ml-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#141414] px-1.5 text-[11px] font-extrabold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Giant Condensed Background Title */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-4">
        <h1
          ref={titleRef}
          className="font-display text-[20vw] md:text-[15.5vw] font-black uppercase tracking-tight leading-[0.85] text-white opacity-15 whitespace-nowrap text-center"
        >
          {currentCake.name}
        </h1>
      </div>

      {/* Main Interactive Stage */}
      <div className="relative z-20 mx-auto my-auto flex w-full max-w-6xl flex-col lg:flex-row items-center justify-between gap-6 lg:gap-10 py-6">
        {/* Left Arrow (Desktop) */}
        <button
          onClick={handlePrev}
          aria-label="Torta anterior"
          className="hidden lg:flex shrink-0 items-center justify-center w-12 h-12 rounded-full border border-white/25 bg-white/5 backdrop-blur-md hover:bg-white/15 hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        {/* Center Visual: Cake + Floating 3D Ingredients */}
        <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 md:w-[420px] md:h-[420px] shrink-0">
          <FloatingIngredients
            particleImage={currentCake.particleImage}
            drinkId={currentCake.id}
            drinkName={currentCake.name}
            mouseOffset={mouseOffset}
          />

          <div
            ref={cakeStageRef}
            className="relative z-10 flex items-center justify-center w-full h-full"
          >
            <img
              ref={cakeRef}
              src={currentCake.cakeImage}
              alt={currentCake.name}
              draggable={false}
              className="relative z-10 w-[250px] sm:w-[300px] md:w-[370px] h-auto max-h-[370px] object-contain drop-shadow-[0_32px_40px_rgba(0,0,0,0.5)] select-none"
            />
          </div>
        </div>

        {/* Product Info & CTA */}
        <div
          ref={infoRef}
          className="max-w-md text-center lg:text-left space-y-4 px-2"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.18em]">
            <Sparkles
              className="w-3.5 h-3.5"
              style={{ color: currentCake.accentColor }}
            />
            <span style={{ color: currentCake.accentColor }}>
              {currentCake.subtitle}
            </span>
          </div>

          <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.92]">
            {currentCake.name}
          </h2>

          <p className="text-white/85 text-sm sm:text-base leading-relaxed">
            {currentCake.description}
          </p>

          {/* Tasting Notes Pills */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
            {currentCake.notes.map((note) => (
              <span
                key={note}
                className="rounded-full border border-white/20 bg-black/15 px-3 py-1 text-xs font-medium text-white/90"
              >
                {note}
              </span>
            ))}
          </div>

          {/* Price & Order Button */}
          <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-5">
            <div>
              <span className="block text-[11px] uppercase tracking-widest text-white/65">
                {currentCake.priceNote}
              </span>
              <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight">
                {currentCake.priceLabel}
              </span>
            </div>

            <button
              onClick={() => onAddSpecialCake(currentCake)}
              style={{ backgroundColor: currentCake.accentColor }}
              className="text-[#141414] font-extrabold px-7 py-3.5 rounded-full text-sm uppercase tracking-wider shadow-[0_12px_28px_rgba(0,0,0,0.3)] hover:brightness-110 hover:scale-[1.03] active:scale-95 transition cursor-pointer"
            >
              Encargar Torta
            </button>
          </div>
        </div>

        {/* Right Arrow (Desktop) */}
        <button
          onClick={handleNext}
          aria-label="Siguiente torta"
          className="hidden lg:flex shrink-0 items-center justify-center w-12 h-12 rounded-full border border-white/25 bg-white/5 backdrop-blur-md hover:bg-white/15 hover:scale-105 active:scale-95 transition cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Bottom Controls: Circular Thumbnail Selector + Mobile Arrows + Scroll Hint */}
      <footer className="relative z-30 flex flex-col items-center gap-4 pt-2">
        <div className="flex items-center justify-center gap-2 sm:gap-4 max-w-full">
          {/* Mobile Prev Button */}
          <button
            onClick={handlePrev}
            aria-label="Torta anterior"
            className="flex lg:hidden shrink-0 items-center justify-center w-9 h-9 rounded-full border border-white/25 bg-white/10 active:scale-95 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Circular Cake Thumbnails */}
          <div className="flex items-center gap-2 sm:gap-3.5 overflow-x-auto py-1 px-1">
            {SPECIAL_CAKES.map((cake, index) => {
              const isActive = index === currentIndex;
              return (
                <button
                  key={cake.id}
                  onClick={() => handleDirectSelect(index)}
                  aria-label={`Seleccionar ${cake.name}`}
                  className="group shrink-0 flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <div
                    style={{
                      borderColor: isActive
                        ? cake.accentColor
                        : "rgba(255,255,255,0.22)",
                      backgroundColor: isActive
                        ? "rgba(255,255,255,0.18)"
                        : "rgba(0,0,0,0.2)",
                    }}
                    className={`relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 backdrop-blur-md transition-all duration-300 ${
                      isActive
                        ? "scale-110 shadow-[0_8px_22px_rgba(0,0,0,0.35)]"
                        : "opacity-75 hover:opacity-100 hover:scale-105"
                    }`}
                  >
                    <img
                      src={cake.cakeImage}
                      alt={cake.shortName}
                      draggable={false}
                      className="w-9 sm:w-11 h-9 sm:h-11 object-contain drop-shadow-md"
                    />
                  </div>
                  <span
                    className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-opacity ${
                      isActive
                        ? "opacity-100"
                        : "opacity-55 group-hover:opacity-90"
                    }`}
                  >
                    {cake.shortName}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Next Button */}
          <button
            onClick={handleNext}
            aria-label="Siguiente torta"
            className="flex lg:hidden shrink-0 items-center justify-center w-9 h-9 rounded-full border border-white/25 bg-white/10 active:scale-95 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4 text-[11px] uppercase tracking-[0.22em] text-white/60">
          <span className="hidden sm:inline">Arrastra o usa ← / →</span>
          <a
            href="#especiales"
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <span>Ver Catálogo y Precios</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </a>
        </div>
      </footer>
    </section>
  );
}
