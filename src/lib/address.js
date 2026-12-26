// Checks that a delivery address looks real, before the shopper goes on to pay. It only ever warns:
// a lookup that finds nothing, or that doesn't answer in time, never stops an order.
//
// US addresses are looked up in the US Census Bureau's public address list, and UK postcodes in
// postcodes.io. Only the street, city, state and ZIP, or only the postcode, are sent: no name, email,
// phone or apartment. The privacy page says so. Both are free and need no key.
import { countryBy, nation, postFits } from "@/data/regions";

const LIMIT = 5000;
const CENSUS = "https://geocoding.geo.census.gov/geocoder/locations/address";

/**
 * The Census service answers only as a script. It runs inside a sandboxed frame with no access to
 * this page, and hands back plain data.
 */
function census({ street, city, region, post }) {
  return new Promise((resolve, reject) => {
    const url = `${CENSUS}?${new URLSearchParams({ street, city, state: region, zip: post.slice(0, 5), benchmark: "Public_AR_Current", format: "jsonp", callback: "found" })}`;
    const frame = document.createElement("iframe");
    frame.hidden = true;
    frame.setAttribute("sandbox", "allow-scripts");
    frame.srcdoc = `<script>
      const tell = (m) => parent.postMessage(m, "*");
      function found(r) { tell({ matches: (r.result && r.result.addressMatches || []).map((m) => m.addressComponents) }); }
      const s = document.createElement("script");
      s.referrerPolicy = "no-referrer";
      s.onerror = () => tell({ failed: true });
      s.src = ${JSON.stringify(url)};
      document.head.appendChild(s);
    </script>`;
    let timer = 0;
    const end = (fn, value) => { window.clearTimeout(timer); window.removeEventListener("message", heard); frame.remove(); fn(value); };
    function heard(e) {
      if (e.source !== frame.contentWindow) return;
      if (Array.isArray(e.data?.matches)) end(resolve, e.data.matches);
      else end(reject, new Error("no answer"));
    }
    window.addEventListener("message", heard);
    timer = window.setTimeout(() => end(reject, new Error("too slow")), LIMIT);
    document.body.appendChild(frame);
  });
}

/** The nation a UK postcode is in, or false when there is no such postcode. */
async function ukPostcode(post) {
  const res = await fetch(`https://api.postcodes.io/postcodes/${encodeURIComponent(post.replace(/\s/g, ""))}`, { signal: AbortSignal.timeout(LIMIT), referrerPolicy: "no-referrer" });
  if (res.status === 404) return false;
  if (!res.ok) throw new Error("no answer");
  return (await res.json()).result?.country;
}

const title = (s) => String(s ?? "").toLowerCase().replace(/(^|[\s-])\w/g, (c) => c.toUpperCase());

async function look(a) {
  const country = countryBy(a.country);
  if (!postFits(a.country, a.region, a.post)) {
    const region = country.regions.find((r) => r.code === a.region)?.name;
    return { why: `${a.post.toUpperCase()} doesn't look like a ${region} ${country.post.replace(/^P/, "p")}.` };
  }
  // Houses in the UK can have a name instead of a number.
  if (a.country !== "GB" && !/\d/.test(a.street)) return { why: "There's no house or building number in it." };
  try {
    if (a.country === "GB") {
      const found = await ukPostcode(a.post);
      return { region: nation(a.post, found), ...(found === false && { why: "We couldn't find that postcode." }) };
    }
    // The Census list holds buildings, not PO boxes.
    if (a.country === "US" && !/\bp\.?\s*o\.?\s*box\b/i.test(a.street)) {
      const matches = await census(a);
      if (!matches.length) return { why: "We couldn't find it in the US address list. Very new homes can be missing from it." };
      // A big building can have a ZIP of its own, so one nearby (same first 3 digits) is fine.
      const near = (m) => m.state === a.region && m.zip?.slice(0, 3) === a.post.slice(0, 3);
      if (!matches.some(near)) {
        const m = matches[0];
        return { why: "The US address list has that street in another place.", fix: { city: title(m.city), region: m.state, post: m.zip } };
      }
    }
  } catch {
    /* No answer: let it through. */
  }
  return a.country === "GB" ? { region: nation(a.post) } : {};
}

const known = new Map();
/**
 * { why, fix? } when an address looks wrong, and { region } for the UK, where the postcode tells it.
 * The same address is only looked up once.
 */
export function checkAddress(a) {
  const key = [a.country, a.street, a.city, a.region, a.post].join("|").toLowerCase();
  if (!known.has(key)) known.set(key, look(a));
  return known.get(key);
}
