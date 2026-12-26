// The five countries checkout ships to, and what an address needs in each. `code` is what Wix calls
// the state (US-TX). The UK and New Zealand have none on a parcel label.
const list = (s) => s.split(",").map((x) => { const [code, name] = x.trim().split(":"); return { code, name }; });

export const COUNTRIES = [
  {
    code: "US", name: "United States", dial: "1", city: "City", region: "State", post: "ZIP code", digits: true,
    pattern: "[0-9]{5}(-[0-9]{4})?", hint: "A ZIP code has 5 digits, like 77058",
    regions: list("AL:Alabama,AK:Alaska,AZ:Arizona,AR:Arkansas,CA:California,CO:Colorado,CT:Connecticut,DE:Delaware,DC:District of Columbia,FL:Florida,GA:Georgia,HI:Hawaii,ID:Idaho,IL:Illinois,IN:Indiana,IA:Iowa,KS:Kansas,KY:Kentucky,LA:Louisiana,ME:Maine,MD:Maryland,MA:Massachusetts,MI:Michigan,MN:Minnesota,MS:Mississippi,MO:Missouri,MT:Montana,NE:Nebraska,NV:Nevada,NH:New Hampshire,NJ:New Jersey,NM:New Mexico,NY:New York,NC:North Carolina,ND:North Dakota,OH:Ohio,OK:Oklahoma,OR:Oregon,PA:Pennsylvania,PR:Puerto Rico,RI:Rhode Island,SC:South Carolina,SD:South Dakota,TN:Tennessee,TX:Texas,UT:Utah,VT:Vermont,VA:Virginia,WA:Washington,WV:West Virginia,WI:Wisconsin,WY:Wyoming"),
  },
  {
    code: "GB", name: "United Kingdom", dial: "44", city: "Town or city", post: "Postcode",
    pattern: "[A-Za-z]{1,2}[0-9][A-Za-z0-9]? ?[0-9][A-Za-z]{2}", hint: "A full postcode, like SW1A 2AA",
  },
  {
    code: "CA", name: "Canada", dial: "1", city: "City", region: "Province", post: "Postal code",
    pattern: "[A-Za-z][0-9][A-Za-z][ \\-]?[0-9][A-Za-z][0-9]", hint: "A full postal code, like K1A 0B1",
    regions: list("AB:Alberta,BC:British Columbia,MB:Manitoba,NB:New Brunswick,NL:Newfoundland and Labrador,NT:Northwest Territories,NS:Nova Scotia,NU:Nunavut,ON:Ontario,PE:Prince Edward Island,QC:Quebec,SK:Saskatchewan,YT:Yukon"),
  },
  {
    code: "AU", name: "Australia", dial: "61", city: "Suburb", region: "State", post: "Postcode", digits: true,
    pattern: "[0-9]{4}", hint: "A postcode has 4 digits, like 2600",
    regions: list("ACT:Australian Capital Territory,NSW:New South Wales,NT:Northern Territory,QLD:Queensland,SA:South Australia,TAS:Tasmania,VIC:Victoria,WA:Western Australia"),
  },
  {
    code: "NZ", name: "New Zealand", dial: "64", city: "Town or city", post: "Postcode", digits: true,
    pattern: "[0-9]{4}", hint: "A postcode has 4 digits, like 6011",
  },
];
export const countryBy = (code) => COUNTRIES.find((c) => c.code === code);

// Which states a postal code can belong to, by how it starts. The longest start that matches wins.
const STARTS = {
  US: {
    0: "CT MA ME NH NJ NY RI VT", "006": "PR", "007": "PR", "009": "PR", 1: "DE NY PA", 2: "DC MD NC SC VA WV", 3: "AL FL GA MS TN",
    4: "IN KY MI OH", 5: "IA MN MT ND SD WI", 569: "DC", 6: "IL KS MO NE", 7: "AR LA OK TX", 8: "AZ CO ID NM NV UT WY", 885: "TX", 9: "AK CA HI OR WA",
  },
  CA: { A: "NL", B: "NS", C: "PE", E: "NB", G: "QC", H: "QC", J: "QC", K: "ON", L: "ON", M: "ON", N: "ON", P: "ON", R: "MB", S: "SK", T: "AB", V: "BC", X: "NT NU", Y: "YT" },
  AU: { "02": "ACT", "08": "NT", "09": "NT", 1: "NSW", 2: "NSW ACT", 3: "VIC NSW", 4: "QLD NSW", 5: "SA", 6: "WA", 7: "TAS", 8: "VIC", 9: "QLD" },
};
/** False only when a postal code can't be in that state. */
export function postFits(country, region, post) {
  const starts = STARTS[country];
  if (!starts || !region) return true;
  const p = post.trim().toUpperCase();
  for (let n = 3; n > 0; n -= 1) {
    const states = starts[p.slice(0, n)];
    if (states) return states.split(" ").includes(region);
  }
  return false;
}
