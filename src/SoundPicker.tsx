import { useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import {
  consonantGroups,
  vowelGroups,
  markGroups,
  consonants,
  vowels,
  marks,
  defaultMarks,
  markNames,
  accents,
  tones,
} from "./inventory";
import { defaults, type Tuning } from "./engine";

const pages = ["Balance", "Consonants", "Vowels", "Marks"] as const;
const pools = {
  Consonants: {
    key: "consonants",
    items: consonants,
    groups: consonantGroups,
    initial: consonants,
  },
  Vowels: {
    key: "vowels",
    items: vowels,
    groups: vowelGroups,
    initial: vowels,
  },
  Marks: {
    key: "marks",
    items: marks,
    groups: markGroups,
    initial: defaultMarks,
  },
} as const;
const pitch = [
  "Extra high",
  "High",
  "Mid",
  "Low",
  "Extra low",
  "Rising",
  "Falling",
  "High rising",
  "Low rising",
  "Rising then falling",
];
function label(s: string) {
  return (
    markNames.get(s) ??
    pitch[accents.indexOf(s)] ??
    pitch[tones.indexOf(s)] ??
    (s === "ꜛ" ? "Upstep" : s === "ꜜ" ? "Downstep" : s)
  );
}
export function SoundPicker({
  settings,
  advance,
}: {
  settings: Tuning;
  advance: (settings: Tuning) => string | undefined;
}) {
  const [page, show] = useState<(typeof pages)[number]>("Balance");
  const [draft, set] = useState(settings);
  const [error, warn] = useState("");
  const cs = draft.consonants ?? consonants,
    vs = draft.vowels ?? vowels,
    ms = draft.marks ?? defaultMarks;
  const pool = page === "Balance" ? null : pools[page];
  const selected = pool ? (draft[pool.key] ?? pool.initial) : [];
  function update(values: string[]) {
    if (pool) set({ ...draft, [pool.key]: values });
    warn("");
  }
  const invalid = !cs.length || !vs.length;
  return (
    <div className="picker">
      <div className="switches">
        {pages.map((p) => (
          <button key={p} aria-pressed={p === page} onClick={() => show(p)}>
            {p}
          </button>
        ))}
      </div>
      <div className="pickerBody" key={page}>
        {pool ? (
          <>
            <div className="line">
              <strong>
                {selected.length} of {pool.items.length} selected
              </strong>
              <div>
                <button className="bare" onClick={() => update(pool.items)}>
                  All
                </button>
                <button className="bare" onClick={() => update([])}>
                  None
                </button>
              </div>
            </div>
            {page === "Marks" && (
              <p>
                Marks are optional. Some need matching sounds. Pitch steps
                accompany tones. Stress and syllable breaks are automatic.
              </p>
            )}
            {Object.entries(pool.groups).map(
              ([name, symbols]: [string, string[]]) => {
                const all = symbols.every((s) => selected.includes(s));
                return (
                  <section key={name}>
                    <div className="line">
                      <h4>{name}</h4>
                      <div>
                        <button
                          className="bare"
                          onClick={() => update(symbols)}
                          aria-label={"Only " + name}
                        >
                          Only
                        </button>
                        <button
                          className="bare"
                          aria-label={(all ? "Remove " : "Add ") + name}
                          onClick={() =>
                            update(
                              all
                                ? selected.filter((s) => !symbols.includes(s))
                                : [...new Set([...selected, ...symbols])],
                            )
                          }
                        >
                          {all ? "Remove" : "Add"}
                        </button>
                      </div>
                    </div>
                    <div className="symbols">
                      {symbols.map((s) => (
                        <button
                          key={s}
                          aria-label={label(s)}
                          title={label(s)}
                          aria-pressed={selected.includes(s)}
                          onClick={() =>
                            update(
                              selected.includes(s)
                                ? selected.filter((v) => v !== s)
                                : [...selected, s],
                            )
                          }
                        >
                          <span>{/^\p{M}/u.test(s) ? "◌" + s : s}</span>
                          {page === "Marks" && <small>{label(s)}</small>}
                        </button>
                      ))}
                    </div>
                  </section>
                );
              },
            )}
          </>
        ) : (
          <>
            <p>
              Explore the full IPA sound inventory or pick individual sounds for
              the next generation. Liked words stay in your lexicon.
            </p>
            <div className="summary">
              <Check />
              {cs.length} consonants · {vs.length} vowels · {ms.length} marks
            </div>
            {(
              [
                ["softness", "Crisp", "Soft"],
                ["length", "Short", "Long"],
                ["variety", "Familiar", "Adventurous"],
              ] as const
            ).map(([field, left, right]) => (
              <label key={field} className="slider">
                <span className="line">
                  {left}
                  <span>{right}</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  aria-label={field}
                  value={draft[field]}
                  onChange={(e) => {
                    set({ ...draft, [field]: Number(e.target.value) });
                    warn("");
                  }}
                />
              </label>
            ))}
          </>
        )}
      </div>
      {(invalid || error) && (
        <p role="alert">
          {invalid ? "Select at least one consonant and one vowel." : error}
        </p>
      )}
      <div className="line pickerFoot">
        <button
          className="bare"
          onClick={() => {
            set(defaults);
            warn("");
          }}
        >
          <RotateCcw />
          Reset
        </button>
        <button
          className="primary"
          disabled={invalid}
          onClick={() => warn(advance(draft) ?? "")}
        >
          <Sparkles />
          Next generation
        </button>
      </div>
    </div>
  );
}
