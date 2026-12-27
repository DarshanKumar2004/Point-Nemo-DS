// The product page's pictures, in order. To add one, import the file and add a line.
// kind "hero" is the opening picture and follows the chosen color; "lineup" shows every color. Anything else is a picture.
// `ratio` is width over height, for the enlarged view; 0.84 unless it says otherwise.
import fullSet from "@/assets/full-set.webp";
import selfUse from "@/assets/self-use.webp";
import chamber from "@/assets/chamber.webp";
import openSide from "@/assets/open-side.webp";
import clearHead from "@/assets/clear-head.webp";
import usbC from "@/assets/usb-c.webp";
import filmDetails from "@/assets/film-details.mp4";
import { setById } from "@/data/trimmer";
import poster from "@/assets/film-poster.webp";
import fallback from "@/assets/film-fallback.webp";

// The film in its own section under the product: its parts, played in order. The first is the clip of the
// trimmer in use, kept in the store's Wix media library. The poster is that clip's first frame. The fallback
// is a moving picture for phones that won't start a video by themselves.
const GLIDE = "https://video.wixstatic.com/video/abe5f2_f609a34234894ed4a665ad9a20f50350/720p/mp4/file.mp4";
export const FILM = { parts: [GLIDE, filmDetails], poster, fallback, width: 540, height: 960, alt: "A short silent film: a woman glides the trimmer down a section of her hair, then the clear chamber and the four colors" };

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
