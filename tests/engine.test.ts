import test from "node:test";
import assert from "node:assert/strict";
import {
  generate,
  learn,
  display,
  spell,
  ipa,
  defaults,
  initial,
} from "../src/engine.ts";

function seeded() {
  let seed = 341;
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
test("uses syllable boundaries for stress and multi-character sounds", () => {
  assert.equal(ipa("thra.nor"), "/ˈθɾa.noɾ/");
  assert.equal(ipa("ae.lo.ra"), "/ai̯ˈlo.ɾa/");
  assert.equal(display("ae.lo.ra"), "Aelora");
});
test("dismissals and likes influence sound combinations in opposite directions", () => {
  const score = learn({ "lu.mi": 1, "ka.rin": -1 });
  assert.ok(score("pairlu") > score("pairka"));
  assert.equal(score("length2"), 1);
});
test("feedback changes future batches", () => {
  function count(v: 1 | -1) {
    const rng = seeded();
    return Array.from({ length: 50 }, () =>
      generate({ "la.li": v, "le.la": v, "lo.lu": v }, defaults, initial, rng),
    )
      .flat()
      .filter((w) => w.includes("l")).length;
  }
  assert.ok(count(1) > count(-1) * 2);
});
test("extreme settings still yield 12 distinct words without recycling votes or previous spellings", () => {
  const rng = seeded();
  for (const softness of [0, 100])
    for (const length of [0, 100])
      for (const variety of [0, 100]) {
        let words = initial;
        const votes: Record<string, 1 | -1> = {};
        for (let i = 0; i < 30; i++) {
          votes[words[0]] = 1;
          votes[words[1]] = -1;
          const next = generate(
            votes,
            { softness, length, variety },
            words,
            rng,
          );
          const blocked = new Set([...words, ...Object.keys(votes)].map(spell));
          assert.equal(new Set(next.map(spell)).size, 12);
          assert.ok(next.every((w) => !blocked.has(spell(w))));
          words = next;
        }
      }
});
