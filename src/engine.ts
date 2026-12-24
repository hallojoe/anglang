// A word is stored with its syllable boundaries so spelling, stress and
// preference updates agree even for adjacent vowels and multi-letter sounds.
export type Word = string;
export type Rating = 1 | -1;
export type Votes = Record<Word, Rating>;
export type Tuning = { softness: number; length: number; variety: number };
export const defaults: Tuning = { softness: 55, length: 48, variety: 45 };
export const initial = [
  "ae.lo.ra",
  "kae.lin",
  "so.va",
  "thra.nor",
  "mi.ren",
  "o.ru.na",
  "vel.is",
  "zae.ri",
  "lu.ma",
  "dra.ven",
  "i.sa.ri",
  "nae.lor",
];
export const spell = (word: Word) => word.replaceAll(".", "");
export const display = (word: Word) =>
  spell(word)[0].toUpperCase() + spell(word).slice(1);
const sounds: Record<string, string> = {
  ae: "ai̯",
  th: "θ",
  sh: "ʃ",
  r: "ɾ",
  y: "j",
};
const tokens = (s: string) => s.match(/ae|th|sh|./g) ?? [];
export function ipa(word: Word) {
  const parts = word.split(".");
  return (
    "/" +
    parts
      .map(
        (s, i) =>
          (i === parts.length - 2 ? "ˈ" : i ? "." : "") +
          tokens(s)
            .map((t) => sounds[t] ?? t)
            .join(""),
      )
      .join("") +
    "/"
  );
}

const vowels = ["a", "e", "i", "o", "u", "ae"];
const soft = ["l", "n", "m", "r", "s", "v", "y"];
const firm = [
  "k",
  "t",
  "d",
  "g",
  "z",
  "sh",
  "th",
  "b",
  "p",
  "dr",
  "tr",
  "kr",
  "thr",
];
const ends = ["n", "s", "r", "l", "m", "k", "t"];
const empty = [""];
function features(s: string) {
  const v = s.match(/ae|[aeiou]/)!;
  const [start, end] = [s.slice(0, v.index), s.slice(v.index! + v[0].length)];
  return [start, v[0], end];
}

export function learn(votes: Votes) {
  const weights = new Map<string, number>();
  for (const [word, vote] of Object.entries(votes)) {
    const parts = word.split(".");
    const keys = new Set(["length" + parts.length]);
    for (const s of parts) {
      const [a, v, b] = features(s);
      keys.add("start" + a);
      keys.add("vowel" + v);
      keys.add("end" + b);
      keys.add("pair" + a + v);
      if (b) keys.add("closed");
    }
    for (const key of keys) weights.set(key, (weights.get(key) ?? 0) + vote);
  }
  return (key: string) =>
    Math.exp(Math.tanh((weights.get(key) ?? 0) / 3) * 1.65);
}

export function generate(
  votes: Votes,
  tuning: Tuning,
  avoid: Word[],
  random = Math.random,
): Word[] {
  const affinity = learn(votes);
  function pick<T>(options: T[], weight: (value: T) => number) {
    const values = options.map(weight);
    let target = random() * values.reduce((a, b) => a + b, 0);
    for (let i = 0; i < options.length; i++)
      if ((target -= values[i]) < 0) return options[i];
    return options[options.length - 1];
  }
  const prefer = (key: string) => affinity(key) ** (1.7 - tuning.variety / 65);
  const seen = new Set([...Object.keys(votes), ...avoid].map(spell));
  const batch: Word[] = [];
  for (let tries = 0; tries < 2000 && batch.length < 12; tries++) {
    const count = pick(
      [1, 2, 3],
      (n) =>
        Math.exp(-1.6 * (n - 1.25 - tuning.length * 0.019) ** 2) *
        prefer("length" + n),
    );
    const syllables: string[] = [];
    for (let i = 0; i < count; i++) {
      const onset = pick([...soft, ...firm, ...empty], (a) => {
        const base = !a
          ? i
            ? 0.35
            : 2.5
          : soft.includes(a)
            ? 0.3 + tuning.softness / 26
            : (1.15 - tuning.softness / 92) * (a.endsWith("r") ? 0.5 : 1);
        return base * prefer("start" + a);
      });
      const vowel = pick(
        vowels,
        (v) => prefer("vowel" + v) * prefer("pair" + onset + v) ** 0.6,
      );
      const end = pick([...empty, ...ends], (b) =>
        b
          ? prefer("closed") ** 0.5 *
            prefer("end" + b) *
            (soft.includes(b) ? 1 : 0.5)
          : (i === count - 1 ? 6 : 23) * prefer("end") ** 0.3,
      );
      syllables.push(onset + vowel + end);
    }
    const word = syllables.join(".");
    if (
      spell(word).length > 10 ||
      spell(word).length < 3 ||
      seen.has(spell(word)) ||
      /(.)\1/.test(spell(word))
    )
      continue;
    batch.push(word);
    seen.add(spell(word));
  }
  if (batch.length < 12)
    throw Error("Could not generate enough words. Try more variety.");
  return batch;
}
