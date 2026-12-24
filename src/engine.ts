import {
  consonants,
  vowels,
  resonants,
  defaultMarks,
  markGroups,
  compatible,
  romanize,
  accents,
} from "./inventory.ts";
export type Word = string;
export type Rating = 1 | -1;
export type Votes = Record<Word, Rating>;
export type Tuning = {
  softness: number;
  length: number;
  variety: number;
  consonants?: string[];
  vowels?: string[];
  marks?: string[];
};
export const defaults: Tuning = { softness: 55, length: 48, variety: 45 };
export const initial = [
  "@ɬ|ø|.ɾ|a|",
  "@ǃ|a|.m|ɪ|",
  "@q|ɑ|.ʁ|ɨ|.n|a|",
  "@ɲ|ɛ̃|.s|u|",
  "@t͡ɕ|y|.l|ɔ|",
  "@ɓ|ɐ|.ɳ|ɯ|",
  "@kʼ|i|.ʎ|a|",
  "@ʂ|ə|.ŋ|ɑː|",
  "@ɣ|ɤ|.n|ɒ|",
  "@ʈ|ɜː|ɳ",
  "@ʕ|a|.ɾ|u|.m|ɐ|",
  "@ɥ|œ|.t|ɛ|n˧˥",
];
// New keys encode @onset|nucleus|coda+tone for each syllable. Keep exact
// token boundaries even with combining marks, affricates and diphthongs.
const legacySounds: Record<string, string> = {
  ae: "ai̯",
  th: "θ",
  sh: "ʃ",
  r: "ɾ",
  y: "j",
  g: "ɡ",
};
function legacy(s: string) {
  return (s.match(/ae|th|sh|./g) ?? [])
    .map((t) => legacySounds[t] ?? t)
    .join("");
}
function parts(word: Word) {
  if (word.startsWith("@"))
    return word
      .slice(1)
      .split(".")
      .map((s) => s.split("|"));
  return word.split(".").map((s) => {
    const [, a, v, b] = s.match(/^(.*?)(ae|[aeiou])(.*)$/)!;
    return [legacy(a), legacy(v), legacy(b)];
  });
}
export function transcribe(word: Word) {
  const syllables = parts(word);
  return syllables
    .map(
      (s, i) =>
        (i === syllables.length - 2
          ? "ˈ"
          : i
            ? "."
            : syllables.length >= 4
              ? "ˌ"
              : "") + s.join(""),
    )
    .join("");
}
export const ipa = (word: Word) => "/" + transcribe(word) + "/";
export const spell = (word: Word) =>
  word.startsWith("@") ? romanize(transcribe(word)) : word.replaceAll(".", "");
export function display(word: Word) {
  const s = spell(word);
  return s[0].toUpperCase() + s.slice(1);
}
const core = (s: string) => s.replace(/[ꜛꜜ˥˦˧˨˩]/g, "");
function baseConsonant(s: string) {
  const c = core(s);
  return consonants.includes(c) ? c : (c[0] ?? "");
}
export function learn(votes: Votes) {
  const weights = new Map<string, number>();
  for (const [word, vote] of Object.entries(votes)) {
    const syllables = parts(word);
    const keys = new Set(["length" + syllables.length]);
    for (const [onset, nucleus, coda] of syllables) {
      const a = baseConsonant(onset),
        v = nucleus[0],
        b = baseConsonant(coda);
      keys.add("start" + a);
      keys.add("vowel" + v);
      keys.add("end" + b);
      keys.add("pair" + a + v);
      if (b) keys.add("closed");
      for (const m of [
        core(onset).slice(a.length),
        nucleus.slice(1),
        core(coda).slice(b.length),
        coda.slice(core(coda).length),
      ])
        if (m) keys.add("mark" + m);
    }
    for (const k of keys) weights.set(k, (weights.get(k) ?? 0) + vote);
  }
  return (key: string) =>
    Math.exp(Math.tanh((weights.get(key) ?? 0) / 3) * 2.1);
}

