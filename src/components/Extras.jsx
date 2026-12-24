import PieceArt from "@/art/PieceArt";
import Swatches from "@/components/Swatches";
import fullSet from "@/assets/full-set.webp";
import { SETS, addOns, money } from "@/data/trimmer";

const inSets = (p) => SETS.filter((s) => s.items.includes(p)).map((s) => s.name).join(" and ");

/** What each add-on is, up close. The colors here are the same choice as in the buy box above. */
export default function Extras({ pick }) {
  if (!addOns.length) return null;
  return (
    <section className="band" id="extras">
      <div className="wrap split even extras">
        <figure>
          <img className="pic" src={fullSet} width="1080" height="1350" loading="lazy" alt="A woman trimming her own long, dark hair, with two clips in it and a scrunchie on her wrist. A zip case, a second trimmer and two more clips are on the table" />
          <figcaption className="fine">The Full Ritual in use, shown with a black and a pink trimmer, silver white clips and a champagne scrunchie. You pick your own colors.</figcaption>
        </figure>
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
                <p className="fine">{inSets(p) && `Part of ${inSets(p)}, or `}{money(p.price)} added to one trimmer.</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
