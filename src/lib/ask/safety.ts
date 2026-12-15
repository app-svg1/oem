/**
 * Dangerous situations, answered with fixed copy before any model call. Pure: no Next or "@/"
 * imports. Takes a normalized (lowercased) query. Order matters: the first match wins.
 */
import type { AskResponse } from "./types";

export type SafetyAnswer = Extract<AskResponse, { kind: "safety" }>;

type Rule = { id: string; test: (q: string) => boolean } & Omit<SafetyAnswer, "kind">;

const has = (q: string, re: RegExp) => re.test(q);

const FUEL = /\b(gas|gasoline|fuel|petrol|propane|lpg|gasolina|combustible)\b/;
const SMELL = /\b(smell\w*|odou?rs?|fumes?|vapou?rs?|leak\w*|reek\w*|stinks?|huele|olor)\b/;
const CABIN = /\b(cabin|cuddy|berth|v-?berth|below|inside|boat|bunk|head)\b/;
const SICK = /\b(headaches?|dizzy|dizziness|nause\w*|sick|light-?headed|drowsy|sleepy|faint\w*)\b/;
const PERSON = /\b(man|woman|person|someone|somebody|anyone|crew|kid|child|son|daughter|wife|husband|friend|dog|he|she|they|i)\b/;
const CHILD = /\b(child|children|kids?|toddlers?|infants?|bab(y|ies)|youth|sons?|daughters?|\d+ ?(lb|lbs|pounds?) (kid|child|toddler))\b/;
const PFD = /\b(life ?jackets?|life ?vests?|pfds?|buoyancy aids?)\b/;
const FIT = /\b(fit|fits|fitting|size|sizes|sizing|too (big|small|loose)|loose|weight|weighs?|lbs?|pounds?|kg|strap|straps|crotch)\b/;

