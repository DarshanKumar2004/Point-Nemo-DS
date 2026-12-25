import TrimmerArt from "@/art/TrimmerArt";
import { photoOf, pieceById } from "@/data/trimmer";

/** The real photo of a piece in the color picked for it. `colour` is a color id. */
export default function PieceArt({ kind, colour, title = "", className = "piece" }) {
  if (kind === "trimmer") return <TrimmerArt colour={colour} title={title} className={className} />;
  const src = photoOf(pieceById(kind), colour);
  return <img className={className} src={src} alt={title} width="420" height="420" draggable="false" />;
}
