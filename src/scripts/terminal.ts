import { about, experience, links, projects, whoami } from "../data/site";

// ---------------------------------------------------------------------------
// Tiny virtual filesystem
// ---------------------------------------------------------------------------

type Path = string[]; // [] is ~, ["projects"] is ~/projects

const ROOT_FILES = ["about.txt", "experience.txt", "links.txt", "cv.pdf"];
const DIRS = ["projects"];
const projectFile = (name: string) => `${name}.md`;

function resolve(cwd: Path, arg = ""): Path | null {
  let parts: Path = arg.startsWith("~") || arg.startsWith("/") ? [] : [...cwd];
  for (const seg of arg.replace(/^~\/?|^\//, "").split("/")) {
    if (!seg || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  return exists(parts) ? parts : null;
}

function exists(p: Path): boolean {
  if (p.length === 0) return true;
  if (p.length === 1) return ROOT_FILES.includes(p[0]) || DIRS.includes(p[0]);
  if (p.length === 2 && p[0] === "projects") return projects.some((x) => projectFile(x.name) === p[1]);
  return false;
}

const isDir = (p: Path) => p.length === 0 || (p.length === 1 && DIRS.includes(p[0]));
const show = (p: Path) => (p.length ? `~/${p.join("/")}` : "~");

function listing(p: Path): string[] {
  if (p.length === 0) return [...DIRS.map((d) => `${d}/`), ...ROOT_FILES];
  if (p[0] === "projects") return projects.map((x) => projectFile(x.name));
  return [];
}

// ---------------------------------------------------------------------------
// Output helpers (DOM only, never innerHTML with dynamic content)
// ---------------------------------------------------------------------------

type Out = HTMLElement;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function line(out: Out, ...parts: (string | Node)[]) {
  const p = el("p");
  for (const part of parts) p.append(part);
  out.append(p);
  return p;
}

const dim = (t: string) => el("span", "dim", t);
const strong = (t: string) => el("strong", undefined, t);

function link(text: string, url: string) {
  const a = el("a", undefined, text);
  a.href = url;
  if (/^https?:/.test(url)) {
    a.target = "_blank";
    a.rel = "noopener";
  }
  return a;
}

function cmdButton(text: string, cmd: string) {
  const b = el("button", "cmd-link", text);
  b.type = "button";
  b.dataset.cmd = cmd;
  return b;
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

interface Ctx {
  out: Out;
  args: string[];
  term: Terminal;
}

type Command = { help?: string; run: (c: Ctx) => void };

function catFile(out: Out, p: Path, term: Terminal) {
  const name = p.join("/");
  switch (name) {
    case "about.txt":
      about.forEach((t) => line(out, t));
      return;
    case "experience.txt":
      for (const e of experience) {
        const job = el("div", "job");
        line(job, dim(e.when), " ", strong(e.where), " ", dim(`· ${e.role}`));
        e.blurb.forEach((b) => line(job, b).classList.add("blurb"));
        out.append(job);
      }
      return;
    case "links.txt":
      links.forEach((l) => line(out, link(l.label, l.url)));
      return;
    case "cv.pdf":
      line(out, dim("cat: cv.pdf: binary file. Try "), cmdButton("open cv.pdf", "open cv.pdf"), dim("."));
      return;
  }
  const proj = projects.find((x) => `projects/${projectFile(x.name)}` === name);
  if (proj) {
    line(out, strong(`# ${proj.name}`), " ", dim(`[${proj.lang}]`));
    if (proj.image) {
      const img = el("img", "shot");
      img.src = proj.image.src;
      img.alt = proj.image.alt;
      img.width = proj.image.width;
      img.height = proj.image.height;
      out.append(img);
    }
    proj.details.forEach((d) => line(out, d));
    if (proj.play) line(out, dim("play: "), link(proj.play.replace("https://", ""), proj.play));
    line(out, dim("source: "), link(proj.url.replace("https://", ""), proj.url));
    return;
  }
  term.error(out, `cat: ${name}: No such file or directory`);
}

const commands: Record<string, Command> = {
  help: {
    help: "list commands",
    run: ({ out }) => {
      const seen = new Set<Command>(); // skip aliases
      for (const [name, c] of Object.entries(commands)) {
        if (!c.help || seen.has(c)) continue;
        seen.add(c);
        line(out, cmdButton(name, name), el("span", "pad", " ".repeat(Math.max(1, 10 - name.length))), dim(c.help));
      }
      line(out, dim("tab completes, ↑/↓ walks history, and anything underlined is clickable."));
    },
  },
  whoami: { help: "who is this", run: ({ out }) => void line(out, whoami) },
  ls: {
    help: "list files",
    run: ({ out, args, term }) => {
      const p = resolve(term.cwd, args[0] ?? "");
      if (!p) return term.error(out, `ls: ${args[0]}: No such file or directory`);
      if (!isDir(p)) return void line(out, args[0]);
      // Commands are relative to ~ so they keep working after a cd
      const rel = (entry: string) => [...p, entry.replace(/\/$/, "")].join("/");
      if (p[0] === "projects") {
        for (const x of projects) {
          const f = projectFile(x.name);
          line(out, cmdButton(f, `cat ~/${rel(f)}`), dim(` — ${x.desc}`));
        }
        return;
      }
      const row = line(out);
      for (const entry of listing(p)) {
        const verb = entry.endsWith("/") ? "ls" : entry.endsWith(".pdf") ? "open" : "cat";
        row.append(cmdButton(entry, `${verb} ~/${rel(entry)}`), "  ");
      }
    },
  },
  cd: {
    help: "change directory",
    run: ({ out, args, term }) => {
      const p = resolve(term.cwd, args[0] ?? "~");
      if (!p) return term.error(out, `cd: ${args[0]}: No such file or directory`);
      if (!isDir(p)) return term.error(out, `cd: ${args[0]}: Not a directory`);
      term.setCwd(p);
    },
  },
  pwd: { run: ({ out, term }) => void line(out, show(term.cwd).replace("~", "/home/harry")) },
  cat: {
    help: "print a file",
    run: ({ out, args, term }) => {
      if (!args.length) return term.error(out, "cat: missing file operand");
      for (const a of args) {
        const p = resolve(term.cwd, a);
        if (!p) term.error(out, `cat: ${a}: No such file or directory`);
        else if (isDir(p)) term.error(out, `cat: ${a}: Is a directory`);
        else catFile(out, p, term);
      }
    },
  },
  open: {
    help: "open a project, link or the cv",
    run: ({ out, args, term }) => {
      const a = (args[0] ?? "").replace(/^~\//, "").replace(/^projects\//, "").replace(/\.md$/, "");
      const proj = projects.find((x) => x.name === a);
      const target =
        proj?.url ??
        (a === "cv.pdf" || a === "cv"
          ? "/cv"
          : a === "github"
            ? "https://github.com/h22roscoe"
            : a === "linkedin"
              ? "https://www.linkedin.com/in/harryroscoe/"
              : null);
      if (!target) return term.error(out, `open: ${args[0] ?? ""}: nothing to open. Try a project name, cv, github or linkedin.`);
      line(out, dim("opening "), link(target, target), dim("…"));
      if (target.startsWith("/")) window.location.href = target;
      else window.open(target, "_blank", "noopener");
    },
  },
  cv: { help: "view my cv", run: (c) => commands.open.run({ ...c, args: ["cv"] }) },
  play: {
    help: "play one of my games",
    run: ({ out, args, term }) => {
      const playable = projects.filter((x) => x.play);
      const proj = args[0] ? playable.find((x) => x.name === args[0]) : playable[0];
      if (!proj?.play) {
        return term.error(out, `play: ${args[0]}: not a game. Try ${playable.map((x) => x.name).join(" or ")}.`);
      }
      line(out, dim("launching "), link(proj.play, proj.play), dim("…"));
      window.open(proj.play, "_blank", "noopener");
    },
  },
  neofetch: {
    help: "system info",
    run: ({ out }) => {
      const logo = [
        "\\\\       ",
        " \\\\      ",
        "  \\\\     ",
        " //\\\\    ",
        "//  \\\\   ",
        "     \\\\  ",
      ].join("\n");
      const info: [string, string][] = [
        ["", "harry@london"],
        ["", "------------"],
        ["OS", "nix-darwin"],
        ["Editor", "Helix"],
        ["Langs", "Haskell, Gleam, Erlang, TypeScript"],
        ["Work", "Artificial Labs"],
        ["Uptime", `${new Date().getFullYear() - 2018} years shipping software`],
        ["Hobbies", "running, football, League of Legends, Geoguessr"],
      ];
      const wrap = el("div", "neofetch");
      const info_ = el("pre", "nf-info");
      for (const [k, v] of info) {
        if (k) info_.append(el("span", "prompt", `${k}: `));
        info_.append(v, "\n");
      }
      wrap.append(el("pre", "nf-logo", logo), info_);
      out.append(wrap);
    },
  },
  history: {
    run: ({ out, term }) => term.hist.forEach((h, i) => line(out, dim(String(i + 1).padStart(4, " ")), "  ", h)),
  },
  echo: { run: ({ out, args }) => void line(out, args.join(" ")) },
  date: { run: ({ out }) => void line(out, new Date().toString()) },
  clear: { help: "clear the screen", run: ({ term }) => term.clear() },
  // Easter eggs
  sudo: { run: ({ out }) => void line(out, "harry is not in the sudoers file. This incident will be reported.") },
  vim: { run: ({ out }) => void line(out, "You are now trapped in vim. Type ", cmdButton(":q", ":q"), " to escape. (I use Helix, by the way.)") },
  ":q": { run: ({ out }) => void line(out, dim("Phew. You escaped vim.")) },
  hx: { run: ({ out }) => void line(out, "Good choice.") },
  rm: { run: ({ out }) => void line(out, "Nice try.") },
  exit: { run: ({ out }) => void line(out, "There is no escape. (Closing the tab works, though.)") },
  "nix-shell": { run: ({ out }) => void line(out, dim("warning: "), "you meant ", cmdButton("nix develop", "nix develop"), ", right?") },
  nix: {
    run: ({ out }) =>
      void line(out, dim("copying path '/nix/store/7x8k…-harry-1.0' from 'https://cache.nixos.org'… "), "done. You now have Harry in your closure."),
  },
};
commands.vi = commands.nvim = commands.vim;
commands.helix = commands.hx;
commands.ll = commands.ls;

// ---------------------------------------------------------------------------
// Terminal
// ---------------------------------------------------------------------------

class Terminal {
  cwd: Path = [];
  hist: string[] = [];
  private histIdx = 0;

  constructor(
    private root: HTMLElement,
    private history: HTMLElement,
    private form: HTMLFormElement,
    private input: HTMLInputElement,
    private label: HTMLElement,
  ) {}

  promptText() {
    return `harry@london ${show(this.cwd)} $`;
  }

  setCwd(p: Path) {
    this.cwd = p;
    this.label.textContent = this.promptText();
  }

  error(out: Out, msg: string) {
    line(out, el("span", "err", msg));
  }

  clear() {
    this.history.replaceChildren();
  }

  private echoLine(text: string) {
    const block = el("section", "block");
    const cl = el("p", "cmdline");
    cl.append(el("span", "prompt", this.promptText()), " ", el("span", "typed", text));
    const out = el("div", "out");
    block.append(cl, out);
    this.history.append(block);
    return out;
  }

  run(raw: string) {
    const cmdText = raw.trim();
    const out = this.echoLine(cmdText);

    if (cmdText) {
      this.hist.push(cmdText);
      this.histIdx = this.hist.length;
      const [name, ...args] = cmdText.split(/\s+/);
      const cmd = commands[name];
      if (cmd) cmd.run({ out, args, term: this });
      else line(out, el("span", "err", `command not found: ${name}. Try `), cmdButton("help", "help"));
    }
    if (!out.childElementCount) out.remove();
    this.input.value = "";
    this.form.scrollIntoView({ block: "end" });
  }

  complete() {
    const value = this.input.value;
    const parts = value.split(/\s+/);
    if (parts.length <= 1) {
      const matches = Object.keys(commands).filter((c) => c.startsWith(parts[0]));
      return this.applyCompletion(value, parts[0], matches.map((m) => `${m} `));
    }
    const word = parts[parts.length - 1];
    const slash = word.lastIndexOf("/");
    const dirPart = slash >= 0 ? word.slice(0, slash + 1) : "";
    const base = resolve(this.cwd, dirPart);
    if (!base || !isDir(base)) return;
    const matches = listing(base)
      .filter((e) => e.startsWith(word.slice(slash + 1)))
      .map((e) => dirPart + (e.endsWith("/") ? e : `${e} `));
    this.applyCompletion(value, word, matches);
  }

  private applyCompletion(value: string, word: string, matches: string[]) {
    if (matches.length === 0) return;
    const prefix = value.slice(0, value.length - word.length);
    if (matches.length === 1) {
      this.input.value = prefix + matches[0];
      return;
    }
    // Extend to the longest common prefix, then show the options
    let common = matches[0];
    for (const m of matches) while (!m.startsWith(common)) common = common.slice(0, -1);
    if (common.trim().length > word.length) {
      this.input.value = prefix + common.trimEnd();
      return;
    }
    line(this.echoLine(value), ...matches.flatMap((m) => [m.trim(), "  "]));
    this.form.scrollIntoView({ block: "end" });
  }

  key(e: KeyboardEvent) {
    if (e.key === "Tab") {
      e.preventDefault();
      this.complete();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (this.histIdx > 0) this.input.value = this.hist[--this.histIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      this.histIdx = Math.min(this.histIdx + 1, this.hist.length);
      this.input.value = this.hist[this.histIdx] ?? "";
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      this.clear();
    } else if (e.key === "c" && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      this.echoLine(`${this.input.value}^C`).remove();
      this.input.value = "";
      this.form.scrollIntoView({ block: "end" });
    }
  }
}

// ---------------------------------------------------------------------------
// Intro animation: type out the pre-rendered commands once per session
// ---------------------------------------------------------------------------

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function intro(blocks: HTMLElement[], skipped: () => boolean) {
  const typed = blocks.map((b) => b.querySelector<HTMLElement>(".typed")!);
  const texts = typed.map((t) => t.textContent ?? "");
  blocks.forEach((b) => b.classList.add("pending"));
  for (let i = 0; i < blocks.length; i++) {
    if (skipped()) break;
    const b = blocks[i];
    typed[i].textContent = "";
    b.classList.remove("pending");
    b.classList.add("typing");
    for (const ch of texts[i]) {
      if (skipped()) break;
      typed[i].textContent += ch;
      await sleep(40 + Math.random() * 50);
    }
    typed[i].textContent = texts[i];
    await sleep(skipped() ? 0 : 180);
    b.classList.remove("typing");
    await sleep(skipped() ? 0 : 320);
  }
  blocks.forEach((b, i) => {
    b.classList.remove("pending", "typing");
    typed[i].textContent = texts[i];
  });
}

export async function initTerminal() {
  const root = document.getElementById("term");
  const history = document.getElementById("history");
  const form = document.getElementById("prompt-form") as HTMLFormElement | null;
  const input = document.getElementById("cmd") as HTMLInputElement | null;
  const label = document.getElementById("prompt-label");
  const hints = document.getElementById("hints");
  if (!root || !history || !form || !input || !label || !hints) return;

  const term = new Terminal(root, history, form, input, label);
  root.querySelector(".static-cursor")?.remove();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = sessionStorage.getItem("introSeen") === "1";
  if (!reduced && !seen) {
    let skip = false;
    const onSkip = () => (skip = true);
    window.addEventListener("keydown", onSkip, { once: true });
    window.addEventListener("pointerdown", onSkip, { once: true });
    const blocks = Array.from(history.querySelectorAll<HTMLElement>(":scope > .block"));
    await intro(blocks, () => skip);
    window.removeEventListener("keydown", onSkip);
    window.removeEventListener("pointerdown", onSkip);
    sessionStorage.setItem("introSeen", "1");
  }

  form.hidden = false;
  hints.hidden = false;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (!touch) input.focus({ preventScroll: true });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    term.run(input.value);
  });
  input.addEventListener("keydown", (e) => term.key(e));

  // Clickable commands anywhere in the terminal
  root.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const btn = target.closest<HTMLElement>("[data-cmd]");
    if (btn) {
      term.run(btn.dataset.cmd!);
      if (!touch) input.focus({ preventScroll: true });
      return;
    }
    // Click on empty space focuses the prompt (but don't steal text selections or links)
    if (!target.closest("a") && !window.getSelection()?.toString() && !touch) input.focus({ preventScroll: true });
  });
}
