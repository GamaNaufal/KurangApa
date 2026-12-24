import React from "react";
import { ScrollParallax } from "@/components/shared/ScrollParallax";

/**
 * Full-frame photorealistic architectural studio hero backdrop (edge-to-edge daylight
 * glass studio with sky, greenery, distant skyline haze, and sunlit oak desk).
 * Uses a GPU-only scroll parallax layer with vertical bleed (-top/-bottom 8%) so
 * scrolling moves the photo smoothly without exposing empty edges.
 */
export function HeroBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[28px] lg:rounded-[36px]"
    >
      <ScrollParallax
        mode="hero"
        distance={680}
        shiftY={42}
        scaleFrom={1}
        scaleTo={1.06}
        className="absolute inset-x-0 -bottom-[9%] -top-[9%]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-bg.jpg"
          alt=""
          width={1920}
          height={1080}
          fetchPriority="high"
          decoding="async"
          className="ka-hero-photo-zoom h-full w-full object-cover object-[center_64%]"
        />
      </ScrollParallax>

      {/* Feathered central optical soften so dark window mullions stay unobtrusive behind H1/subtitle */}
      <div
        className="absolute inset-0 backdrop-blur-[5px]"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 58% at 50% 41%, #000 0%, rgba(0,0,0,0.72) 56%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 68% 58% at 50% 41%, #000 0%, rgba(0,0,0,0.72) 56%, transparent 100%)",
        }}
      />

      {/* Soft sunlit mist strictly behind the centered text stack (keeps sky corners, trees & desk sharp) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 41%, rgba(255,255,255,0.76) 0%, rgba(255,255,255,0.52) 48%, rgba(255,255,255,0.18) 74%, rgba(255,255,255,0) 100%)",
        }}
      />

      {/* Extra gentle top-to-center cushion only on narrow portrait mobile where ceiling soffit enters frame */}
      <div
        className="absolute inset-0 sm:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.42) 32%, rgba(255,255,255,0.16) 62%, rgba(255,255,255,0) 84%)",
        }}
      />

      {/* Subtle architectural vignette framing the outer edges naturally */}
      <div
        className="hidden sm:block absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(16,24,38,0.08) 0%, rgba(16,24,38,0) 18%, rgba(16,24,38,0) 82%, rgba(16,24,38,0.08) 100%)",
        }}
      />
    </div>
  );
}
