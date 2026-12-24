import React, { type ReactNode } from "react";
import { ScrollParallax } from "@/components/shared/ScrollParallax";

interface PageHeaderBannerProps {
  title: string;
  description: string;
  badge?: ReactNode;
  imageSrc?: string;
  imagePosition?: string;
}

/**
 * Compact framed editorial header banner sharing KurangApa's sunlit studio backdrop
 * and GPU scroll parallax with the landing page so secondary routes feel cohesive.
 */
export function PageHeaderBanner({
  title,
  description,
  badge,
  imageSrc = "/images/hero-bg.jpg",
  imagePosition = "center 50%",
}: PageHeaderBannerProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-3 pt-1 sm:px-5 sm:pt-2">
      <div className="relative overflow-hidden rounded-[24px] border border-[var(--color-border)]/80 bg-[#DDE6F0] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] lg:rounded-[32px]">
        {/* Full-bleed parallax photograph */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <ScrollParallax
            mode="hero"
            distance={420}
            shiftY={26}
            scaleFrom={1}
            scaleTo={1.045}
            className="absolute inset-x-0 -bottom-[14%] -top-[14%]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageSrc}
              alt=""
              width={1920}
              height={1080}
              decoding="async"
              style={{ objectPosition: imagePosition }}
              className="ka-hero-photo-zoom h-full w-full object-cover"
            />
          </ScrollParallax>

          {/* Soft optical frost so left-aligned headline reads effortlessly while right edges glow */}
          <div
            className="absolute inset-0 backdrop-blur-[4px]"
            style={{
              WebkitMaskImage:
                "linear-gradient(95deg, #000 0%, rgba(0,0,0,0.88) 48%, rgba(0,0,0,0.35) 82%, transparent 100%)",
              maskImage:
                "linear-gradient(95deg, #000 0%, rgba(0,0,0,0.88) 48%, rgba(0,0,0,0.35) 82%, transparent 100%)",
            }}
          />
          <div
            className="hidden sm:block absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0.74) 54%, rgba(255,255,255,0.38) 86%, rgba(255,255,255,0.22) 100%)",
            }}
          />
          <div
            className="sm:hidden absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.76) 72%, rgba(255,255,255,0.58) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col gap-5 px-6 py-8 sm:px-8 sm:py-10 lg:flex-row lg:items-end lg:justify-between lg:px-10 lg:py-11">
          <ScrollParallax
            mode="hero"
            distance={400}
            shiftY={-16}
            fadeTo={0.55}
            className="min-w-0 flex-1"
          >
            <div className="max-w-2xl space-y-2.5">
              <h1 className="ka-hero-stagger text-[clamp(1.85rem,3.4vw,2.75rem)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--color-ink)]">
                {title}
              </h1>
              <p
                className="ka-hero-stagger text-[0.9375rem] leading-[1.6] text-[#18181B] sm:text-base"
                style={{ animationDelay: "70ms" }}
              >
                {description}
              </p>
            </div>
          </ScrollParallax>

          {badge && (
            <div
              className="ka-hero-stagger shrink-0 self-start lg:self-end"
              style={{ animationDelay: "120ms" }}
            >
              <div className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-white/75 bg-white/82 px-4 py-1.5 text-xs font-medium text-[var(--color-ink)] shadow-[0_2px_12px_rgba(9,9,11,0.06)] backdrop-blur-md">
                {badge}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
