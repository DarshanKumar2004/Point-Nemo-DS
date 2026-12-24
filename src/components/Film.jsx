import { useEffect, useRef, useState } from "react";
import { FILM } from "@/data/gallery";

/**
 * The film always plays: silent, looping, with nothing drawn over it and nothing to tap. It rests only
 * while it is off screen. Some phones refuse to start any video by themselves (an iPhone in Low Power
 * Mode does), and then draw a play button on it. So the video stays hidden until it is really playing.
 * Until then the still shows, and if the phone refuses, a moving picture of the same film takes over.
 */
export default function Film() {
  const video = useRef(null);
  const [state, setState] = useState("still"); // still, playing or refused
  useEffect(() => {
    // Someone who has asked their phone for less motion gets the still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const v = video.current;
    let seen = false;
    // React sets these as properties only, and iPhones look for the attributes too.
    v.defaultMuted = true;
    v.muted = true;
    v.setAttribute("muted", "");
    const play = () => {
      if (!seen || document.hidden || !v.paused) return;
      v.play().then(() => setState("playing"), (e) => { if (e.name === "NotAllowedError") setState("refused"); });
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) play(); else v.pause();
    }, { threshold: 0.15 });
    io.observe(v.parentElement);
    // Anything that stops it, such as a call or another app, only stops it for a moment. A refused
    // video may start at the shopper's next tap anywhere on the page.
    v.addEventListener("pause", play);
    document.addEventListener("visibilitychange", play);
    document.addEventListener("click", play);
    return () => {
      io.disconnect();
      v.removeEventListener("pause", play);
      document.removeEventListener("visibilitychange", play);
      document.removeEventListener("click", play);
    };
  }, []);
  return (
    <div className="film" role="img" aria-label={FILM.alt}>
      <img src={state === "refused" ? FILM.fallback : FILM.poster} width={FILM.width} height={FILM.height} alt="" draggable="false" />
      <video ref={video} className={state === "playing" ? "on" : undefined} src={FILM.src} muted loop playsInline preload="metadata" disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" />
    </div>
  );
}