export function generate(
  votes: Votes,
  tuning: Tuning,
  avoid: Word[],
  random = Math.random,
): Word[] {
  const cs = tuning.consonants ?? consonants,
    vs = tuning.vowels ?? vowels,
    ms = tuning.marks ?? defaultMarks;
  if (!cs.length || !vs.length)
    throw Error("Choose at least one consonant and one vowel.");
  const affinity = learn(votes);
  const prefer = (k: string) => affinity(k) ** (1.7 - tuning.variety / 65);
  function pick<T>(items: T[], weight: (item: T) => number = () => 1) {
    const weights = items.map(weight);
    let r = random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < items.length; i++)
      if ((r -= weights[i]) < 0) return items[i];
    return items[items.length - 1];
  }
  const active = (options: string[]) => options.filter((m) => ms.includes(m));
  const vm = active(markGroups.Vowels),
    cm = active(markGroups.Consonants);
  const tones = active(markGroups["Tone letters"]),
    steps = active(markGroups["Pitch steps"]),
    acc = active(accents);
  const syllabics = cs.filter((c) => "mnlɹrɲŋɳɭ".includes(c));
  const ends = cs.filter((c) => c.length === 1 && !"ʘǀǃǂǁɓɗʄɠʛʜʢʡ".includes(c));
  const mark = (options: string[]) =>
    options.length ? pick(options, (m) => prefer("mark" + m)) : "";
  function modify(c: string, final = false) {
    if (!c || random() > 0.18) return c;
    const m = mark(
      cm.filter((m) => compatible(c, m) && (final || !"ⁿˡ̚".includes(m))),
    );
    return c + (m === "̥" && "ɲŋɳɱɽɻɭɥj".includes(c) ? "̊" : m);
  }
  const onsetWeight = (c: string) =>
    (resonants.includes(c)
      ? 0.35 + tuning.softness / 37
      : 1.55 - tuning.softness / 75) * prefer("start" + c);
  const seen = new Set([...Object.keys(votes), ...avoid].map(spell));
  const identities = new Set([...Object.keys(votes), ...avoid].map(transcribe));
  const batch: Word[] = [];
  for (let tries = 0; tries < 1200 && batch.length < 12; tries++) {
    const count = pick(
      [1, 2, 3, 4],
      (n) =>
        Math.exp(-1.6 * (n - 1.25 - tuning.length * 0.019) ** 2) *
        prefer("length" + n),
    );
    const syllables = [];
    for (let i = 0; i < count; i++) {
      const a = random() < (i ? 0.035 : 0.14) ? "" : pick(cs, onsetWeight);
      const v = pick(
        vs,
        (v) => prefer("vowel" + v) * prefer("pair" + a + v) ** 0.6,
      );
      let nucleus = v;
      let tone = "";
      const syllabic =
        ms.includes("̩") && syllabics.length && a && i > 0 && random() < 0.1;
      if (syllabic) nucleus = pick(syllabics) + "̩";
      else if (random() < 0.24) nucleus += mark(vm);
      else if (ms.includes("̯") && vs.length > 1 && random() < 0.08)
        nucleus += pick(vs.filter((x) => x !== v)) + "̯";
      if (random() < 0.22) {
        if (acc.length && nucleus === v && (!tones.length || random() < 0.5))
          nucleus += mark(acc);
        else tone = mark(tones);
      }
      const step =
        i && (tone || acc.includes(nucleus.slice(1))) && random() < 0.25
          ? mark(steps)
          : "";
      const b =
        ends.length && !syllabic
          ? pick(["", ...ends], (b) =>
              b
                ? prefer("closed") ** 0.5 *
                  prefer("end" + b) *
                  (resonants.includes(b) ? 1 : 0.4)
                : ends.length *
                  (i === count - 1 ? 1.6 : 6) *
                  prefer("end") ** 0.3,
            )
          : "";
      syllables.push(
        [step + modify(a), nucleus, modify(b, true) + tone].join("|"),
      );
    }
    const word = "@" + syllables.join(".");
    const text = spell(word),
      id = transcribe(word);
    if (
      text.length > 11 ||
      text.length < 2 ||
      identities.has(id) ||
      (seen.has(text) && tries < 150)
    )
      continue;
    batch.push(word);
    seen.add(text);
    identities.add(id);
  }
  if (batch.length < 12)
    throw Error(
      "Too few combinations. Add more vowels or consonants, or increase word length.",
    );
  return batch;
}
