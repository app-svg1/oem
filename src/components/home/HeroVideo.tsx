"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type HeroVideoProps = {
  /** Full-size loop (about 1920 wide), muted. */
  src: string;
  /** Smaller copy for phones (about 1280 wide). */
  srcSmall?: string | null;
  /** AV1 WebM copies (smaller), used when the browser can play them. */
  webm?: string | null;
  webmSmall?: string | null;
  /** First frame of the loop: painted at once, and kept for reduced motion or data saving. */
  poster: string;
  /** Where the frame sits when cropped (CSS object-position). */
  position?: string;
};

type Sources = Pick<HeroVideoProps, "src" | "srcSmall" | "webm" | "webmSmall">;

/** The file to play: the phone copy on small screens, and the WebM copy where the browser plays AV1. */
function pickSource(video: HTMLVideoElement, { src, srcSmall, webm, webmSmall }: Sources): string {
  const small = window.matchMedia("(max-width: 767px)").matches;
  const av1 = video.canPlayType('video/webm; codecs="av01.0.08M.10"') === "probably";
  if (small) return (av1 && webmSmall) || srcSmall || (av1 && webm) || src;
  return (av1 && webm) || src;
}

/**
 * Full-bleed looping background video for the home hero, as on arcboats.com.
 * The poster frame paints first (it is the page's largest image, so it loads with priority); the
 * video fades in over it once it is actually playing. Nothing plays for visitors who ask for reduced
 * motion or data saving. The video only starts downloading once the page itself has finished loading
 * and the browser is idle, so it never competes with the page's own files. A pause button sits at the
 * bottom right (top right on phones), since anything that moves for more than five seconds needs a way to stop it.
 */
export function HeroVideo({ src, srcSmall, webm, webmSmall, poster, position = "55% center" }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (reduceMotion || saveData) return;
    let cancelled = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const start = () => {
      if (cancelled) return;
      video.muted = true;
      video.src = pickSource(video, { src, srcSmall, webm, webmSmall });
      video.play().catch(() => {
        // Autoplay refused (e.g. low-power mode): the poster stays, and the button can start it.
      });
    };
    // Wait for the page's own files, then for a quiet moment, before fetching the video.
    const whenIdle = () => {
      if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(start, { timeout: 2000 });
      else timeoutId = window.setTimeout(start, 200);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", whenIdle);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [src, srcSmall, webm, webmSmall]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (!video.currentSrc) video.src = pickSource(video, { src, srcSmall, webm, webmSmall });
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-navy">
        <Image src={poster} alt="" fill preload fetchPriority="high" sizes="100vw" className="object-cover" style={{ objectPosition: position }} />
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          disablePictureInPicture
          onPlaying={() => {
            setPlaying(true);
            setShown(true);
          }}
          onPause={() => setPlaying(false)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
            shown ? "opacity-100" : "opacity-0"
          }`}
          style={{ objectPosition: position }}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-[74px] z-10 md:top-auto md:bottom-0">
        <div className="page-container flex justify-end md:pb-2xl">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause the background video" : "Play the background video"}
            className="pointer-events-auto flex size-11 items-center justify-center rounded-full border border-paper/40 bg-navy/25 text-paper backdrop-blur-sm transition-colors duration-200 ease-out hover:border-paper hover:bg-paper hover:text-ink"
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
                <rect x="2.5" y="1.5" width="3" height="11" rx="0.5" />
                <rect x="8.5" y="1.5" width="3" height="11" rx="0.5" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
                <path d="M3.5 1.8v10.4a.5.5 0 0 0 .76.43l8.3-5.2a.5.5 0 0 0 0-.86l-8.3-5.2a.5.5 0 0 0-.76.43Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
