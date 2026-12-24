import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Compass,
  Heart,
  X,
  Sparkles,
  SlidersHorizontal,
  Undo2,
  ChevronDown,
  Plus,
  Download,
  Check,
  Search,
  Trash2,
  ArrowRight,
  Network,
  WandSparkles,
  Languages,
  Pencil,
} from "lucide-react";
import {
  defaults,
  initial,
  generate,
  display,
  ipa,
  transcribe,
  spell,
  type Votes,
  type Tuning,
  type Word,
} from "./engine";
import { SoundPicker } from "./SoundPicker";
import { Landscape } from "./Landscape";
import "@fontsource/dm-serif-display/latin-400.css";
import "./style.css";

const tabs = ["Discover", "Lexicon", "Grammar"] as const;
const icons = [Compass, BookOpen, Network];
const orderOptions = ["SVO", "SOV", "VSO", "VOS", "OSV", "OVS"];
const pluralOptions = ["-in", "na-", "repeat", "unchanged"];
const suggestions = [
  "moon",
  "river",
  "sky",
  "stone",
  "sun",
  "forest",
  "wind",
  "sea",
  "bird",
  "star",
  "rain",
  "mountain",
];
interface Language {
  name: string;
  generation: number;
  words: Word[];
  votes: Votes;
  tuning: Tuning;
  meanings: Record<Word, string>;
  order: string;
  plural: string;
  boundary?: string;
  intonation?: string;
}
function fresh(name: string): Language {
  return {
    name,
    generation: 1,
    words: initial,
    votes: {},
    tuning: defaults,
    meanings: {},
    order: "SVO",
    plural: "-in",
  };
}
type Studio = { active: number; languages: Language[] };
const key = "anglang.studio.v1";
function load(): Studio {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const studio: Studio = JSON.parse(saved);
      for (const l of studio.languages) {
        if (
          l.generation === 1 &&
          l.words[0] === "ae.lo.ra" &&
          !Object.keys(l.votes).length &&
          !Object.keys(l.meanings).length
        )
          l.words = initial;
      }
      return studio;
    }
  } catch {}
  return { active: 0, languages: [fresh("Elarin")] };
}
function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current!.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="dialogBody">
        <div className="line">
          <h2>{title}</h2>
          <button className="bare" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

