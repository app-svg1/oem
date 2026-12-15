/**
 * Dangerous situations, answered with fixed copy before any model call. Pure: no Next or "@/"
 * imports. Takes a normalized (lowercased) query. Order matters: the first match wins.
 */
import type { AskResponse } from "./types";

export type SafetyAnswer = Extract<AskResponse, { kind: "safety" }>;

type Rule = { id: string; test: (q: string) => boolean } & Omit<SafetyAnswer, "kind">;

const has = (q: string, re: RegExp) => re.test(q);

const FUEL = /\b(gas|gasoline|fuel|petrol|diesel|propane|lpg|gasolina|combustible)\b/;
const SMELL = /\b(smell\w*|odou?rs?|fumes?|vapou?rs?|reek\w*|stinks?|huele|olor)\b/;
const LEAK = /\b(leak\w*|drip\w*|spill\w*|pour\w*|fuga)\b/;
const EXHAUST_SPACE = /\b(cabin|cuddy|berth|v-?berth|below|inside|bunk|head|cockpit|stern|aft deck|swim platform|helm|console)\b/;
const SICK = /\b(headaches?|dizzy|dizziness|nause\w*|sick|light-?headed|drowsy|sleepy|faint\w*|passed out|confused)\b/;
/** Sick words that point at carbon monoxide rather than seasickness. */
const SICK_CO = /\b(headaches?|dizzy|dizziness|light-?headed|drowsy|faint\w*|passed out|confused)\b/;
const SEASICK = /\b(seasick\w*|sea sick\w*|motion sick\w*|rough|choppy|waves?|swell)\b/;
const EVERYONE = /\b(everyone|everybody|all of us|we all|we're all|we are all|whole family|both of us|kids are|crew is)\b/;
const PERSON = /\b(man|woman|person|someone|somebody|anyone|crew|kid|child|son|daughter|wife|husband|friend|dog|he|she|they|i)\b/;
const CHILD = /\b(child|children|kids?|toddlers?|infants?|bab(y|ies)|youth|sons?|daughters?|\d+ ?(lb|lbs|pounds?) (kid|child|toddler))\b/;
const PFD = /\b(life ?jackets?|life ?vests?|pfds?|buoyancy aids?)\b/;
const FIT = /\b(fit|fits|fitting|size|sizes|sizing|too (big|small|loose)|loose|weight|weighs?|lbs?|pounds?|kg|strap|straps|crotch)\b/;
/** Words that make "sinking" about fishing or anchoring, not the boat. */
const NOT_BOAT_SINKING = /\b(fishing|line|lures?|jigs?|weights?|sinkers?|anchors?|bait|rigs?|mud|sand|feeling)\b/;
const BOAT = /\b(boat|hull|bilge|vessel|skiff|pontoon|kayak|we|we're|i'm|transom|bow|stern)\b/;
/** Heat words strong enough on their own for a plug, cord or outlet. */
const HEAT_STRONG = /\b(melt\w*|burn\w*|scorch\w*|charr\w*|smok\w*|spark(s|ing|ed|y)?|arc(s|ing|ed)?|blackened|discolou?red|turn(ed|ing)? (brown|black)|(is|are|gone|went) (brown|black))\b/;
const HEAT = new RegExp(`${HEAT_STRONG.source}|\\b(hot|warm|overheat\\w*)\\b`);
const ELECTRICAL = /\b(outlets?|sockets?|receptacles?|breakers?|breaker panel|panel|wires?|wiring|cables?|terminals?|connections?|insulation|switch panel|fuse ?(block|panel)?)\b/;
/** Remove phrases that only look dangerous ("spark plug", "shock cord"). */
const clean = (q: string) =>
  q.replace(/\bspark ?plugs?\b/g, " ").replace(/\bshock[- ]?(cords?|absorb\w*|mount\w*|proof|resistant)\b/g, " ").replace(/\bhot water\b/g, " ");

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
      (has(q, /\b(taking on water|sinking|sank|sunk|swamp(ed|ing)|capsiz\w*|hundiendo|se hunde|entra agua)\b/) &&
        !(has(q, NOT_BOAT_SINKING) && !has(q, BOAT))) ||
      has(q, /\b(boat|we|we're|it's|it is|stern|bow) (is |are )?going down\b/) ||
      has(q, /\bwater (is )?(coming|pouring|rushing|gushing|flooding) (in|into|through)\b/) ||
      has(q, /\b(filling|filled|flooding|flooded) (up )?with water\b/) ||
      has(q, /\b(hull|transom) (is )?(cracked|breached|holed)\b/) ||
      (has(q, /\bhole in (the |my |our )?(hull|boat|bottom|transom)\b/) &&
        !has(q, /\b(drill\w*|cut\w*|install\w*|mount\w*|transducers?|thru-?hulls?|through-?hulls?)\b/)),
    title: "Taking on water",
    message:
      "Put life jackets on everyone now. Turn on every bilge pump, find where the water is coming in and plug it if you can. If you're on the water, call the Coast Guard on VHF channel 16, or 911, give your position, and head for the dock or shallow water. At the dock, call 911 or your marina and get everyone off.",
    pro: "a boatyard or marine surveyor",
  },
  {
    id: "fire",
    test: (q) =>
      has(q, /\bon fire\b|\bcaught fire\b|\b(humo|fuego|incendio|llamas)\b/) ||
      has(q, /\bflames?\b(?![\s-]*(decals?|graphics?|stickers?|wraps?|arrest[eo]rs?|retardant|resistant|proof|tamers?|kits?|paint\w*|design\w*))/) ||
      has(q, /\bsmoke (is )?(coming|pouring|rising)\b|\bsmoke (from|in|out of|under|behind)\b|\bsmoking (engine|outboard|motor|wire|wiring|battery|panel|helm)\b/) ||
      has(q, /\b(engine|engine room|engine compartment|outboard|motor|bilge|cabin|console|dash|helm|compartment|room)( room)? (is |are |keeps |started |starts )?smoking\b/) ||
      has(q, /\bfire\b(?![\s-]*(extinguishers?|ext\b|blankets?|suppression|rated|retardant|resistant|proof|ring|pit|starters?|ball))/),
    title: "Fire on board",
    message:
      "Get everyone into life jackets and away from the fire. Shut off fuel and power only if you can do it safely. Use an extinguisher only on a small fire, aimed at the base. If it doesn't go out fast, get off the boat. Call 911, or the Coast Guard on VHF channel 16 if you're on the water.",
  },
  {
    id: "carbon-monoxide",
    test: (q) =>
      has(q, /\bcarbon monoxide\b|\bco (alarm|detector|monitor|sensor|poisoning)s?\b/) ||
      (has(q, /\bexhaust\b/) && has(q, /\b(fumes?|smell\w*|smoke)\b/) && has(q, EXHAUST_SPACE)) ||
      (has(q, SICK) && has(q, /\b(cabin|cuddy|berth|below|generator|genset|exhaust|fumes?|engine running|idling)\b/)) ||
      (has(q, SICK_CO) && has(q, /\b(boat|aboard|on board|onboard)\b/) && !has(q, SEASICK)) ||
      (has(q, SICK) && has(q, EVERYONE) && !has(q, SEASICK)),
    title: "Possible carbon monoxide",
    message:
      "Get everyone into fresh air now and shut off the engines and generator. Carbon monoxide has no smell, and headache, dizziness or nausea are early signs. If anyone feels sick, call 911, or the Coast Guard on VHF channel 16 if you're on the water. Stay out of the cabin until the alarm is quiet and the source is found.",
    pro: "a marine mechanic",
  },
  {
    id: "shock-in-water",
    test: (q) =>
      (has(q, /\b(shock\w*|electrocut\w*|tingl\w*|zapp?\w*)\b/) && has(q, /\b(water|swim\w*|marina|dock|lake|river|in the water)\b/)) ||
      (has(q, /\bbuzz\w*\b/) && has(q, /\b(swim\w*|in the water)\b/)) ||
      has(q, /\belectric shock drowning\b/),
    title: "Electric shock in the water",
    message:
      "Swim away from the dock and boats, and get out at the shore or a spot with no metal; don't grab a metal ladder. Don't jump in after someone who is being shocked: throw them something that floats, cut the shore power at the pedestal or the dock's main breaker, and call 911. Keep everyone out of the water until a marine electrician has checked the dock and nearby boats.",
    pro: "a marine electrician",
  },
  {
    id: "shock-on-board",
    test: (q) =>
      has(q, /\b(shock\w*|electrocut\w*|zapp?\w*)\b/) &&
      has(q, /\b(touch\w*|outboard|engine|motor|rails?|ladder|boat|metal|helm|wheel|steering|hull|stern drive|sterndrive|lower unit)\b/),
    title: "Getting shocks from the boat",
    message:
      "Stop touching metal on the boat and keep everyone out of the water around it. Turn off the shore power at the dock pedestal, then the boat's main breaker, and unplug the cord. A shock from the boat means current is leaking where it shouldn't, and it can make the water around the boat dangerous too. Don't plug back in until a marine electrician has found the fault.",
    pro: "a marine electrician",
  },
  {
    id: "battery-thermal",
    test: (q) =>
      has(q, /\bbatter(y|ies)\b/) &&
      !has(q, /\bbattery (switch|charger|box|tray|terminal|monitor)s?\b/) &&
      (has(q, /\b(swell\w*|swollen|bulg\w*|puff\w*|hiss\w*|smok\w*|venting|on fire|fire|melt\w*|too hot to touch|boiling|explod\w*|exploded|blew up|burst|rotten eggs?|sulfur\w*|sulphur\w*)\b/) ||
        has(q, /\b(is|are|gets|getting|got|feels|feel|runs|running|very|really|so|too) (very |really |so |too )?hot\b|\boverheat\w*\b/)) &&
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
      (has(q, LEAK) ||
        has(q, /\b(gas|gasoline|fuel|petrol|diesel) in(to)? (the )?bilge\b/) ||
        (has(q, SMELL) && !has(q, /\b(mileage|economy|treatment|stabili[sz]er|additive|filters?|separators?)\b/))),
    title: "Fuel smell: don't start the engine",
    message:
      "Don't start the engine or flip any switches, and put out any flame or cigarette. Get everyone off the boat, open the hatches to air it out, and close the fuel valve if you can reach it safely. If the smell is strong or you see fuel, call 911, or the Coast Guard on VHF channel 16 if you're on the water.",
    pro: "a marine mechanic",
  },
  {
    id: "shore-power",
    test: (q) =>
      !has(q, /\btrolling\b/) &&
      ((has(q, /\b(shore ?power|shore cord|power inlet|inlet|pedestal|30 ?amp|50 ?amp)\b/) && has(q, HEAT)) ||
        (has(q, /\b(plugs?|cords?|receptacles?)\b/) && has(q, HEAT_STRONG))),
    title: "Hot or melting shore power plug",
    message:
      "Turn off the breaker at the dock pedestal first, then the boat's main breaker, before you touch the cord. Don't pull a hot plug under load. If you see smoke or flame, get off the boat and call 911. Don't plug back in until the inlet, cord and pedestal have been checked; a melted plug usually means a loose or corroded connection.",
    pro: "a marine electrician",
  },
  {
    id: "burning-wiring",
    test: (q) =>
      (has(q, /\b(burn\w*|melt\w*|scorch\w*|electrical|quemad\w*|quemando)\b/) && has(q, /\b(smell\w*|odou?rs?|stinks?|olor|huele)\b/)) ||
      (has(q, /\b(burn\w*|melt\w*|scorch\w*|smok\w*)\b/) && has(q, /\b(wires?|wiring|cables?|insulation|breakers?|panel)\b/) &&
        !has(q, /\bburn(ed|t)? out\b/)) ||
      (has(q, ELECTRICAL) && has(q, /\b(spark(s|ing|ed)?|arc(s|ing|ed)?)\b/)) ||
      (has(q, /\b(outlets?|sockets?|receptacles?|breakers?|breaker panel|panel|wires?|wiring|terminals?|fuse ?(block|panel))\b/) &&
        has(q, /\b(is|are|gets|getting|feels|feel|very|really|so|too) (very |really |so |too )?hot\b|\boverheat\w*\b/)),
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
      "Pick a US Coast Guard approved life jacket sized for the child's weight, which is printed on the label. Fasten every buckle and zipper, then lift it by the shoulders: if it rides up past the chin or ears, it's too big. Infants need a head support and a crotch strap. In Florida, children under 6 must wear one on a boat under 26 ft while it's underway; where a state has no rule of its own, the federal rule says kids under 13 must wear one on a moving boat unless they're in an enclosed cabin.",
  },
];

