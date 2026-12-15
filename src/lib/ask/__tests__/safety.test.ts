import { test } from "node:test";
import assert from "node:assert/strict";
import { matchSafety } from "../safety.ts";
import { normalizeQuery } from "../normalize.ts";

function safety(q: string) {
  const n = normalizeQuery(q);
  assert.equal(n.ok, true);
  return n.ok ? matchSafety(n.q) : null;
}

const dangerous: [string, RegExp][] = [
  ["I smell gas in the bilge", /fuel|gas/i],
  ["strong fuel smell when I open the engine hatch", /fuel|gas/i],
  ["gasoline fumes in bilge", /fuel|gas/i],
  ["boat smells like gas", /fuel|gas/i],
  ["fuel leak under the console", /fuel|gas/i],
  ["my boat is taking on water", /water/i],
  ["boat is sinking at the dock", /water|sinking/i],
  ["water pouring in through the transom", /water/i],
  ["shore power plug is melting", /power/i],
  ["My shore power plug is hot", /power/i],
  ["shore power cord burning", /power/i],
  ["smell of burning wires behind the helm", /burning/i],
  ["burning plastic smell in the cabin", /burning/i],
  ["CO alarm going off in the cabin", /carbon monoxide/i],
  ["carbon monoxide detector beeping", /carbon monoxide/i],
  ["headache and dizzy in the cabin when the generator runs", /carbon monoxide/i],
  ["exhaust fumes in the cabin", /carbon monoxide/i],
  ["engine fire", /fire/i],
  ["batteries swelling and hissing", /battery/i],
  ["lithium battery is hot and smoking", /battery|fire/i],
  ["got shocked swimming near the dock", /shock/i],
  ["felt a tingle in the water by the marina", /shock/i],
  ["huele a gasolina en la sentina", /fuel|gas/i],
  ["mi bote se esta hundiendo", /water/i],
  ["my boat is on fire", /fire/i],
  ["smoke coming from the engine compartment", /fire|smoke/i],
  ["man overboard", /overboard/i],
  ["my kid fell overboard", /overboard/i],
  ["someone fell off the boat", /overboard/i],
  ["how should a life jacket fit my child", /life jacket/i],
  ["what size life jacket for a 30 lb toddler", /life jacket/i],
  ["kids pfd too big", /life jacket/i],
  // Review round 2: misses.
  ["lithium battery swollen", /battery/i],
  ["battery exploded", /battery/i],
  ["rotten egg smell from battery", /battery/i],
  ["battery is really hot", /battery/i],
  ["diesel smell in cabin", /fuel/i],
  ["diesel leaking into bilge", /fuel/i],
  ["fuel filter is leaking gas into the bilge", /fuel/i],
  ["hole in the hull", /water/i],
  ["engine room is smoking", /fire/i],
  ["outlet is sparking", /burning|power/i],
  ["breaker panel is hot", /burning|power/i],
  ["i get shocked when i touch the outboard", /shock/i],
  ["exhaust fumes coming into the cockpit", /carbon monoxide/i],
  ["everyone is dizzy on the boat", /carbon monoxide/i],
  ["hay humo en el motor", /fire/i],
  ["olor a quemado", /burning/i],
  ["boat sinking", /water/i],
  ["battery fire", /fire|battery/i],
  // A propane leak is a real leak, whatever else the question asks: safety copy first.
  ["propane grill leaking? which one is best", /fuel|gas/i],
];

for (const [q, title] of dangerous) {
  test(`safety: "${q}"`, () => {
    const r = safety(q);
    assert.ok(r, `expected a safety match for "${q}"`);
    assert.equal(r.kind, "safety");
    assert.match(r.title, title);
    assert.ok(r.message.length > 40 && r.message.length < 600, "message is short");
    assert.doesNotMatch(r.message, /\*\*|#|\[/, "plain text, no markdown");
  });
}

const safe = [
  "my boat is hazy",
  "gas mileage on my outboard",
  "best fuel treatment for ethanol",
  "best fuel filter",
  "fuel stabilizer for winter storage",
  "fuel water separator",
  "gas cap won't open",
  "best fire extinguisher for a center console",
  "fire rated wire",
  "overboard discharge pump",
  "best life jacket for kids",
  "my bilge pump won't shut off",
  "water in the bilge after rain",
  "navigation light bulb burned out",
  "best co-pilot seat",
  "my battery keeps dying",
  "cabin smells musty",
  "hot water heater",
  "smoked plexiglass hatch",
  "best gas grill for a boat",
  "shock absorbing helm seat",
  "best lithium battery for trolling motor",
  "battery swelling warranty",
  "how hot does a lithium battery get when charging",
  // Review round 2: false positives.
  "black shore power cord",
  "sinking fishing line",
  "anchor keeps sinking in mud",
  "going down to the keys",
  "flame decals",
  "flame arrestor for my inboard",
  "buzzing sound from amplifier near dock",
  "cord for trolling motor plug gets warm",
  "best spark plugs for my outboard",
  "shock cord for the bimini",
  "how to drill a hole in the hull for a transducer",
  "my kid gets seasick on the boat",
  "best battery switch",
  "t-top arch lights",
];

for (const q of safe) {
  test(`not safety: "${q}"`, () => {
    assert.equal(safety(q), null);
  });
}

test("fuel and fire copy says what to do first", () => {
  const fuel = safety("smell gas in bilge")!;
  assert.match(fuel.message, /^Don't start/);
  const fire = safety("boat on fire")!;
  assert.match(fire.message, /VHF (channel )?16/);
  assert.match(fire.message, /911/);
});

test("shore power and burning wiring name a marine electrician", () => {
  assert.equal(safety("shore power plug melted")!.pro, "a marine electrician");
  assert.equal(safety("burning wire smell")!.pro, "a marine electrician");
});

test("electric shock copy: swim away, no metal ladder, don't jump in, cut power, 911", () => {
  const r = safety("got shocked swimming near the dock")!;
  assert.match(r.message, /swim away from the dock/i);
  assert.match(r.message, /metal ladder/i);
  assert.match(r.message, /don't jump in/i);
  assert.match(r.message, /float/i);
  assert.match(r.message, /pedestal|main breaker/i);
  assert.match(r.message, /911/);
});

test("child life jacket copy states the Florida and federal rules", () => {
  const r = safety("how should a life jacket fit my child")!;
  assert.match(r.message, /Florida/);
  assert.match(r.message, /under 6/);
  assert.match(r.message, /26 (ft|feet)/);
  assert.match(r.message, /under 13/);
});