function App() {
  const [studio, save] = useState(load);
  const [tab, go] = useState<(typeof tabs)[number]>("Discover");
  const [modal, open] = useState("");
  const [history, remember] = useState<Language[]>([]);
  const [error, warn] = useState("");
  const [query, search] = useState("");
  const [edit, select] = useState("");
  const [phonetic, setPhonetic] = useState(true);
  const { active, languages } = studio;
  const lang = languages[active];
  const { words, votes, name, meanings, generation, tuning } = lang;
  const liked = Object.keys(votes).filter((w) => votes[w] === 1);
  const kept = words.filter((w) => votes[w] === 1).length;
  const passed = words.filter((w) => votes[w] === -1).length;
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(studio));
    } catch {
      warn("Browser storage unavailable. Export your work before leaving.");
    }
  }, [studio]);
  function close() {
    open("");
  }
  function switchTo(index: number, projects = languages) {
    save({ languages: projects, active: index });
    remember([]);
    go("Discover");
    search("");
    close();
  }
  function change(update: Partial<Language>, record = true) {
    if (record) remember([...history.slice(-39), lang]);
    save({
      ...studio,
      languages: languages.map((l, i) =>
        i === active ? { ...l, ...update } : l,
      ),
    });
  }
  function undo() {
    if (!history.length) return;
    change(history[history.length - 1], false);
    remember(history.slice(0, -1));
  }
  function rate(w: string, value: 1 | -1) {
    const next = { ...votes };
    if (next[w] === value) delete next[w];
    else next[w] = value;
    change({ votes: next });
  }
  function advance(settings: Tuning) {
    try {
      change({
        words: generate(votes, settings, words),
        tuning: settings,
        generation: generation + 1,
      });
      warn("");
      close();
    } catch (e) {
      if (modal === "tune") return (e as Error).message;
      warn((e as Error).message);
    }
  }
  function exportFile() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(lang, null, 2)], { type: "application/json" }),
    );
    a.download = name + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function editWord(w: string) {
    select(w);
    open("meaning");
  }
  const undoButton = (
    <button
      className="bare undo"
      disabled={!history.length}
      title="Undo last change"
      onClick={undo}
    >
      <Undo2 /> Undo
    </button>
  );
  const results = liked.filter((w) =>
    (
      spell(w) +
      " " +
      ipa(w) +
      " " +
      transcribe(w).replace(/[ˌˈ.]/g, "") +
      " " +
      (meanings[w] ?? "")
    )
      .normalize("NFD")
      .toLowerCase()
      .includes(query.trim().normalize("NFD").toLowerCase()),
  );
  return (
    <>
      <header>
        <div className="wrap">
          <button className="brand" onClick={() => go("Discover")}>
            <img src="./mark.svg" alt="" />
            Anglang
          </button>
          <nav>
            {tabs.map((t, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={t}
                  aria-current={tab === t ? "page" : undefined}
                  onClick={() => {
                    go(t);
                    search("");
                  }}
                >
                  <Icon />
                  {t}
                  {i === 1 && liked.length > 0 && <small>{liked.length}</small>}
                </button>
              );
            })}
          </nav>
          <button
            className="project"
            onClick={() => open("languages")}
            title="Manage languages"
          >
            <i />
            <span>{name}</span>
            <ChevronDown />
          </button>
        </div>
      </header>
      <main className="wrap">
        {error && (
          <div role="alert">
            {error}
            <button onClick={() => warn("")}>OK</button>
          </div>
        )}
        {tab === "Discover" && (
          <>
            <section className="hero">
              <Landscape />
              <div className="intro">
                <h1>Discover your sound</h1>
                <p>
                  Keep the words you like. Each generation learns from your
                  choices.
                </p>
                <div className="counts" aria-live="polite">
                  <span>
                    <Heart fill="currentColor" />
                    {kept} liked
                  </span>
                  <span>
                    <X />
                    {passed} dismissed
                  </span>
                </div>
              </div>
            </section>
            <div className="bar">
              <div className="cluster">
                <h2 aria-live="polite">Generation {generation}</h2>
                {undoButton}
              </div>
              <div className="actions">
                <button
                  className="mode"
                  title="Switch between IPA and approximate spelling"
                  aria-pressed={phonetic}
                  onClick={() => setPhonetic(!phonetic)}
                >
                  <Languages />
                  {phonetic ? "IPA" : "Latin"}
                </button>
                <button
                  onClick={() => {
                    open("tune");
                  }}
                >
                  <SlidersHorizontal />
                  Tune sounds
                </button>
                <button className="primary" onClick={() => advance(tuning)}>
                  <Sparkles />
                  Next generation
                </button>
              </div>
            </div>
            <section
              className="cards"
              aria-label="Word candidates"
              key={generation}
            >
              {words.map((w) => {
                const word = phonetic ? ipa(w) : display(w);
                return (
                  <article
                    key={w}
                    className={
                      votes[w] === 1 ? "liked" : votes[w] === -1 ? "passed" : ""
                    }
                  >
                    <button
                      className="pass"
                      aria-label={"Dismiss " + word}
                      aria-pressed={votes[w] === -1}
                      title="Dismiss"
                      onClick={() => rate(w, -1)}
                    >
                      <X />
                    </button>
                    <div>
                      <h3
                        className={
                          phonetic ? "phonetic" : word.length > 7 ? "long" : ""
                        }
                        style={
                          phonetic
                            ? {
                                fontSize:
                                  "min(32px, " +
                                  Math.min(
                                    21,
                                    155 / word.replace(/\p{M}/gu, "").length,
                                  ) +
                                  "cqw)",
                              }
                            : undefined
                        }
                      >
                        {word}
                      </h3>
                      <span
                        className={phonetic ? "ipa" : "ipa transcription"}
                        title={phonetic ? "Approximate spelling" : "IPA"}
                      >
                        {phonetic ? display(w) : ipa(w)}
                      </span>
                    </div>
                    <button
                      className="like"
                      aria-label={"Like " + word}
                      aria-pressed={votes[w] === 1}
                      title="Like and save to lexicon"
                      onClick={() => rate(w, 1)}
                    >
                      <Heart fill={votes[w] === 1 ? "currentColor" : "none"} />
                    </button>
                  </article>
                );
              })}
            </section>
            <footer>
              <BookOpen /> Liked words are saved to your{" "}
              <button
                onClick={() => {
                  search("");
                  go("Lexicon");
                }}
              >
                Lexicon <ArrowRight />
              </button>
            </footer>
          </>
        )}
        {tab === "Lexicon" && (
          <section className="page">
            <div className="line">
              <h1>Lexicon</h1>
              {undoButton}
            </div>
            <p>
              {liked.length} liked {liked.length === 1 ? "word" : "words"} in{" "}
              {name}. Give each word a meaning or leave it for later.
            </p>
            {liked.length > 0 && (
              <label className="search">
                <Search />
                <input
                  placeholder="Search words, IPA or meanings"
                  aria-label="Search words, IPA or meanings"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
            )}
            {!liked.length ? (
              <div className="panel blank">
                <Heart />
                <h2>Start with a sound you love</h2>
                <button className="primary" onClick={() => go("Discover")}>
                  Discover words <ArrowRight />
                </button>
              </div>
            ) : !results.length ? (
              <p>No matching words.</p>
            ) : (
              <div className="list">
                {results.map((w) => (
                  <div key={w} className="entry">
                    <div>
                      <h3 className={phonetic ? "phonetic" : ""}>
                        {phonetic ? ipa(w) : display(w)}
                      </h3>
                      <span className={phonetic ? "ipa" : "ipa transcription"}>
                        {phonetic ? display(w) : ipa(w)}
                      </span>
                    </div>
                    <button className="bare edit" onClick={() => editWord(w)}>
                      {meanings[w] || "Add meaning"}
                      <Pencil />
                    </button>
                    <button
                      className="bare"
                      aria-label={"Remove " + display(w)}
                      onClick={() => rate(w, 1)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
        {tab === "Grammar" && (
          <Grammar
            lang={lang}
            change={change}
            undo={undoButton}
            liked={liked}
          />
        )}
      </main>
      {modal === "tune" && (
        <Dialog title="Tune sounds" close={close}>
          <SoundPicker settings={tuning} advance={advance} />
        </Dialog>
      )}
      {modal === "languages" && (
        <Dialog title="Your languages" close={close}>
          <p>Projects are saved in this browser on this device.</p>
          <div className="projects">
            {languages.map((l, i) => (
              <button key={i} onClick={() => switchTo(i)}>
                <i />
                {l.name}
                {active === i && <Check />}
              </button>
            ))}
          </div>
          <button className="bare" onClick={() => open("new")}>
            <Plus />
            New language
          </button>
          <hr />
          <div className="line">
            <button onClick={() => open("rename")}>
              <Pencil />
              Rename
            </button>
            <button onClick={exportFile}>
              <Download />
              Export JSON
            </button>
          </div>
        </Dialog>
      )}
      {(modal === "new" || modal === "rename") && (
        <Dialog
          title={modal === "new" ? "New language" : "Rename language"}
          close={close}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = String(
                new FormData(e.currentTarget).get("name"),
              ).trim();
              if (modal === "new")
                switchTo(languages.length, [
                  ...languages,
                  { ...fresh(value), words: generate({}, defaults, []) },
                ]);
              else {
                change({ name: value });
                close();
              }
            }}
          >
            <label>
              Language name
              <input
                name="name"
                required
                pattern=".*\S.*"
                maxLength={36}
                defaultValue={modal === "new" ? "" : name}
                autoFocus
              />
            </label>
            <button className="primary">
              {modal === "new" ? "Create language" : "Save name"}
            </button>
          </form>
        </Dialog>
      )}
      {modal === "meaning" && (
        <Dialog title={display(edit) + " " + ipa(edit)} close={close}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              change({
                meanings: {
                  ...meanings,
                  [edit]: String(
                    new FormData(e.currentTarget).get("meaning"),
                  ).trim(),
                },
              });
              close();
            }}
          >
            <label>
              Meaning
              <input
                name="meaning"
                autoFocus
                maxLength={60}
                defaultValue={meanings[edit]}
              />
            </label>
            <div className="suggestions">
              {suggestions
                .filter((v) => !liked.some((w) => meanings[w] === v))
                .slice(0, 6)
                .map((v) => (
                  <button
                    type="button"
                    key={v}
                    onClick={() => {
                      change({ meanings: { ...meanings, [edit]: v } });
                      close();
                    }}
                  >
                    {v}
                  </button>
                ))}
            </div>
            <button className="primary">Save meaning</button>
          </form>
        </Dialog>
      )}
    </>
  );
}

function Grammar({
  lang,
  change,
  undo,
  liked,
}: {
  lang: Language;
  change: (l: Partial<Language>) => void;
  undo: React.ReactNode;
  liked: Word[];
}) {
  const { order, plural, meanings } = lang;
  const { boundary = " ", intonation = "" } = lang;
  const nouns = liked.filter((w) => meanings[w]);
  const subject = nouns[0] ?? "mi.ra",
    object = nouns[1] ?? "so.la";
  const s = spell(subject),
    o = spell(object);
  const inflect = (p: string) =>
    [s + "in", "na" + s, s + " " + s, s][pluralOptions.indexOf(p)];
  const line = (pattern: string, word = s, english = false) => {
    const parts: Record<string, string> = english
      ? {
          S: meanings[subject] || "child",
          V: "sees",
          O: meanings[object] || "sun",
        }
      : { S: word, V: "tala", O: o };
    return pattern
      .split("")
      .map((k) => parts[k])
      .join(" · ");
  };
  const noun = transcribe(subject);
  const ipaParts: Record<string, string> = {
    S: [noun + "in", "na" + noun, noun + " " + noun, noun][
      pluralOptions.indexOf(plural)
    ],
    V: "ˈta.la",
    O: transcribe(object),
  };
  return (
    <section className="page">
      <div className="line">
        <h1>Grammar</h1>
        {undo}
      </div>
      <p>
        Choose the examples that feel right. The first two words you define in
        the lexicon fill the noun slots. The sample verb <em>tala</em> means
        “see”.
      </p>
      <div className="panel example">
        <WandSparkles />
        <div>
          <small>YOUR SENTENCE · PLURAL SUBJECT</small>
          <h3>{line(order, inflect(plural))}</h3>
          <div className="phrase phonetic">
            /{intonation}
            {order
              .split("")
              .map((k) => ipaParts[k])
              .join(boundary)}
            /
          </div>
          <span>
            {meanings[subject] || "child"} (plural) · see ·{" "}
            {meanings[object] || "sun"}
          </span>
        </div>
      </div>
      <div className="phrasing">
        <label>
          Word boundaries{" "}
          <select
            value={boundary}
            onChange={(e) => change({ boundary: e.target.value })}
          >
            <option value=" ">Spaces</option>
            <option value="‿">‿ Linked</option>
            <option value=" | ">| Minor break</option>
            <option value=" ‖ ">‖ Major break</option>
          </select>
        </label>
        <label>
          Intonation{" "}
          <select
            value={intonation}
            onChange={(e) => change({ intonation: e.target.value })}
          >
            <option value="">Unmarked</option>
            <option value="↗">↗ Global rise</option>
            <option value="↘">↘ Global fall</option>
          </select>
        </label>
      </div>
      <h2>Which word order sounds best?</h2>
      <div className="options">
        {orderOptions.map((p) => (
          <button
            key={p}
            aria-pressed={order === p}
            onClick={() => change({ order: p })}
          >
            <strong>{line(p)}</strong>
            {line(p, s, true)} ({p})
          </button>
        ))}
      </div>
      <h2>How do you mark more than one?</h2>
      <div className="options plurals">
        {pluralOptions.map((p, i) => (
          <button
            key={p}
            aria-pressed={plural === p}
            onClick={() => change({ plural: p })}
          >
            <strong>{inflect(p)}</strong>
            {["Add -in", "Start with na-", "Repeat the word", "Use context"][i]}
          </button>
        ))}
      </div>
    </section>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
