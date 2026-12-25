import PieceArt from "@/art/PieceArt";
import Swatches from "@/components/Swatches";
import { FULL_SET } from "@/data/gallery";
import { SETS, addOns, money } from "@/data/trimmer";

const inSets = (p) => SETS.filter((s) => s.items.includes(p)).map((s) => s.name).join(" and ");

/** What each add-on is, up close. The colors here are the same choice as in the buy box above. */
export default function Extras({ pick }) {
  if (!addOns.length) return null;
  return (
    <section className="band" id="extras">
      <div className={`wrap extras${FULL_SET ? " split even" : ""}`}>
        {FULL_SET && (
          <figure>
            <img className="pic" src={FULL_SET.src} width={FULL_SET.width} height={FULL_SET.height} style={{ aspectRatio: FULL_SET.width / FULL_SET.height }} loading="lazy" alt={FULL_SET.alt} />
            <figcaption className="fine">{FULL_SET.caption}</figcaption>
          </figure>
        )}
        <div>
          <h2>What goes with it</h2>
          <ul className="extra-list">
            {addOns.map((p) => (
              <li key={p.id}>
                <PieceArt kind={p.id} colour={pick.colourOf(p)} className="extra-pic" title={[p.title, p.colours.find((c) => c.id === pick.colourOf(p))?.name.toLowerCase()].filter(Boolean).join(", ")} />
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.why}</p>
                </div>
                <ul className="extra-facts">{p.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                {p.colours.length > 1 && <Swatches name={`extras-${p.id}`} label="Color" quiet options={p.colours} value={pick.colourOf(p)} onPick={(id) => pick.setColourOf(p, id)} />}
                <p className="fine">{p.setOnly ? `Comes with ${inSets(p)}. Not sold separately.` : `${inSets(p) ? `Included in ${inSets(p)}, or ` : ""}${money(p.price)} added to one trimmer.`}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
