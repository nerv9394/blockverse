// "You" in English lines. A line is written once, about $N ("$N leaps back and clasps his hands"), and shown to the one it
// is about with 你 in that place. Chinese needs nothing more; English does: You leap back and clasp your hands.
import { locale, t as tr } from "./i18n.js";

const ODD: Record<string, string> = { is: "are", has: "have", was: "were", does: "do", goes: "go" };
/** Third-person verbs the lines use after a first one ("leaps back and clasps…"); a noun in -s is never touched. */
const VERBS = new Set(("turns gives swings strikes lowers sways raises shakes flicks sees drops is roars crosses circles blocks steps leaps has laughs feints looks bellows "
  + "whirls forms treads shrinks touches points thrusts rears pretends crouches nods grunts parries claps bares sweeps returns lunges twists seems moves punches brings "
  + "ducks springs darts sets staggers draws waves bounds spins uses walks spreads reaches growls drags smiles sneers swipes splits guides seizes feels grips clasps cries "
  + "drinks shouts cowers goes snaps opens dives slips tries charges starts heaves wields folds levels lifts grabs reels chants grins sinks stamps pounces spits greets "
  + "hooks rides loses frowns lets hurries presses lays skims swats drifts mutters leans howls kicks jumps tosses stands falls shifts rises meets slides pushes hops dodges "
  + "beats screams winces jolts lands catches takes makes pulls throws bows says sends comes gets holds turns runs rolls stabs slashes chops drives aims puts knocks cuts").split(" "));
function plain(v: string): string {
  if (ODD[v]) return ODD[v];
  if (/[^aeiou]ies$/.test(v)) return `${v.slice(0, -3)}y`;
  if (/(ss|sh|ch|x|zz)es$/.test(v)) return v.slice(0, -2);
  return v.replace(/s$/, "");
}
/** Puts 你 / You where `slot` (such as "$N") stands, with the words round it agreeing. */
export function asYou(text: string, slot: string): string {
  if (locale() !== "en") return text.split(slot).join(tr("你"));
  // one sentence at a time: a verb further on belongs to You only while You is the one doing things
  return text.split(/(?<=[.!?;:]["']?\s*|\n)/).map((part) => {
    let doing = false;
    return part.split(slot).map((bit, i) => {
      if (i === 0) return bit;
      const before = part.split(slot).slice(0, i).join(slot);
      const start = !/[\w\p{L}$,]/u.test(before.replace(/["'(\s]+$/, ""));
      if (/^['’]s\b/.test(bit)) return (start ? "Your" : "your") + bit.slice(2);
      const m = bit.match(/^((?: \w+ly)?,? )(\w+)/);
      if (m && (VERBS.has(m[2]) || (start && /[a-z]s$/.test(m[2]) && !/^(twice|unawares|always|as|this)$/.test(m[2])))) {
        doing = true;
        bit = m[1] + plain(m[2]) + bit.slice(m[0].length);
      }
      if (doing) bit = bit.replace(/(, and |, | and | then )(\w+)/g, (all, j: string, v: string) => (VERBS.has(v) ? j + plain(v) : all)).replace(/\b(his|her|their) (?=\w)/g, "your ");
      return (start ? "You" : "you") + bit;
    }).join("");
  }).join("");
}
