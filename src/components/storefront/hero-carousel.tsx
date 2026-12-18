"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HeroSlide } from "@/config/hero-slides";
import { heroCarouselDefaults } from "@/config/hero-slides";
import { cn } from "@/lib/utils";

type Props = {
  slides: HeroSlide[];
  intervalMs?: number;
  autoplay?: boolean;
  className?: string;
};

export function HeroCarousel({ slides, intervalMs = heroCarouselDefaults.intervalMs, autoplay = true, className }: Props) {
  const enabled = useMemo(() => slides.filter((s) => s.enabled), [slides]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const reduceMotion = usePrefersReducedMotion();

  const go = useCallback(
    (delta: number) => {
      if (enabled.length < 2) return;
      setIndex((i) => (i + delta + enabled.length) % enabled.length);
    },
    [enabled.length],
  );

  useEffect(() => {
    if (!autoplay || paused || reduceMotion || enabled.length < 2) return;
    const id = window.setInterval(() => go(1), intervalMs);
    return () => window.clearInterval(id);
  }, [autoplay, paused, reduceMotion, enabled.length, intervalMs, go]);

  useEffect(() => {
    if (index >= enabled.length) setIndex(0);
  }, [index, enabled.length]);

  const current = enabled[index];
  const nextSrc = enabled[(index + 1) % enabled.length]?.src;

  if (!current) return null;

  return (
    <div
      className={cn("relative h-full w-full", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (start == null) return;
        const end = e.changedTouches[0]?.clientX ?? start;
        const delta = end - start;
        if (Math.abs(delta) < 40) return;
        go(delta > 0 ? -1 : 1);
      }}
    >
      {nextSrc && (
        <link rel="preload" as="image" href={nextSrc} />
      )}
      <div className="relative h-full min-h-[280px] w-full md:min-h-[360px] lg:min-h-[420px]">
        {enabled.map((slide, i) => (
          <MotionLayer
            key={slide.id}
            visible={i === index}
            reduceMotion={reduceMotion}
            transitionMs={heroCarouselDefaults.transitionMs}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              priority={i === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain"
              style={{ objectPosition: slide.objectPosition ?? "right bottom" }}
            />
          </MotionLayer>
        ))}
      </div>

      {enabled.length > 1 && (
        <>
          <div className="absolute bottom-6 right-0 z-20 flex items-center gap-2 lg:bottom-8">
            <button
              type="button"
              onClick={() => go(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-sm transition hover:border-white/50"
              aria-label="Previous slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/40 text-white backdrop-blur-sm transition hover:border-white/50"
              aria-label="Next slide"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-1.5 lg:hidden">
            {enabled.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-[var(--primary)]" : "w-1.5 bg-white/40",
                )}
              />
            ))}
          </div>
          <div className="absolute bottom-8 left-auto right-24 z-20 hidden items-center gap-1.5 lg:flex">
            {enabled.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === index ? "w-6 bg-[var(--primary)]" : "w-1.5 bg-white/40",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function MotionLayer({
  children,
  visible,
  reduceMotion,
  transitionMs,
}: {
  children: React.ReactNode;
  visible: boolean;
  reduceMotion: boolean;
  transitionMs: number;
}) {
  return (
    <div
      className="absolute inset-0 transition-opacity ease-out"
      style={{
        opacity: visible ? 1 : 0,
        transitionDuration: reduceMotion ? "0ms" : `${transitionMs}ms`,
        pointerEvents: visible ? "auto" : "none",
      }}
      aria-hidden={!visible}
    >
      {children}
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}