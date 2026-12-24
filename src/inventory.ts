// IPA sounds are tokens. A tie bar or ejective mark is part of its consonant.
export const consonantGroups = {
  Stops: [..."pbtdʈɖcɟkɡqɢʔʡ"],
  Nasals: [..."mɱnɳɲŋɴ"],
  "Trills and taps": [..."ʙrʀⱱɾɽɺ"],
  Fricatives: [..."ɸβfvθðszʃʒʂʐçʝxɣχʁħʕhɦɬɮʍʜʢɕʑɧ"],
  Approximants: [..."ʋɹɻjɰlɭʎʟwɥ"],
  Clicks: [..."ʘǀǃǂǁ"],
  Implosives: [..."ɓɗʄɠʛ"],
  Ejectives: ["pʼ", "tʼ", "kʼ", "sʼ", "qʼ", "t͡sʼ"],
  "Affricates and double articulations": [
    "t͡s",
    "d͡z",
    "t͡ʃ",
    "d͡ʒ",
    "t͡ɕ",
    "d͡ʑ",
    "k͡p",
    "ɡ͡b",
    "t͜ɬ",
  ],
};
export const vowelGroups = {
  Close: [..."iyɨʉɯu"],
  "Near-close": [..."ɪʏʊ"],
  "Close-mid": [..."eøɘɵɤo"],
  Mid: ["ə"],
  "Open-mid": [..."ɛœɜɞʌɔ"],
  "Near-open": [..."æɐ"],
  Open: [..."aɶɑɒ"],
};
export const consonants = Object.values(consonantGroups).flat();
export const vowels = Object.values(vowelGroups).flat();
export const resonants = [
  ...consonantGroups.Nasals,
  ...consonantGroups["Trills and taps"],
  ...consonantGroups.Approximants,
];
export const vowelMarks = {
  Nasalization: "̃",
  Length: "ː",
  "Half length": "ˑ",
  "Extra short": "̆",
  Rhoticity: "˞",
  "More rounded": "̹",
  "Less rounded": "̜",
  Advanced: "̟",
  Retracted: "̠",
  Centralized: "̈",
  "Mid-centralized": "̽",
  "Breathy voice": "̤",
  "Creaky voice": "̰",
  Raised: "̝",
  Lowered: "̞",
  "Advanced tongue root": "̘",
  "Retracted tongue root": "̙",
};
export const consonantMarks = {
  Aspiration: "ʰ",
  Palatalization: "ʲ",
  Labialization: "ʷ",
  Velarization: "ˠ",
  Pharyngealization: "ˤ",
  "Velarized or pharyngealized": "̴",
  Voiceless: "̥",
  Voiced: "̬",
  Linguolabial: "̼",
  Dental: "̪",
  Apical: "̺",
  Laminal: "̻",
  "Nasal release": "ⁿ",
  "Lateral release": "ˡ",
  "No audible release": "̚",
};
export const specials = { "Syllabic consonant": "̩", "Non-syllabic vowel": "̯" };
export const tones = ["˥", "˦", "˧", "˨", "˩", "˩˥", "˥˩", "˧˥", "˩˧", "˧˥˧"];
export const accents = ["̋", "́", "̄", "̀", "̏", "̌", "̂", "᷄", "᷅", "᷈"];
export const markGroups = {
  Vowels: Object.values(vowelMarks),
  Consonants: Object.values(consonantMarks),
  Syllabicity: Object.values(specials),
  "Tone letters": tones,
  "Tone accents": accents,
  "Pitch steps": ["ꜛ", "ꜜ"],
};
export const markNames = new Map(
  Object.entries({ ...vowelMarks, ...consonantMarks, ...specials }).map(
    ([name, value]) => [value, name],
  ),
);
export const marks = Object.values(markGroups).flat();
export const defaultMarks = ["ʰ", "ʲ", "ʷ", "̃", "ː", "ˑ", "̯", ...tones];
export function compatible(c: string, mark: string) {
  if (c.length !== 1 || consonantGroups.Clicks.includes(c)) return false;
  switch (mark) {
    case "̥":
      return resonants.includes(c);
    case "̬":
      return "ptʈckqɸfθsʃʂçxχħhɬ".includes(c);
    case "ʰ":
      return "ptʈckq".includes(c);
    case "̴":
      return "ltnsdz".includes(c);
    case "̼":
    case "̪":
    case "̺":
    case "̻":
      return "tdnszlrɾ".includes(c);
    case "ⁿ":
    case "ˡ":
    case "̚":
      return "pbtdʈɖcɟkɡqɢ".includes(c);
    default:
      return !"ʔʡʜʢʕħ".includes(c);
  }
}
// A readable, deliberately approximate spelling. Identity always comes from IPA.
const latin: Record<string, string> = {
  ʈ: "ṭ",
  ɖ: "ḍ",
  c: "ky",
  ɟ: "gy",
  ɡ: "g",
  ɢ: "ġ",
  ʔ: "’",
  ʡ: "ʼ",
  ɱ: "m",
  ɳ: "ṇ",
  ɲ: "ñ",
  ŋ: "ng",
  ɴ: "ṅ",
  ʙ: "br",
  ʀ: "rh",
  ⱱ: "v",
  ɾ: "r",
  ɽ: "ṛ",
  ɺ: "rl",
  ɸ: "ph",
  β: "bh",
  θ: "th",
  ð: "dh",
  ʃ: "sh",
  ʒ: "zh",
  ʂ: "ṣ",
  ʐ: "ẓ",
  ç: "hy",
  ʝ: "yh",
  x: "kh",
  ɣ: "gh",
  χ: "xh",
  ʁ: "gh",
  ħ: "ḥ",
  ʕ: "ʻ",
  ɦ: "h",
  ɬ: "lh",
  ɮ: "lz",
  ʍ: "wh",
  ʜ: "hh",
  ʢ: "ʻ",
  ɕ: "ś",
  ʑ: "ź",
  ɧ: "sj",
  ʋ: "v",
  ɹ: "r",
  ɻ: "ṛ",
  j: "y",
  ɰ: "w",
  ɭ: "ḷ",
  ʎ: "ly",
  ʟ: "lg",
  ɥ: "yw",
  ʘ: "ʘ",
  ǀ: "c",
  ǃ: "q",
  ǂ: "ç",
  ǁ: "x",
  ɓ: "ɓ",
  ɗ: "ɗ",
  ʄ: "jy",
  ɠ: "ɠ",
  ʛ: "ġ",
  y: "ü",
  ɨ: "ï",
  ʉ: "ů",
  ɯ: "ı",
  ɪ: "i",
  ʏ: "ü",
  ʊ: "u",
  ø: "ö",
  ɘ: "ë",
  ɵ: "ö",
  ɤ: "ô",
  ə: "ë",
  ɛ: "è",
  œ: "œ",
  ɜ: "ê",
  ɞ: "ö",
  ʌ: "â",
  ɔ: "ò",
  ɐ: "ă",
  ɶ: "œ",
  ɑ: "a",
  ɒ: "å",
  ʰ: "h",
  ʲ: "y",
  ʷ: "w",
  "˞": "r",
  ˤ: "ʻ",
  ˠ: "g",
};
export function romanize(text: string) {
  return Array.from(
    text.replace(/[.ˈˌːˑꜛꜜ˥˦˧˨˩ⁿˡ]|\p{M}/gu, ""),
    (c) => latin[c] ?? c,
  ).join("");
}