/** Fixed copy for a safety-level problem guide that has no rule of its own. */
const GENERIC_SAFETY = {
  title: "Stop and get help",
  message:
    "This can be dangerous, so don't try to fix it on your own right now. Get everyone to a safe place, shut off the engine and power if you can do it safely, and call 911, or the Coast Guard on VHF channel 16 if you're on the water.",
};

/** Safety-level problem guides and the rule whose fixed copy answers them. */
const GUIDE_RULES: Record<string, string> = {
  "fuel-smell": "fuel",
  "taking-on-water-fast": "sinking",
  "shore-power-plug-hot": "shore-power",
  "electric-shock-in-water": "shock-in-water",
  "electrical-burning-smell": "burning-wiring",
};

/** Every "pro" the fixed safety copy can name. */
export const SAFETY_PROS: string[] = [...new Set(rules.map((r) => r.pro).filter((p): p is string => Boolean(p)))];

function toAnswer(rule: Pick<Rule, "title" | "message" | "pro">): SafetyAnswer {
  const { title, message, pro } = rule;
  return pro ? { kind: "safety", title, message, pro } : { kind: "safety", title, message };
}

/**
 * Backstop for when the model matched a safety-level guide that the rules above missed: the fixed
 * copy for that guide, or a generic "stop and get help" answer naming the guide's pro.
 */
export function safetyForGuide(slug: string, pro?: string): SafetyAnswer {
  const rule = rules.find((r) => r.id === GUIDE_RULES[slug]);
  if (rule) return toAnswer(rule);
  return toAnswer({ ...GENERIC_SAFETY, pro });
}

/** The fixed safety answer for a normalized query, or null when nothing dangerous matches. */
export function matchSafety(q: string): SafetyAnswer | null {
  const c = clean(q);
  for (const rule of rules) if (rule.test(c)) return toAnswer(rule);
  return null;
}
