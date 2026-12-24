import { PREVIEW } from "@/data/trimmer";

/** One row of colors to pick from, with the picked one named. `quiet` when the label already shows above. */
export default function Swatches({ value, onPick, name, label, options, sample, quiet }) {
  return (
    <fieldset className="swatches">
      <legend><span className={quiet ? "sr" : undefined}>{label}: </span><strong>{options.find((c) => c.id === value)?.name}</strong>{PREVIEW && sample && <small>{sample}</small>}</legend>
      <div>
        {options.map((c) => (
          <label key={c.id} title={c.name}>
            <input type="radio" name={name} value={c.id} checked={c.id === value} onChange={() => onPick(c.id)} aria-label={c.name} />
            <span style={{ background: c.swatch }} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
