import black from "@/assets/black.webp";
import red from "@/assets/red.webp";
import pink from "@/assets/pink.webp";
import white from "@/assets/white.webp";

// The supplier's own pictures of model S666, cut out of their dark backdrop. 206 x 877.
const PICTURES = { black, red, pink, white };

export default function TrimmerArt({ colour = "black", title = "", className }) {
  return <img className={className} src={PICTURES[colour] || black} alt={title} width="206" height="877" draggable="false" />;
}
