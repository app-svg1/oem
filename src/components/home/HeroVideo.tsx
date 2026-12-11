"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type HeroVideoProps = {
  /** Full-size loop (about 1920 wide), muted. */
  src: string;
  /** Smaller copy for phones (about 1280 wide). */
  srcSmall?: string | null;
  /** First frame of the loop: painted at once, and kept for reduced motion or data saving. */
  poster: string;
  /** Where the frame sits when cropped (CSS object-position). */
  position?: string;
};

/**
 * Full-bleed looping background video for the home hero, as on arcboats.com.
 * The poster frame paints first (it is the page's largest image, so it loads with priority); the
 * video fades in over it once it is actually playing. Nothing plays for visitors who ask for reduced
 * motion or data saving. A pause button sits at the bottom right (top right on phones), since
 * anything that moves for more than five seconds needs a way to stop it.
 */
export function HeroVideo({ src, srcSmall, poster, position = "55% center" }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    if (reduceMotion || saveData) return;
    const small = srcSmall && window.matchMedia("(max-width: 767px)").matches;
    video.muted = true;
    video.src = small ? srcSmall : src;
    video.play().catch(() => {
      // Autoplay refused (e.g. low-power mode): the poster stays, and the button can start it.
    });
  }, [src, srcSmall]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (!video.currentSrc) {
        const small = srcSmall && window.matchMedia("(max-width: 767px)").matches;
        video.src = small ? srcSmall : src;
      }
      video.muted = true;
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-navy">
        <Image src={poster} alt="" fill priority sizes="100vw" className="object-cover" style={{ objectPosition: position }} />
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
