// The product page's pictures, in order. To add one, import the file and add a line.
// kind "hero" is the opening picture and follows the chosen color; "lineup" shows every color. Anything else is a picture. `small` marks the maker's close-ups, which
// are only about 400 pixels wide, so a wide screen shows them at that size and not stretched.
import selfUse from "@/assets/self-use.webp";
import chamber from "@/assets/chamber.webp";
import openSide from "@/assets/open-side.webp";
import clearHead from "@/assets/clear-head.webp";
import usbC from "@/assets/usb-c.webp";
import film from "@/assets/film.mp4";
import poster from "@/assets/film-poster.webp";

// The film in its own section under the product. To swap it, replace src/assets/film.mp4 and
// film-poster.webp, and set the new width and height here.
export const FILM = { src: film, poster, width: 540, height: 960, alt: "A short silent film of the trimmer, its chamber and its four colors" };

export const GALLERY = [
  { id: "hero", kind: "hero", label: "The trimmer" },
  { id: "self-use", src: selfUse, label: "In use", alt: "A woman holding the black trimmer to a section of her own long, dark hair by a window" },
  { id: "chamber", src: chamber, label: "The clear chamber", alt: "Close view of the clear chamber with fine clippings at the bottom" },
  { id: "open-side", small: true, src: openSide, label: "Open, from the side", alt: "The black trimmer from the side with its guide plate open, ready for a section of hair" },
  { id: "clear-head", small: true, src: clearHead, label: "The blades up close", alt: "The clear head of the trimmer lying down, with the comb and blade inside" },
  { id: "usb-c", small: true, src: usbC, label: "The charging port", alt: "The flat end of the trimmer with a white USB-C cable plugged in" },
  { id: "lineup", kind: "lineup", label: "All four colors" },
];
