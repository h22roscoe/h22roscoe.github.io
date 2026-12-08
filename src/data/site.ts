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
    desc: "Music League in Slack",
    lang: "Python",
    details: [
      "A Slack bot that runs Music League. Everyone submits a song each round, votes anonymously, and the bot keeps the leaderboard.",
      "We use it in the music channel at work. Python, Postgres, hosted on Fly.",
    ],
  },
  {
    name: "glurve",
    url: "https://github.com/h22roscoe/glurve",
    desc: "Curve Fever in Gleam",
    lang: "Gleam",
    details: [
      "Achtung, die Kurve! (aka Curve Fever) for up to eight players. You get a point every time someone else crashes.",
      "The whole game runs on the server using Lustre server components, which send each player a small diff every frame.",
    ],
    play: "https://glurve-fever.fly.dev",
    image: {
      src: "/projects/glurve.png",
      alt: "The Glurve Fever banner: coloured curves on a dark board",
      width: 1200,
      height: 630,
    },
    featured: true,
  },
  {
    name: "hurve",
    url: "https://github.com/h22roscoe/hurve",
    desc: "Curve Fever in Haskell",
    lang: "Haskell",
    details: [
      "The same game again, this time in Haskell.",
      "Servant for the lobby, WebSockets for the game. Each room ticks 60 times a second and only sends the trail that changed.",
    ],
    play: "https://hurve-fever.fly.dev",
    image: {
      src: "/projects/hurve.png",
      alt: "The hurve banner: coloured curves on a dark board",
      width: 1200,
      height: 630,
    },
  },
  {
    name: "crossword-solver",
    url: "https://github.com/h22roscoe/crossword-solver",
    desc: "Cryptic crossword solver",
    lang: "Haskell",
    details: [
      "My Masters project. It parses cryptic clues and tries to solve them.",
      "The work went on to a published paper and to Crossword Genius.",
    ],
  },
];

export const links = [
  { label: "github.com/h22roscoe", url: "https://github.com/h22roscoe" },
  { label: "linkedin.com/in/harryroscoe", url: "https://www.linkedin.com/in/harryroscoe/" },
  { label: "cv", url: "/cv" },
];
