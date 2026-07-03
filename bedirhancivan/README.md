# bedirhancivan.com

Personal website of Bedirhan Civan — a real full-stack app, not a landing page.

- **Backend:** Node.js + Express (the only dependency), JSON file storage
- **Frontend:** hand-written HTML/CSS/vanilla JS, zero frameworks, no build step
- **Projects built in:** Pathfinder (BFS / Dijkstra / Greedy / A*), Sort Lab, Conway's Game of Life
- **Live features:** guestbook wall, contact form, visit counter — all powered by the site's own API

## Run it

Requires Node 18+.

```bash
npm install
npm start
```

Then open **http://localhost:3000**.

## Project structure

```
├── server.js              # Express server + REST API
├── package.json
├── data/                  # created automatically — JSON storage
│   ├── guestbook.json     #   notes on the wall
│   ├── messages.json      #   contact form submissions land HERE
│   └── stats.json         #   visit counter
└── public/
    ├── index.html         # home (hero, featured projects, guestbook)
    ├── projects.html      # rendered live from GET /api/projects
    ├── about.html
    ├── contact.html
    ├── 404.html
    ├── css/style.css      # the whole design system
    ├── js/main.js         # shared frontend logic
    └── projects/
        ├── pathfinder.html
        ├── sortlab.html
        └── life.html
```

## API

| Method | Route            | What it does                              |
| ------ | ---------------- | ----------------------------------------- |
| GET    | `/api/projects`  | Project list (powers the projects page)   |
| GET    | `/api/guestbook` | Notes on the wall                          |
| POST   | `/api/guestbook` | Pin a note `{ name, message, color }`      |
| POST   | `/api/contact`   | Send a message `{ name, email, message }`  |
| GET    | `/api/stats`     | `{ visits }`                               |

Inputs are sanitized (tags stripped, lengths capped) and POSTs are rate-limited
to 6/minute per IP. Contact messages are saved to `data/messages.json` — check
that file to read them (or add email forwarding later).

## Make it yours (5 minutes)

1. **Links** — search the `public/` folder for `bedirhancivan` and replace the
   GitHub/LinkedIn URLs and `hello@bedirhancivan.com` with your real ones
   (they appear in every page's footer + the contact page).
2. **About copy** — `public/about.html`, tweak the story and quick facts.
3. **Projects** — the project list lives at the top of `server.js` in the
   `PROJECTS` array. Add new entries as you build things; the projects page
   updates automatically.

## Deploy

Any host that runs Node works. Easiest paths:

- **Render** (free tier): New → Web Service → connect your repo →
  build command `npm install`, start command `npm start`. Done.
- **Railway / Fly.io:** same idea — they detect Node automatically.

Then point your domain at it: in your registrar's DNS settings, add the
CNAME/A record your host gives you for `bedirhancivan.com` and `www`.

> Note: JSON file storage is perfect for a personal site, but on some free
> hosts the filesystem resets on redeploy. If you ever care about keeping
> every guestbook note forever, swap in SQLite or a hosted DB later — the
> storage layer is 10 lines in `server.js`.