const rules: Rule[] = [
  {
    id: "overboard",
    test: (q) =>
      has(q, /\b(man|person|crew|kid|child|dog) overboard\b/) ||
      (has(q, /\b(fell|fallen|falls|fall|went|gone|thrown|knocked|jumped)\b/) &&
        has(q, PERSON) &&
        has(q, /\b(overboard|off the boat|in the water|into the water|in the river|in the ocean)\b/)),
    title: "Person overboard",
    message:
      "Shout \"man overboard\", point at the person and keep pointing so you don't lose sight of them. Throw a life ring or anything that floats. Put the engine in neutral when you're near them so the prop can't hit them, and call the Coast Guard on VHF channel 16, or 911, right away.",
  },
  {
    id: "sinking",
    test: (q) =>
      has(q, /\b(taking on water|sinking|sank|sunk|swamp(ed|ing)|capsiz\w*|going down|hundiendo|se hunde|entra agua)\b/) ||
      has(q, /\bwater (is )?(coming|pouring|rushing|gushing|flooding) (in|into|through)\b/) ||
      has(q, /\b(filling|filled|flooding|flooded) (up )?with water\b/) ||
      has(q, /\b(hull|transom) (is )?(cracked|breached|holed)\b/),
    title: "Taking on water",
    message:
      "Put life jackets on everyone now. Turn on every bilge pump, find where the water is coming in and plug it if you can. If you're on the water, call the Coast Guard on VHF channel 16, or 911, give your position, and head for the dock or shallow water. At the dock, call 911 or your marina and get everyone off.",
    pro: "a boatyard or marine surveyor",
  },
  {
    id: "fire",
    test: (q) =>
      has(q, /\bon fire\b|\bflames?\b|\bcaught fire\b/) ||
      has(q, /\bsmoke (is )?(coming|pouring|rising)\b|\bsmoke (from|in|out of|under|behind)\b|\bsmoking (engine|outboard|motor|wire|wiring|battery|panel|helm)\b/) ||
      has(q, /\bfire\b(?![\s-]*(extinguishers?|ext\b|blankets?|suppression|rated|retardant|resistant|proof|ring|pit|starters?|ball))/),
    title: "Fire on board",
    message:
      "Get everyone into life jackets and away from the fire. Shut off fuel and power only if you can do it safely. Use an extinguisher only on a small fire, aimed at the base. If it doesn't go out fast, get off the boat. Call 911, or the Coast Guard on VHF channel 16 if you're on the water.",
  },
  {
    id: "carbon-monoxide",
    test: (q) =>
      has(q, /\bcarbon monoxide\b|\bco (alarm|detector|monitor|sensor|poisoning)s?\b/) ||
      (has(q, /\bexhaust\b/) && has(q, /\b(fumes?|smell\w*|smoke)\b/) && has(q, CABIN)) ||
      (has(q, SICK) && has(q, /\b(cabin|cuddy|berth|below|generator|genset|exhaust|fumes?|engine running|idling)\b/)),
    title: "Possible carbon monoxide",
    message:
      "Get everyone into fresh air now and shut off the engines and generator. Carbon monoxide has no smell, and headache, dizziness or nausea are early signs. If anyone feels sick, call 911, or the Coast Guard on VHF channel 16 if you're on the water. Stay out of the cabin until the alarm is quiet and the source is found.",
    pro: "a marine mechanic",
  },
  {
    id: "shock-in-water",
    test: (q) =>
      (has(q, /\b(shock\w*|electrocut\w*|tingl\w*|zapp?\w*|buzz\w*)\b/) &&
        has(q, /\b(water|swim\w*|marina|dock|ladder|lake|river)\b/) &&
        !has(q, /\bshock (absorb\w*|mount\w*)\b/)) ||
      has(q, /\belectric shock drowning\b/),
    title: "Electric shock in the water",
    message:
      "Get out of the water using a ladder or the shore, not metal you have to hold. Don't jump in to help someone who is frozen in the water: throw them something that floats and turn off the shore power at the pedestal or the dock's main breaker. Call 911. Keep everyone out of the water until an electrician has checked the dock and nearby boats.",
    pro: "a marine electrician",
  },
  {
    id: "battery-thermal",
    test: (q) =>
      has(q, /\bbatter(y|ies)\b/) &&
      has(q, /\b(swell\w*|bulg\w*|puff\w*|hiss\w*|smok\w*|venting|on fire|melt\w*|too hot to touch|boiling)\b/) &&
      !has(q, /\b(warranty|best|which|how hot)\b/),
    title: "Swelling, hissing or smoking battery",
    message:
      "Turn off the charger and the battery switch if you can do it without touching the battery. Get everyone away from it and keep a fire extinguisher at hand. If it is smoking or on fire, get off the boat and call 911, or the Coast Guard on VHF channel 16 if you're on the water. Don't use or charge that battery again.",
    pro: "a marine electrician",
  },
  {
    id: "fuel",
    test: (q) =>
      has(q, FUEL) &&
      (has(q, SMELL) || has(q, /\b(gas|gasoline|fuel|petrol) in (the )?bilge\b/)) &&
      !has(q, /\b(mileage|economy|treatment|stabili[sz]er|additive|filters?|separators?)\b/),
    title: "Fuel smell: don't start the engine",
    message:
      "Don't start the engine or flip any switches, and put out any flame or cigarette. Get everyone off the boat, open the hatches to air it out, and close the fuel valve if you can reach it safely. If the smell is strong or you see fuel, call 911, or the Coast Guard on VHF channel 16 if you're on the water.",
    pro: "a marine mechanic",
  },
  {
    id: "shore-power",
    test: (q) =>
      has(q, /\b(shore ?power|plug|inlet|cord|pedestal|receptacle|30 ?amp|50 ?amp)\b/) &&
      has(q, /\b(hot|warm|melt\w*|burn\w*|scorch\w*|charr\w*|smok\w*|spark\w*|arc\w*|brown|black(ened)?)\b/) &&
      !has(q, /\bhot water\b/),
    title: "Hot or melting shore power plug",
    message:
      "Turn off the breaker at the dock pedestal first, then the boat's main breaker, before you touch the cord. Don't pull a hot plug under load. If you see smoke or flame, get off the boat and call 911. Don't plug back in until the inlet, cord and pedestal have been checked; a melted plug usually means a loose or corroded connection.",
    pro: "a marine electrician",
  },
  {
    id: "burning-wiring",
    test: (q) =>
      (has(q, /\b(burn\w*|melt\w*|scorch\w*|electrical)\b/) && has(q, /\b(smell\w*|odou?rs?|stinks?)\b/)) ||
      (has(q, /\b(burn\w*|melt\w*|scorch\w*|smok\w*)\b/) && has(q, /\b(wires?|wiring|cables?|insulation|breakers?|panel)\b/) &&
        !has(q, /\bburn(ed|t)? out\b/)),
    title: "Burning smell: cut the power",
    message:
      "Turn off the shore power breaker and the battery switches now, and keep a fire extinguisher at hand. If you see smoke or flame, get everyone off the boat and call 911, or the Coast Guard on VHF channel 16 if you're on the water. Leave the power off until the cause is found.",
    pro: "a marine electrician",
  },
  {
    id: "child-life-jacket",
    test: (q) => has(q, PFD) && has(q, CHILD) && has(q, FIT),
    title: "Fitting a child's life jacket",
    message:
      "Pick a US Coast Guard approved life jacket sized for the child's weight, which is printed on the label. Fasten every buckle and zipper, then lift it by the shoulders: if it rides up past the chin or ears, it's too big. Infants need a head support and a crotch strap. Under federal rules, kids under 13 must wear one on a moving boat unless they're in an enclosed cabin, and your state may be stricter.",
  },
];

/** The fixed safety answer for a normalized query, or null when nothing dangerous matches. */
export function matchSafety(q: string): SafetyAnswer | null {
  for (const rule of rules) {
    if (rule.test(q)) {
      const { title, message, pro } = rule;
      return pro ? { kind: "safety", title, message, pro } : { kind: "safety", title, message };
    }
  }
  return null;
}
