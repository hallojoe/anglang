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

import {
  consonants,
  vowels,
  marks,
  consonantGroups,
} from "../src/inventory.ts";
test("all IPA inventory tokens occur in generated syllables", () => {
  const rng = seeded();
  const foundC = new Set(),
    foundV = new Set();
  for (let n = 0; n < 150; n++) {
    for (const word of generate({}, { ...defaults, marks: [] }, [], rng)) {
      for (const s of word.slice(1).split(".")) {
        const [a, v, b] = s.split("|");
        if (a) foundC.add(a);
        foundV.add(v);
        if (b) foundC.add(b);
      }
    }
  }
  assert.equal(consonants.length, 94);
  assert.equal(vowels.length, 28);
  assert.deepEqual(foundC, new Set(consonants));
  assert.deepEqual(foundV, new Set(vowels));
});
test("constraining sounds persists across generations including likes", () => {
  const tuning = {
    ...defaults,
    consonants: consonantGroups.Clicks,
    vowels: ["ɯ", "ɨ"],
    marks: [],
  };
  const rng = seeded();
  const batch = generate({}, tuning, [], rng);
  for (const word of generate({ [batch[0]]: 1 }, tuning, batch, rng)) {
    assert.match(ipa(word), /^[/ǃǀǂǁʘɯɨ.ˌˈ]+$/u);
  }
  assert.throws(() => generate({}, { ...tuning, vowels: [] }, []));
});
test("diacritics, ejectives, IPA y, taps and trills have separate identities", () => {
  assert.equal(ipa("@kʼ|y|.ɾ|ɛ̃|n˧˥"), "/ˈkʼy.ɾɛ̃n˧˥/");
  assert.equal(ipa("@r|i|.t͡ɕ|øː|"), "/ˈri.t͡ɕøː/");
  const score = learn({ "@ɾ|y|.t͡ɕ|øː|": 1, "@r|i|.kʼ|ə|": -1 });
  assert.ok(score("startɾ") > score("startr"));
  assert.ok(score("startt͡ɕ") > score("startkʼ"));
  assert.ok(score("vowely") > score("voweli"));
  assert.equal(ipa("ya.ri"), "/ˈja.ɾi/");
});
test("with marks enabled each modifier can be generated", () => {
  const rng = seeded(),
    seen = new Set<string>();
  for (let i = 0; i < 800; i++) {
    const output = generate({}, { ...defaults, marks }, [], rng)
      .map(ipa)
      .join(" ");
    for (const m of marks) if (output.includes(m)) seen.add(m);
  }
  assert.deepEqual(seen, new Set(marks));
});
