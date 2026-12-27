import { useEffect, useRef, useState } from "react";
import { FILM } from "@/data/gallery";

/**
 * The film always plays: silent, looping, with nothing drawn over it and nothing to tap. It rests only
 * while it is off screen. Its parts are separate files that play one after the other, and the last frame
 * of one stays up until the next is really playing. A part that can't be loaded is left out.
 * Some phones refuse to start any video by themselves (an iPhone in Low Power Mode does), and then draw a
 * play button on it. So a video stays hidden until it is really playing. Until then the still shows, and
 * if the phone refuses, a moving picture of the film takes over.
 */
export default function Film() {
  const box = useRef(null);
  const [state, setState] = useState("still"); // still, playing or refused
  const [on, setOn] = useState(0); // the part being shown
  useEffect(() => {
    // Someone who has asked their phone for less motion gets the still.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const parts = [...box.current.querySelectorAll("video")];
    const broken = new Set(parts.flatMap((v, i) => (v.error ? [i] : [])));
    let at = 0;
    let seen = false;
    const play = () => {
      const now = at;
      const v = parts[now];
      if (!seen || document.hidden || !v.paused || v.ended || broken.has(now)) return;
      v.play().then(
        () => { if (now === at) { setOn(now); setState("playing"); } parts.forEach((p) => { p.preload = "auto"; }); },
        (e) => { if (e.name === "NotAllowedError") setState("refused"); },
      );
    };
    const next = () => {
      if (broken.size === parts.length) return;
      do at = (at + 1) % parts.length; while (broken.has(at));
      parts[at].currentTime = 0;
      play();
    };
    const drop = parts.map((v, i) => () => { broken.add(i); if (i === at) next(); });
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) play(); else parts[at].pause();
    }, { threshold: 0.15 });
    parts.forEach((v, i) => {
      // React sets these as properties only, and iPhones look for the attributes too.
      v.defaultMuted = true;
      v.muted = true;
      v.setAttribute("muted", "");
      // Anything that stops it, such as a call or another app, only stops it for a moment.
      v.addEventListener("pause", play);
      v.addEventListener("ended", next);
      v.addEventListener("error", drop[i]);
    });
    if (broken.has(at)) next();
    io.observe(box.current);
    // A refused video may start at the shopper's next tap anywhere on the page.
    document.addEventListener("visibilitychange", play);
    document.addEventListener("click", play);
    return () => {
      io.disconnect();
      parts.forEach((v, i) => {
        v.removeEventListener("pause", play);
        v.removeEventListener("ended", next);
        v.removeEventListener("error", drop[i]);
      });
      document.removeEventListener("visibilitychange", play);
      document.removeEventListener("click", play);
    };
  }, []);
  return (
    <div className="film" role="img" aria-label={FILM.alt} ref={box}>
      <img src={state === "refused" ? FILM.fallback : FILM.poster} width={FILM.width} height={FILM.height} alt="" draggable="false" />
      {FILM.parts.map((src, i) => (
        <video key={src} className={state === "playing" && on === i ? "on" : undefined} src={src} muted playsInline preload="metadata" disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" />
      ))}
    </div>
  );
}
