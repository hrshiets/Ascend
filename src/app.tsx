import cards from "./cards.json";
import React, { useState as S, useEffect as E } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import {
  LayoutGrid,
  CalendarDays,
  BookOpen,
  Library,
  Timer,
  Calculator,
  ChartColumn,
  NotebookPen,
  User,
  ArrowRight,
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Search,
  Sun,
  Moon,
  Brain,
  ClipboardCheck,
  Trash2,
  Bookmark,
  Play,
  Menu,
  Flame,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./style.css";
import Peak from "./Peak";
import { rows, tests, links, drills } from "./data.json";
import topics from "./topics.json";
const env = import.meta.env,
  db =
    env.VITE_URL && env.VITE_PUBLIC_KEY
      ? createClient(env.VITE_URL, env.VITE_PUBLIC_KEY)
      : null;
const nav = [
    "Overview",
    "Planner",
    "Syllabus",
    "Library",
    "Focus room",
    "Speed gym",
    "Flashcards",
    "Mock tests",
    "Notebook",
    "Analytics",
    "Profile",
  ],
  icons = [
    LayoutGrid,
    CalendarDays,
    BookOpen,
    Library,
    Timer,
    Calculator,
    Brain,
    ClipboardCheck,
    NotebookPen,
    ChartColumn,
    User,
  ];
const now = (t = Date.now()) =>
    new Date(t + 19800000).toISOString().slice(0, 10),
  nice = (d) =>
    new Date(d + "T12:00").toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
  subjects = [
    "Quantitative aptitude",
    "Data & logic",
    "Verbal ability",
    "Mental maths",
    "Revision",
  ];
const schedule = rows as any[],
  dates = schedule.map((a) => a[0]),
  units = Object.entries(topics),
  all = units.flatMap(([g, u]) => u);
const uid = () => crypto.randomUUID();
const init = {
  name: "Student",
  goal: 180,
  target: 330,
  done: {},
  logs: [],
  marks: [],
  notes: [],
  saved: {},
  stats: [],
  custom: [],
  timer: null,
};
let pageURL = location.origin + location.pathname;
function Auth() {
  const [id, set] = S(db ? "" : "local"),
    [msg, M] = S(""),
    [mode, A] = S("Sign in"),
    [loaded, L] = S<any>(),
    [status, U] = S("");
  E(() => {
    if (db) {
      const { data } = db.auth.onAuthStateChange((e, s) => {
        if (e === "PASSWORD_RECOVERY") A("New password");
        set(s?.user.id || "");
      });
      return () => data.subscription.unsubscribe();
    }
  }, []);
  E(() => {
    L(null);
    if (!id) return;
    if (!db) {
      L(JSON.parse(localStorage.ascend || "null") || init);
      return;
    }
    let active = true;
    db.from("plans")
      .select("body,version")
      .eq("owner", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          M(error.message);
          return;
        }
        L({ ...init, ...data?.body, version: data?.version || 0 });
      });
    return () => {
      active = false;
    };
  }, [id]);
  async function login(e) {
    e.preventDefault();
    const { email, password } = Object.fromEntries(
      new FormData(e.target),
    ) as any;
    const { error } = await (mode === "Register"
      ? db.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: pageURL },
        })
      : mode === "Recover"
        ? db.auth.resetPasswordForEmail(email, { redirectTo: pageURL })
        : mode === "New password"
          ? db.auth.updateUser({ password })
          : db.auth.signInWithPassword({ email, password }));
    M(error?.message || "Check your email if confirmation is required.");
    if (!error) A("Sign in");
  }
  if (id && loaded && mode !== "New password")
    return <App key={id} initial={loaded} id={id} />;
  return (
    <main className="auth">
      <form onSubmit={login}>
        <img width="52" src="./icon.svg" />
        <h1>Ascend · {mode}</h1>
        {mode !== "New password" && (
          <input type="email" placeholder="Email" name="email" required />
        )}
        {mode !== "Recover" && (
          <input
            type="password"
            placeholder="Password"
            minLength={10}
            name="password"
            required
          />
        )}
        <button className="primary">{mode}</button>
        {["Register", "Sign in", "Recover"]
          .filter((x) => x !== mode)
          .map((t) => (
            <button type="button" key={t} onClick={() => A(t)}>
              {t}
            </button>
          ))}
        <p>{msg}</p>
      </form>
    </main>
  );
}
function App({ initial, id }) {
  const [edit, editLog] = S<any>();
  const [s, D] = S<any>(initial),
    [page, P] = S(0),
    [day, J] = S(Math.max(0, dates.indexOf(now()))),
    [pop, B] = S(""),
    [topic, T] = S("Percentages"),
    [sub, H] = S(0),
    [clock, C] = S(Date.now()),
    [q, Q] = S(""),
    [menu, F] = S(false),
    [status, U] = S(""),
    [reveal, R] = S(false),
    [quiz, Z] = S(0),
    [ans, A] = S(""),
    [start, W] = S(Date.now()),
    [err, Y] = S("");
  const version = React.useRef(initial.version),
    writing = React.useRef(false),
    pending = React.useRef<any>(null);
  async function save(body) {
    if (!db) {
      localStorage.ascend = JSON.stringify(body);
      return;
    }
    pending.current = body;
    if (writing.current) return;
    writing.current = true;
    while (pending.current) {
      const body = pending.current;
      pending.current = null;
      U("Saving…");
      let v = version.current;
      const { data, error } = await (
        v
          ? db
              .from("plans")
              .update({ body, version: v + 1 })
              .eq("owner", id)
              .eq("version", v)
          : db.from("plans").insert({ body, owner: id, version: 1 })
      )
        .select("version")
        .single();
      if (error || !data) {
        U("Unsaved changes · export a backup before reloading");
        break;
      }
      version.current = data.version;
      U("Saved");
    }
    writing.current = false;
  }
  function patch(o) {
    const a = { ...s, ...o };
    D(a);
    save(a);
  }
  function go(i) {
    P(i);
    F(false);
    B("");
    Q("");
    window.scrollTo(0, 0);
    if (i === 5) W(Date.now());
  }
  function open(t, i) {
    T(t);
    H(i);
    B("Learn");
  }
  function log(t = topic, i = sub, entry = null) {
    editLog(entry);
    T(t);
    H(i);
    Y("");
    B("Log study");
  }
  E(() => {
    let t = setInterval(() => C(Date.now()), 1000);
    function key(e) {
      if (e.key === "Escape") {
        B("");
        F(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        go(2);
        setTimeout(() => document.getElementById("search")?.focus(), 80);
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(t);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const row = schedule[day],
    date = row[0],
    timer = s.timer,
    elapsed = timer
      ? timer.used + (timer.at ? Math.max(0, clock - timer.at) : 0)
      : 0,
    remaining = Math.max(
      0,
      Math.ceil(((timer?.limit || 0) * 60000 - elapsed) / 1000),
    );
  const tasks = (
    row[2].startsWith("Mock")
      ? ["Full test · " + row[2], "Score and flag guesses"]
      : row.slice(3, 6)
  ).map((t, i) => ({ t, i, key: date + i, n: row[6].split(" / ")[i] }));
  if (row[7] !== "None")
    tasks.unshift({
      t: "Speed drill " + row[7] + Math.max(1, ((row[1] - 1) % 12) + 1),
      i: 3,
      key: date + "s",
    });
  tasks.push({ t: row[8], i: 4, key: date + "r" });
  tasks.push(...s.custom.filter((x) => x.date === date));
  const sum = (a) => a.reduce((b, x) => b + Number(x.min), 0),
    mins = sum(s.logs.filter((x) => x.date === date)),
    total = sum(s.logs),
    goal = Math.min(s.goal, row[9]),
    percent = Math.min(100, Math.round((mins / goal) * 100)),
    progress = Math.min(
      100,
      Math.round(
        (Object.keys(s.done).filter((k) => s.done[k] && k.startsWith("2027"))
          .length /
          rows.reduce(
            (n, r) =>
              n +
              (String(r[2]).startsWith("Mock") ? 3 : r[7] === "None" ? 4 : 5),
            0,
          )) *
          100,
      ),
    );
  const next = tasks.find((a) => !s.done[a.key]),
    due = s.notes.filter((a) => a.due && a.due <= now()),
    best = Math.max(0, ...s.marks.map((a) => a.score)),
    count = s.logs.reduce((b, x) => b + Number(x.tried), 0),
    right = s.logs.reduce((b, x) => b + Number(x.right), 0);
  const gym = drills[Math.floor(quiz / 10) % 72],
    gi = quiz % 10,
    ganswer = gym[11].split("/")[gi].trim(),
    focus = (t, i) => {
      T(t);
      H(i);
      go(4);
    };
  const totalBy = subjects.map((_, i) => sum(s.logs.filter((a) => a.i === i)));
  function toggle(k) {
    patch({ done: { ...s.done, [k]: !s.done[k] } });
  }
  function remove(k, x) {
    if (confirm("Remove this entry?"))
      patch({ [k]: s[k].filter((a) => a !== x) });
  }
  function submit(e) {
    e.preventDefault();
    let a: any = Object.fromEntries(new FormData(e.target));
    a.key = uid();
    a.i = Number(a.i);
    Y("");
    if (pop === "Log study") {
      if (+a.right > +a.tried) return Y("Correct cannot exceed attempts.");
      patch({
        logs: [a, ...s.logs.filter((x) => x.key !== a.edit)],
        ...(timer && a.from ? { timer: null } : {}),
      });
    }
    if (pop === "Add task") patch({ custom: [...s.custom, a] });
    if (pop === "Add card") patch({ notes: [{ ...a, level: 0 }, ...s.notes] });
    if (pop === "Mock result") {
      a.score = 0;
      for (let j = 0; j < 3; j++) {
        if (+a["c" + j] > +a["a" + j]) return Y("Check correct answers.");
        a.score += 5 * a["c" + j] - a["a" + j];
      }
      patch({ marks: [a, ...s.marks] });
    }
    B("");
  }
  const input = (
    label,
    name,
    type = "text",
    value: any = "",
    min = 0,
    max = 100000,
  ) => (
    <label>
      {label}
      <input
        required
        name={name}
        type={type}
        defaultValue={value}
        {...(type === "number" ? { min, max } : {})}
      />
    </label>
  );
  const select = (
    <label>
      Subject
      <select name="i" defaultValue={sub}>
        {subjects.map((x, i) => (
          <option value={i} key={i}>
            {x}
          </option>
        ))}
      </select>
    </label>
  );
  const btn = (t, fn) => (
    <button className="primary" onClick={fn}>
      {t}
      <ArrowRight />
    </button>
  );
  const resources = (list) =>
    list.map(([a, b, url]) => (
      <div className="item" key={url}>
        <a href={url} target="_blank" rel="noreferrer">
          <small>{a}</small>
          {b} ↗
        </a>
        <button
          aria-label="Bookmark"
          onClick={() => patch({ saved: { ...s.saved, [url]: !s.saved[url] } })}
        >
          <Bookmark fill={s.saved[url] ? "currentColor" : "none"} />
        </button>
      </div>
    ));
  const calendar = (
    <section>
      <div className="line">
        <button disabled={!day} onClick={() => J(day - 1)}>
          <ChevronLeft />
        </button>
        <input
          aria-label="Plan date"
          type="date"
          min={dates[0]}
          max={dates.at(-1)}
          value={date}
          onChange={(e) =>
            dates.includes(e.target.value) && J(dates.indexOf(e.target.value))
          }
        />
        <button disabled={day === 150} onClick={() => J(day + 1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="week">
        {dates
          .slice(
            Math.min(144, Math.max(0, day - 3)),
            Math.min(144, Math.max(0, day - 3)) + 7,
          )
          .map((d) => (
            <button
              key={d}
              className={date === d ? "active" : ""}
              onClick={() => J(dates.indexOf(d))}
            >
              <small>{nice(d).slice(0, 3)}</small>
              {+d.slice(-2)}
            </button>
          ))}
      </div>
    </section>
  );
  const list = (
    <section>
      <div className="line">
        <h2>
          {date === now() ? "Today’s plan" : nice(date)}{" "}
          <small>
            {row[2]} · {goal} min
          </small>
        </h2>
        <button onClick={() => B("Add task")}>
          <Plus />
          Task
        </button>
      </div>
      {tasks.map(({ t, i, key, n }) => (
        <div className={"item " + (s.done[key] ? "done" : "")} key={key}>
          <button
            className="tick"
            aria-label="Toggle completion"
            onClick={() => toggle(key)}
          >
            {s.done[key] && <Check />}
          </button>
          <button
            className="task"
            onClick={() => {
              if (i === 3 && t.startsWith("Speed drill")) {
                Z(
                  Math.max(
                    0,
                    drills.findIndex((r) => r[0] === t.split(" ").at(-1)),
                  ) * 10,
                );
                A("");
                go(5);
              } else open(t, i);
            }}
          >
            <small className={"s" + i}>
              {subjects[i]} {n && /^\d+$/.test(n) && " · " + n + " Q"}
            </small>
            {t}
          </button>
          <button title="Start focus" onClick={() => focus(t, i)}>
            <Play />
          </button>
          {key.length > 20 && (
            <button
              onClick={() =>
                remove(
                  "custom",
                  s.custom.find((x) => x.key === key),
                )
              }
            >
              <Trash2 />
            </button>
          )}
        </div>
      ))}
    </section>
  );
  const stats = (
    <section>
      <h2>Study goal</h2>
      <div
        className="ring"
        style={{
          background:
            "conic-gradient(var(--lime) " + percent + "%,var(--line) 0)",
        }}
      >
        <div>
          <strong>{percent}%</strong>
          <small>
            {mins} / {goal} min
          </small>
        </div>
      </div>
      <div className="line">
        Revision due{" "}
        <button onClick={() => go(6)}>
          {due.length} cards <ChevronRight />
        </button>
      </div>
      <div className="line">
        Best mock{" "}
        <b>
          {s.marks.length ? best : "—"} / {s.target}
        </b>
      </div>
    </section>
  );
  const filtered = (x) => x.toLowerCase().includes(q.toLowerCase());
  const search = (
    <input
      id="search"
      placeholder="Search topics or resources…"
      value={q}
      onChange={(e) => Q(e.target.value)}
    />
  );
  const match =
    all.find((t) => t === topic) ||
    units
      .slice(6)
      .flatMap(([g, u], i) => (i + 1 === sub ? u : []))
      .find((t) =>
        topic
          .toLowerCase()
          .split(/[^a-z]+/)
          .some(
            (w) => w.length >= 4 && t.toLowerCase().includes(w.slice(0, 5)),
          ),
      ) ||
    all.find(
      (t) =>
        topic
          .toLowerCase()
          .replace("%", "percentages")
          .split(/[^a-z]+/)
          .some(
            (w) => w.length >= 4 && t.toLowerCase().includes(w.slice(0, 5)),
          ) &&
        units.findIndex(([g, u]) => u.includes(t)) < 6 &&
        sub === 0,
    ) ||
    (sub === 1
      ? "Tables"
      : sub === 2
        ? "Reading comprehension"
        : "Percentages");
  const topicLinks = links
    .slice(
      sub === 0 ? 0 : sub === 1 ? 14 : 20,
      sub === 0 ? 14 : sub === 1 ? 20 : 26,
    )
    .sort(
      (a, b) =>
        Number(
          topic
            .toLowerCase()
            .includes(b[1].split(" ")[0].toLowerCase().slice(0, 4)),
        ) -
        Number(
          topic
            .toLowerCase()
            .includes(a[1].split(" ")[0].toLowerCase().slice(0, 4)),
        ),
    );
  return (
    <div className={"app " + (s.light ? "light" : "")}>
      <aside className={menu ? "show" : ""}>
        <h2>
          <img width="34" src="./icon.svg" /> ASCEND
        </h2>
        {nav.map((x, i) => {
          const Icon = icons[i];
          return (
            <React.Fragment key={x}>
              {[0, 4, 9].includes(i) && (
                <small>
                  {i === 0 ? "WORKSPACE" : i === 4 ? "PRACTICE" : "PERSONAL"}
                </small>
              )}
              <button
                className={page === i ? "active" : ""}
                onClick={() => go(i)}
              >
                <Icon />
                {x}
              </button>
            </React.Fragment>
          );
        })}
        <button onClick={() => go(10)} className="avatar">
          <b>{s.name.slice(0, 1)}</b>
          {s.name}
        </button>
      </aside>
      {menu && <div className="veil" onClick={() => F(false)} />}
      <main>
        <header>
          <button className="hamb" onClick={() => F(true)}>
            <Menu />
          </button>
          <b>
            JIPMAT <em>2027</em>
          </b>
          <i />
          {timer && (
            <button onClick={() => go(4)}>
              <Timer />
              {remaining}s
            </button>
          )}
          <button aria-label="Search" onClick={() => go(2)}>
            <Search />
          </button>
          <button aria-label="Theme" onClick={() => patch({ light: !s.light })}>
            {s.light ? <Moon /> : <Sun />}
          </button>
          <button className="primary" onClick={() => log()}>
            <Plus />
            Log study
          </button>
        </header>
        <small>
          {db
            ? status || "Private account"
            : "Local workspace · this browser only"}{" "}
          · {nice(now())} IST
        </small>
        <article key={page}>
          <h1>{page === 0 ? "Welcome, " + s.name : nav[page]}</h1>
          {page === 0 && (
            <>
              <div className="hero">
                <Peak p={progress} />
                <div>
                  <small>JIPMAT / DAY {day + 1} OF 151</small>
                  <h1>Road to {s.target}+</h1>
                  <p>{progress}% of core tasks complete</p>
                  {btn(next ? "Continue plan" : "Open planner", () => go(1))}
                </div>
              </div>
              <div className="cols">
                <div>{list}</div>
                <div>
                  {stats}
                  <section>
                    <h3>Next mock</h3>
                    {tests.find((a) => a[0] >= date)?.join(" · ") ||
                      "Review your scores"}
                    <button onClick={() => go(7)}>
                      Mock centre <ArrowRight />
                    </button>
                  </section>
                </div>
              </div>
            </>
          )}
          {page === 1 && (
            <>
              {calendar}
              {list}
            </>
          )}
          {page === 2 && (
            <>
              {search}
              {units.map(([g, u], j) => (
                <section key={g}>
                  <h2>{g}</h2>
                  {u
                    .filter((t) => filtered(t) || filtered(g))
                    .map((t) => (
                      <div className="item" key={t}>
                        <button
                          className="tick"
                          aria-label="Mark learned"
                          onClick={() => toggle(t)}
                        >
                          {s.done[t] && <Check />}
                        </button>
                        <button
                          className="task"
                          onClick={() => open(t, j < 6 ? 0 : j - 5)}
                        >
                          {t}
                        </button>
                        <ChevronRight />
                      </div>
                    ))}
                </section>
              ))}
            </>
          )}
          {page === 3 && (
            <>
              {search}
              <section>
                <h2>Saved</h2>
                {resources(links.filter((l) => s.saved[l[2]]))}
              </section>
              <section>
                <h2>Lessons & official resources</h2>
                {resources(links.filter((l) => filtered(l.join(" "))))}
              </section>
            </>
          )}
          {page === 4 && (
            <section className="center">
              <Peak p={0} />
              <h2>{timer?.topic || topic}</h2>
              {timer ? (
                <>
                  <h1>
                    {remaining
                      ? Math.floor(remaining / 60) +
                        ":" +
                        String(remaining % 60).padStart(2, "0")
                      : "Time’s up"}
                  </h1>
                  <button
                    onClick={() =>
                      patch({
                        timer: {
                          ...timer,
                          used: elapsed,
                          at: timer.at ? 0 : Date.now(),
                        },
                      })
                    }
                  >
                    {timer.at ? "Pause" : "Resume"}
                  </button>
                  {btn("Finish & log", () => log(timer.topic, timer.i))}
                  <button
                    onClick={() =>
                      confirm("Discard timer?") && patch({ timer: null })
                    }
                  >
                    Discard
                  </button>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const a = Object.fromEntries(new FormData(e.currentTarget));
                    patch({ timer: { ...a, at: Date.now(), used: 0 } });
                  }}
                >
                  {input("Topic", "topic", "text", topic)}
                  {select}
                  {input("Minutes", "limit", "number", 25, 1, 210)}
                  <button className="primary">Start focus</button>
                </form>
              )}
            </section>
          )}
          {page === 5 && (
            <section>
              <select
                aria-label="Drill"
                value={Math.floor(quiz / 10) % 72}
                onChange={(e) => {
                  Z(+e.target.value * 10);
                  A("");
                  W(Date.now());
                }}
              >
                {drills.map(([x], i) => (
                  <option key={x} value={i}>
                    {x} ·{" "}
                    {
                      [
                        "Products",
                        "Division",
                        "Percentages",
                        "Find the base",
                        "Reverse changes",
                        "Mixed",
                      ][i % 6]
                    }
                  </option>
                ))}
              </select>
              <small>QUESTION {gi + 1} / 10</small>
              <h1>{gym[gi + 1]}</h1>
              <form
                key={quiz}
                onSubmit={(e) => {
                  e.preventDefault();
                  if (ans) {
                    A("");
                    Z((quiz + 1) % 720);
                    W(Date.now());
                    return;
                  }
                  const v = new FormData(e.currentTarget).get("answer");
                  A(+v === +ganswer ? "Correct!" : "Answer · " + ganswer);
                  patch({
                    stats: [
                      ...s.stats,
                      {
                        quiz,
                        ok: +v === +ganswer,
                        seconds: (Date.now() - start) / 1000,
                      },
                    ],
                  });
                }}
              >
                <input
                  name="answer"
                  aria-label="Answer"
                  type="number"
                  step="any"
                  required
                  readOnly={!!ans}
                  autoFocus
                />
                <h2>{ans}</h2>
                <button className="primary">
                  {ans ? "Next" : "Check answer"}
                </button>
              </form>
              <p>
                {s.stats.filter((x) => x.ok).length} correct / {s.stats.length}{" "}
                attempts
              </p>
            </section>
          )}
          {page === 6 && (
            <section>
              <h2>{due.length} due</h2>
              {due.length > 0 && (
                <>
                  <h1>{due[0].t}</h1>
                  {reveal ? (
                    <>
                      <p>{due[0].body}</p>
                      {["Again", "Hard", "Good", "Easy"].map((a, i) => (
                        <button
                          key={a}
                          onClick={() => {
                            const level =
                              i === 0 ? 0 : Math.min(4, due[0].level + i - 1);
                            patch({
                              notes: s.notes.map((x) =>
                                x === due[0]
                                  ? {
                                      ...x,
                                      level,
                                      due: now(
                                        Date.now() +
                                          86400000 * [1, 3, 7, 14, 30][level],
                                      ),
                                    }
                                  : x,
                              ),
                            });
                            R(false);
                          }}
                        >
                          {a}
                        </button>
                      ))}
                    </>
                  ) : (
                    btn("Reveal", () => R(true))
                  )}
                </>
              )}
              {btn("Create flashcard", () => B("Add card"))}
            </section>
          )}
          {page === 7 && (
            <>
              <section>
                {btn("Record mock", () => {
                  Y("");
                  B("Mock result");
                })}
                {s.marks.map((x) => (
                  <div className="item" key={x.key}>
                    <div>
                      {x.t} · {x.date}
                      <h2>{x.score} / 400</h2>
                      {["QA", "DILR", "VARC"]
                        .map((z, i) => z + " " + (5 * x["c" + i] - x["a" + i]))
                        .join(" · ")}
                      <p>{x.body}</p>
                    </div>
                    <button onClick={() => remove("marks", x)}>
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </section>
              <section>
                <h2>Planned tests</h2>
                {tests.map(([d, t]) => (
                  <button
                    key={d}
                    onClick={() => {
                      J(dates.indexOf(d));
                      go(1);
                    }}
                  >
                    {nice(d)} · {t}
                    <ArrowRight />
                  </button>
                ))}
                {resources([links[32]])}
              </section>
            </>
          )}
          {page === 8 && (
            <>
              {btn("Add note or mistake", () => B("Add card"))}
              {s.notes.map((x) => (
                <section key={x.key}>
                  <small>
                    {x.type} · {x.due || "Reference"}
                  </small>
                  <h2>{x.t}</h2>
                  <p>{x.body}</p>
                  <button onClick={() => remove("notes", x)}>
                    <Trash2 />
                    Remove
                  </button>
                </section>
              ))}
            </>
          )}
          {page === 9 && (
            <>
              <section>
                <h2>{total} minutes studied</h2>
                <p>
                  {count} questions ·{" "}
                  {count
                    ? Math.round((right / count) * 100) + "% correct"
                    : "No practice results yet"}
                </p>
                {totalBy.map((v, i) => (
                  <div key={i}>
                    <div className="line">
                      <span className={"s" + i}>{subjects[i]}</span>
                      {v} min
                    </div>
                    <progress value={v} max={total || 1} />
                  </div>
                ))}
              </section>
              <section>
                <h2>Daily activity</h2>
                <div className="heat">
                  {dates.map((d, i) => (
                    <button
                      key={d}
                      title={d}
                      onClick={() => {
                        J(i);
                        go(1);
                      }}
                      style={{
                        background: "var(--lime)",
                        opacity:
                          0.1 +
                          0.9 *
                            Math.min(
                              1,
                              sum(s.logs.filter((x) => x.date === d)) / s.goal,
                            ),
                      }}
                    />
                  ))}
                </div>
                <h2>Study history</h2>
                {s.logs.map((x) => (
                  <div className="item" key={x.key}>
                    <div>
                      <small>
                        {x.date} · {subjects[x.i]}
                      </small>
                      {x.t} · {x.min} min<p>{x.body}</p>
                    </div>
                    <button onClick={() => log(x.t, x.i, x)}>Edit</button>
                    <button
                      aria-label="Delete"
                      onClick={() => remove("logs", x)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </section>
            </>
          )}
          {page === 10 && (
            <>
              <section>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    patch(Object.fromEntries(new FormData(e.currentTarget)));
                    go(0);
                  }}
                >
                  {input("Username / display name", "name", "text", s.name)}
                  {input("Daily goal (min)", "goal", "number", s.goal, 15, 210)}
                  {input("Target score", "target", "number", s.target, 1, 400)}
                  <label>
                    Exam date · only enter a confirmed date
                    <input type="date" name="exam" defaultValue={s.exam} />
                  </label>
                  {s.exam && (
                    <p>
                      {Math.ceil(
                        (Date.parse(s.exam) - Date.parse(now())) / 86400000,
                      )}{" "}
                      days until exam
                    </p>
                  )}
                  <button className="primary">Save profile</button>
                </form>
              </section>
              <section>
                <p>
                  {db
                    ? "Signed in · save a backup before changing devices."
                    : "Local mode stores progress in this browser without a password. Clearing site data will erase it. Enable Supabase for private cloud accounts."}
                </p>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(
                      new Blob([JSON.stringify(s)], {
                        type: "application/json",
                      }),
                    );
                    a.download = "ascend-backup.json";
                    a.click();
                  }}
                >
                  Export JSON backup
                </button>
                <label>
                  Restore your Ascend JSON backup
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const a = JSON.parse(await file.text());
                        if (
                          typeof a.name !== "string" ||
                          !["logs", "custom", "stats", "notes", "marks"].every(
                            (k) => Array.isArray(a[k]),
                          ) ||
                          !a.done ||
                          !a.saved
                        )
                          throw Error();
                        if (confirm("Replace progress with this backup?"))
                          patch(a);
                      } catch {
                        alert("Choose a valid Ascend backup.");
                      }
                    }}
                  />
                </label>
                {db && (
                  <button onClick={() => db.auth.signOut()}>Sign out</button>
                )}
              </section>
            </>
          )}
        </article>
      </main>
      {pop && (
        <div
          className="overlay"
          onClick={(e) => e.target === e.currentTarget && B("")}
        >
          <section role="dialog">
            <div className="line">
              <h2>{pop}</h2>
              <button aria-label="Close" onClick={() => B("")}>
                <X />
              </button>
            </div>
            {pop === "Learn" ? (
              <>
                <small>{subjects[sub]}</small>
                <h1>{topic}</h1>
                <section>
                  <small>QUICK PRACTICE · {match}</small>
                  <h3>{cards[match][0]}</h3>
                  <details>
                    <summary>Show solution</summary>
                    <p>{cards[match][1]}</p>
                  </details>
                </section>
                {/percent|base|increase|decrease|%/i.test(topic) ? (
                  <p>
                    To reverse a 22.5% rise, divide by 1.225. Since 1.225 =
                    49/40, a final 98 gives 98 ÷ 49 × 40 = 80. For 0.25% of x =
                    20, multiply 20 by 400 to get 8,000.
                  </p>
                ) : (
                  <p>
                    Try three examples from the matching SuperGrads exercise
                    without notes. If two or more go wrong, review one worked
                    solution before timing the next set.
                  </p>
                )}
                <div className="line">
                  {btn("Focus", () => focus(topic, sub))}
                  <button onClick={() => log()}>Log study</button>
                  <button onClick={() => B("Add card")}>Note</button>
                </div>
                <h3>Subject videos</h3>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={
                    "https://www.youtube.com/results?search_query=" +
                    encodeURIComponent("IPMAT " + topic + " lecture")
                  }
                >
                  Search YouTube for this topic ↗
                </a>
                {resources(topicLinks)}
                {resources([links[32]])}
              </>
            ) : (
              <form onSubmit={submit}>
                {pop !== "Add card" &&
                  input(
                    "Date",
                    "date",
                    "date",
                    pop === "Add task"
                      ? date
                      : pop === "Log study"
                        ? edit?.date || now()
                        : now(),
                  )}
                {pop === "Mock result" ? (
                  <>
                    {input("Paper", "t")}
                    {["QA", "DILR", "VARC"].map((t, i) => (
                      <div className="line" key={t}>
                        {input(
                          t + " attempted",
                          "a" + i,
                          "number",
                          0,
                          0,
                          i === 2 ? 34 : 33,
                        )}
                        {input(
                          "Correct",
                          "c" + i,
                          "number",
                          0,
                          0,
                          i === 2 ? 34 : 33,
                        )}
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    {select}
                    {input(
                      "Topic or prompt",
                      "t",
                      "text",
                      pop === "Add task" ? "" : topic,
                    )}
                  </>
                )}
                {pop === "Add card" && (
                  <>
                    <select name="type">
                      <option>Vocabulary</option>
                      <option>Mistake</option>
                      <option>Note</option>
                    </select>
                    <label>
                      Review date (clear to skip)
                      <input name="due" type="date" defaultValue={now()} />
                    </label>
                  </>
                )}
                {pop === "Log study" && (
                  <>
                    <input name="edit" type="hidden" value={edit?.key || ""} />
                    {input(
                      "Study minutes",
                      "min",
                      "number",
                      edit?.min ||
                        (timer ? Math.max(1, Math.round(elapsed / 60000)) : 25),
                      1,
                      1440,
                    )}
                    {timer && !edit && (
                      <label>
                        <input
                          name="from"
                          type="checkbox"
                          defaultChecked={topic === timer.topic}
                        />{" "}
                        End current timer
                      </label>
                    )}
                    <div className="line">
                      {input("Attempts", "tried", "number", edit?.tried || 0)}
                      {input("Correct", "right", "number", edit?.right || 0)}
                    </div>
                  </>
                )}
                {pop !== "Add task" && (
                  <textarea
                    defaultValue={pop === "Log study" ? edit?.body : ""}
                    name="body"
                    placeholder="Notes or answer"
                    required={pop === "Add card"}
                  />
                )}
                <b>{err}</b>
                <button className="primary">Save</button>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Auth />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js");
