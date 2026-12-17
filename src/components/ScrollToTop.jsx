import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { trackPageView } from "@/lib/pixel";

const getHashId = (hash) => {
  const rawId = hash.slice(1);

  try {
    return decodeURIComponent(rawId);
  } catch {
    return rawId;
  }
};

export default function ScrollToTop() {
  const { pathname, hash, search } = useLocation();
  const navigationType = useNavigationType();
  const prevPath = useRef(pathname);
  const firstLoad = useRef(true);

  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    const cameFrom = prevPath.current;
    prevPath.current = pathname;
    const isFirst = firstLoad.current;
    firstLoad.current = false;
    // Back/forward keeps the browser's own scroll position. The one exception is the very first
    // load with a #hash (an ad or a shared link to /#faq or /ai-voice-sticker-printer#buy): the
    // browser looks for the target before React has drawn it, so scroll there ourselves.
    if (navigationType === "POP" && !(isFirst && hash)) return;
    // The review-email link (?review=1#reviews) is scrolled by the reviews section itself, straight to the form.
    if (isFirst && new URLSearchParams(search).get("review") === "1") return;

    if (hash) {
      const id = getHashId(hash);
      // Arriving from another page (e.g. a home-page CTA): start the new page at the top while
      // it slides in, then glide DOWN to the target, so the shopper moves forward into the page
      // instead of being yanked back up from where they were.
      const crossPage = cameFrom !== pathname;
      if (crossPage) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "instant" : "smooth" });
      }, crossPage ? 420 : isFirst ? 350 : 50);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash, navigationType]);

  return null;
}
