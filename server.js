"use strict";
/* ============================================================
   bedirhancivan.com — backend
   Express + JSON file storage. No database server needed.
   API:
     GET  /api/projects   → project list (powers /projects)
     GET  /api/guestbook  → notes on the wall
     POST /api/guestbook  → pin a note   { name, message, color }
     POST /api/contact    → send message { name, email, message }
     GET  /api/stats      → { visits }
   ============================================================ */

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function load(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8"));
  } catch {
    return fallback;
  }
}
function save(file, data) {
  fs.writeFileSync(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

/* ---------- state ---------- */
let guestbook = load("guestbook.json", null);
if (!guestbook) {
  guestbook = [
    {
      id: 1,
      name: "Bedirhan",
      message: "First note on my own wall. The backend works 🎉",
      color: "sun",
      ts: Date.now(),
    },
  ];
  save("guestbook.json", guestbook);
}
let messages = load("messages.json", []);
let stats = load("stats.json", { visits: 0 });

/* ---------- project data (edit freely) ---------- */
const PROJECTS = [
  {
    slug: "pathfinder",
    title: "Pathfinder",
    blurb:
      "Draw a maze, then watch BFS, Dijkstra, Greedy and A* race through it. Includes a one-click maze generator and live stats.",
    tags: ["Algorithms", "Data structures", "Vanilla JS"],
    url: "/projects/pathfinder",
    accent: "coral",
    status: "live",
  },
  {
    slug: "sortlab",
    title: "Sort Lab",
    blurb:
      "Five sorting algorithms visualized bar by bar, with live comparison and write counters. Quick sort wins. Usually.",
    tags: ["Algorithms", "Async JS", "Visualization"],
    url: "/projects/sortlab",
    accent: "cobalt",
    status: "live",
  },
  {
    slug: "life",
    title: "Game of Life",
    blurb:
      "Conway's cellular automaton on a canvas. Paint cells, drop in a glider gun, and watch order emerge from chaos.",
    tags: ["Canvas", "Simulation", "Math"],
    url: "/projects/life",
    accent: "mint",
    status: "live",
  },
  {
    slug: "site",
    title: "This website",
    blurb:
      "Express backend, REST API, JSON storage, a living guestbook — and not a single framework. The site you're on is itself project #4.",
    tags: ["Node.js", "Express", "REST API"],
    url: "/about",
    accent: "lilac",
    status: "live",
  },
];

/* ---------- middleware ---------- */
app.use(express.json({ limit: "16kb" }));

// count page visits (html pages only, not API/assets)
app.use((req, res, next) => {
  if (
    req.method === "GET" &&
    !req.path.startsWith("/api") &&
    !path.extname(req.path)
  ) {
    stats.visits += 1;
    save("stats.json", stats);
  }
  next();
});

// tiny in-memory rate limiter for POSTs (6 per minute per IP)
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
}

// strip tags / angle brackets, collapse whitespace, cap length
const clean = (s, max) =>
  String(s || "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

/* ---------- API ---------- */
app.get("/api/projects", (req, res) => res.json(PROJECTS));

app.get("/api/guestbook", (req, res) => {
  res.json([...guestbook].sort((a, b) => b.ts - a.ts).slice(0, 120));
});

app.post("/api/guestbook", (req, res) => {
  if (limited(req.ip))
    return res.status(429).json({ error: "Easy there — try again in a minute." });
  const name = clean(req.body.name, 32) || "Anonymous";
  const message = clean(req.body.message, 140);
  const colors = ["sun", "coral", "mint", "lilac", "sky"];
  const color = colors.includes(req.body.color)
    ? req.body.color
    : colors[Math.floor(Math.random() * colors.length)];
  if (!message)
    return res.status(400).json({ error: "Write something first :)" });
  const note = { id: Date.now(), name, message, color, ts: Date.now() };
  guestbook.push(note);
  if (guestbook.length > 300) guestbook = guestbook.slice(-300);
  save("guestbook.json", guestbook);
  res.status(201).json(note);
});

app.post("/api/contact", (req, res) => {
  if (limited(req.ip))
    return res.status(429).json({ error: "Too many messages — give it a minute." });
  const name = clean(req.body.name, 60);
  const email = clean(req.body.email, 80);
  const message = clean(req.body.message, 2000);
  if (!name || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return res
      .status(400)
      .json({ error: "Please fill in a name, a valid email and a message." });
  }
  messages.push({ name, email, message, ts: Date.now() });
  save("messages.json", messages);
  res.status(201).json({ ok: true });
});

app.get("/api/stats", (req, res) => res.json({ visits: stats.visits }));

/* ---------- static site ---------- */
// /projects is a page, but public/projects/ is also the demos folder —
// serve the page explicitly so the folder doesn't shadow it
app.get(["/projects", "/projects/"], (req, res) =>
  res.sendFile(path.join(__dirname, "public", "projects.html"))
);

app.use(
  express.static(path.join(__dirname, "public"), { extensions: ["html"] })
);

// 404
app.use((req, res) =>
  res.status(404).sendFile(path.join(__dirname, "public", "404.html"))
);

// JSON error handler (e.g. malformed request bodies)
app.use((err, req, res, next) => {
  res.status(400).json({ error: "Bad request." });
});

app.listen(PORT, () =>
  console.log(`bedirhancivan.com running → http://localhost:${PORT}`)
);
