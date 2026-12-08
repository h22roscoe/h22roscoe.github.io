// Single source of truth for the homepage and the interactive terminal.

export interface Project {
  name: string;
  url: string;
  desc: string;
  lang: string;
  details: string[];
  /** Where to play it, for things you can use in a browser. */
  play?: string;
  /** Shown with the project's details. */
  image?: { src: string; alt: string; width: number; height: number };
  /** Shown in full on the homepage, after `ls projects/`. */
  featured?: boolean;
}

export interface Job {
  when: string;
  where: string;
  role: string;
  blurb: string[];
}

export const whoami = "Harry Roscoe. Senior Haskell engineer in London.";

export const about = [
  "I'm a software engineer in London who likes functional programming, distributed systems and building things that are fun to use.",
  "These days I write Haskell at Artificial Labs. Before that I spent seven years at Unlikely AI, joining as the founding employee and seeing it grow to 60+ people.",
  "Outside of work: running, playing football, video games (League of Legends and Geoguessr) and a lot of food.",
];

export const experience: Job[] = [
  {
    when: "Sep 2025 – now",
    where: "Artificial Labs",
    role: "Senior Haskell Engineer",
    blurb: ["Writing Haskell at a London insurtech."],
  },
  {
    when: "Jul 2018 – Aug 2025",
    where: "Unlikely AI",
    role: "Founding engineer → Senior Software Engineer",
    blurb: [
      "Employee #1 at a stealth deep-tech startup, joining straight out of my Masters. Helped it grow to 60+ people and raise $20M.",
      "Built core parts of its accurate, trustworthy and explainable neurosymbolic AI platform: the reasoning engine, natural-language translation services and the infrastructure underneath.",
      "Also built the solving engine and OCR scanning behind Crossword Genius, and shipped its Android app.",
    ],
  },
  {
    when: "2014 – 2018",
    where: "Imperial College London",
    role: "MEng Computing, First Class",
    blurb: [
      "Dean's List in 3rd year, for finishing in the top 10% of the year.",
      "Masters project: a cryptic crossword clue solver.",
    ],
  },
];

export const projects: Project[] = [
  {
    name: "musicleaguebot",
    url: "https://github.com/h22roscoe/musicleaguebot",
    desc: "Music League as a Slack app, in active use at work",
    lang: "Python",
    details: [
      "Runs Music League inside a Slack channel: anonymous submissions, round-based voting, reminders and leaderboards.",
      "In active use in the music channel at work. Bolt for Python, APScheduler and Postgres, deployed on Fly.",
    ],
  },
  {
    name: "glurve",
    url: "https://github.com/h22roscoe/glurve",
    desc: "Multiplayer Curve Fever in Gleam, playable in your browser",
    lang: "Gleam",
    details: [
      "A multiplayer take on Achtung, die Kurve! (Curve Fever). Make a room, send its name to friends and outlast everyone: you score a point each time someone else crashes, and the first to the target wins.",
      "The game runs on the server, in Gleam with Lustre server components. One process per round steps the simulation and sends every screen a small update each frame, so everyone sees the same board. Deployed on Fly.",
    ],
    play: "https://glurve-fever.fly.dev",
    image: {
      src: "/projects/glurve.png",
      alt: "Glurve Fever: steer your curve, leave a trail and outlast everyone. A multiplayer game in your browser, written in Gleam.",
      width: 1200,
      height: 630,
    },
    featured: true,
  },
  {
    name: "hurve",
    url: "https://github.com/h22roscoe/hurve",
    desc: "Multiplayer Curve Fever in Haskell, playable in your browser",
    lang: "Haskell",
    details: [
      "The same game again, written in Haskell. Make a room, share its link and outlast everyone: each crash scores a point for the players still going, and the first to the target, two clear, wins.",
      "The server runs every room at 60 ticks a second on Servant and WebSockets, sending each player only the trail painted since the last tick. The scoring rules are pure functions with tests. Deployed on Fly.",
    ],
    play: "https://hurve-fever.fly.dev",
    image: {
      src: "/projects/hurve.png",
      alt: "hurve: steer your curve, leave a trail and outlast everyone. A multiplayer game in your browser, written in Haskell.",
      width: 1200,
      height: 630,
    },
  },
  {
    name: "crossword-solver",
    url: "https://github.com/h22roscoe/crossword-solver",
    desc: "Cryptic crossword solver (Masters project)",
    lang: "Haskell",
    details: [
      "Solves cryptic crossword clues using NLP and parse-tree analysis.",
      "Later contributed to a published academic paper, and to Crossword Genius.",
    ],
  },
];

export const links = [
  { label: "github.com/h22roscoe", url: "https://github.com/h22roscoe" },
  { label: "linkedin.com/in/harryroscoe", url: "https://www.linkedin.com/in/harryroscoe/" },
  { label: "cv", url: "/cv" },
];
