// The product page's pictures, in order. To add one, import the file and add a line.
// kind "hero" is the opening picture and follows the chosen color; "lineup" shows every color. Anything else is a picture.
// `ratio` is width over height, for the enlarged view; 0.84 unless it says otherwise.
import fullSet from "@/assets/full-set.webp";
import selfUse from "@/assets/self-use.webp";
import chamber from "@/assets/chamber.webp";
import openSide from "@/assets/open-side.webp";
import clearHead from "@/assets/clear-head.webp";
import usbC from "@/assets/usb-c.webp";
import film from "@/assets/film.mp4";
import { setById } from "@/data/trimmer";
import poster from "@/assets/film-poster.webp";
import fallback from "@/assets/film-fallback.webp";

// The film in its own section under the product. To swap it, replace src/assets/film.mp4 and
// film-poster.webp, set the new width and height here, and remake film-fallback.webp, the moving picture
// for phones that won't start a video by themselves:
//   ffmpeg -i film.mp4 -vf "fps=9,scale=390:-2" -c:v libwebp_anim -q:v 40 -loop 0 film-fallback.webp
export const FILM = { src: film, poster, fallback, width: 540, height: 960, alt: "A short silent film of the trimmer, its chamber and its four colors" };

// One picture of everything in The Full Ritual, for the gallery, the home page and the add-on details:
// { src, label, alt, caption }. Null leaves it out of all three.
export const FULL_SET = setById("ritual") ? {
  src: fullSet,
  width: 892,
  height: 1062,
  label: "The Full Ritual, case included",
  alt: "A smiling woman at a table with the black trimmer held to her long, dark hair, the ends of the section in her other hand and a clip on each side of her head. On the table are a pink trimmer, two more clips, a scrunchie and the zip case",
  caption: "Everything in The Full Ritual. This picture is made with AI, so sizes and shades can differ from the real pieces. The clips you get are black, and you pick the colors of the trimmers and scrunchie.",
} : null;

export const GALLERY = [
  { id: "hero", kind: "hero", ratio: 0.8, label: "The trimmer" },
  { id: "self-use", ratio: 0.8, src: selfUse, label: "In use", alt: "A woman holding the black trimmer to a section of her own long, dark hair by a window" },
  // Only while The Full Ritual is on sale: it shows every piece of that set.
  ...(FULL_SET ? [{ id: "full-set", ratio: FULL_SET.width / FULL_SET.height, src: FULL_SET.src, label: FULL_SET.label, alt: FULL_SET.alt }] : []),
  { id: "chamber", ratio: 1, src: chamber, label: "The clear chamber", alt: "Close view of the clear chamber with fine clippings at the bottom" },
  { id: "open-side", src: openSide, label: "Open, from the side", alt: "The black trimmer from the side with its guide plate open, ready for a section of hair" },
  { id: "clear-head", src: clearHead, label: "The blades up close", alt: "The clear head of the trimmer lying down, with the comb and blade inside" },
  { id: "usb-c", src: usbC, label: "The charging port", alt: "The flat end of the trimmer with a white USB-C cable plugged in" },
  { id: "lineup", kind: "lineup", label: "All four colors" },
];
export const SET_PICTURE = Math.max(0, GALLERY.findIndex((g) => g.id === "full-set"));
