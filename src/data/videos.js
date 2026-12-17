/**
 * Product videos (web-compressed copies of the ad videos), hosted in the Base44 media library.
 * Paste each asset URL into `url`; any video left blank is skipped everywhere it's used.
 * `ratio` is width/height of the file, so cards keep the video's real shape.
 */
export const VIDEOS = {
  ugcMe: { url: `${import.meta.env.BASE_URL}media/39feff5c2_ugc-me-1x1.mp4`, ratio: 1, label: "Have you seen this?" },
  pov: { url: `${import.meta.env.BASE_URL}media/70a3952ca_ugc-pov-9x16.mp4`, ratio: 9 / 16, label: "A toy that listens" },
  lifestyle: { url: `${import.meta.env.BASE_URL}media/c7b7b4d9c_ad-lifestyle-4x5.mp4`, ratio: 4 / 5, label: "Christmas morning" },
  reveal: { url: `${import.meta.env.BASE_URL}media/ab508292a_ad-reveal-4x5.mp4`, ratio: 4 / 5, label: "Say it. Print it." },
  ipad: { url: `${import.meta.env.BASE_URL}media/415f06c1d_ad-ipad-4x5.mp4`, ratio: 4 / 5, label: "Not another iPad" },
};

/** The reel on the landing page, in viewing order. */
export const REEL = [VIDEOS.pov, VIDEOS.lifestyle, VIDEOS.reveal, VIDEOS.ipad].filter((v) => v.url);

/** Videos mixed into the product carousel (after the first few photos, never in slot 2). */
export const GALLERY_VIDEOS = [VIDEOS.lifestyle].filter((v) => v.url);
