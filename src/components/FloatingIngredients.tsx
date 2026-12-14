"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface FloatingIngredientsProps {
  particleImage: string;
  drinkId: string;
  drinkName: string;
  mouseOffset: { x: number; y: number };
}

export default function FloatingIngredients({
  particleImage,
  drinkId,
  drinkName,
  mouseOffset,
}: FloatingIngredientsProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const topLeftRef = useRef<HTMLImageElement>(null);
  const bottomRightRef = useRef<HTMLImageElement>(null);
  const topRightBackRef = useRef<HTMLImageElement>(null);
  const bottomLeftBackRef = useRef<HTMLImageElement>(null);

  // Flavor-change elastic entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      const frontEls = [topLeftRef.current, bottomRightRef.current].filter(Boolean);
      const backEls = [topRightBackRef.current, bottomLeftBackRef.current].filter(Boolean);

      gsap.fromTo(
        frontEls,
        { scale: 0.35, opacity: 0, rotation: -24 },
        {
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: "elastic.out(1, 0.65)",
        }
      );

      gsap.fromTo(
        backEls,
        { scale: 0.3, opacity: 0, rotation: 20 },
        {
          scale: 1,
          opacity: 0.72,
          rotation: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: "back.out(1.6)",
        }
      );
    }, wrapperRef);

    return () => ctx.revert();
  }, [drinkId]);

  // Continuous organic floating loop
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (topLeftRef.current) {
        gsap.to(topLeftRef.current, {
          y: -18,
          rotation: 12,
          duration: 3.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (bottomRightRef.current) {
        gsap.to(bottomRightRef.current, {
          y: 16,
          rotation: -14,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (topRightBackRef.current) {
        gsap.to(topRightBackRef.current, {
          y: -14,
          rotation: -10,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
      if (bottomLeftBackRef.current) {
        gsap.to(bottomLeftBackRef.current, {
          y: 14,
          rotation: 10,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  // Mouse-driven 3D parallax (foreground moves opposite to background depth)
  useEffect(() => {
    if (topLeftRef.current) {
      gsap.to(topLeftRef.current, {
        x: mouseOffset.x * 26,
        duration: 0.7,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    if (bottomRightRef.current) {
      gsap.to(bottomRightRef.current, {
        x: mouseOffset.x * 32,
        duration: 0.7,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    if (topRightBackRef.current) {
      gsap.to(topRightBackRef.current, {
        x: mouseOffset.x * -18,
        duration: 0.85,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
    if (bottomLeftBackRef.current) {
      gsap.to(bottomLeftBackRef.current, {
        x: mouseOffset.x * -22,
        duration: 0.85,
        ease: "power2.out",
        overwrite: "auto",
      });
    }
  }, [mouseOffset]);

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      {/* Background depth layer (behind cup, z-0) */}
      <img
        ref={topRightBackRef}
        src={particleImage}
        alt={`Ingredientes de ${drinkName}`}
        className="absolute -top-4 -right-6 z-0 w-24 md:w-32 object-contain opacity-70 blur-[1px] drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] select-none"
        draggable={false}
      />
      <img
        ref={bottomLeftBackRef}
        src={particleImage}
        alt={`Ingredientes de ${drinkName}`}
        className="absolute bottom-4 -left-10 z-0 w-24 md:w-32 object-contain opacity-65 blur-[1.2px] -scale-y-100 drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)] select-none"
        draggable={false}
      />

      {/* Foreground depth layer (in front of cup, z-20) */}
      <img
        ref={topLeftRef}
        src={particleImage}
        alt={`Ingredientes flotantes de ${drinkName}`}
        className="absolute -top-8 -left-8 md:-left-12 z-20 w-28 sm:w-32 md:w-40 object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.42)] select-none"
        draggable={false}
      />
      <img
        ref={bottomRightRef}
        src={particleImage}
        alt={`Ingredientes flotantes de ${drinkName}`}
        className="absolute -bottom-6 -right-8 md:-right-12 z-20 w-28 sm:w-32 md:w-40 object-contain -scale-x-100 drop-shadow-[0_18px_24px_rgba(0,0,0,0.42)] select-none"
        draggable={false}
      />
    </div>
  );
}
