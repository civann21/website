"use strict";
/* bedirhancivan.com — shared frontend logic (vanilla JS, no libraries) */

/* ---------- active nav link ---------- */
(function () {
  const path = location.pathname.replace(/\/$/, "") || "/";
  document.querySelectorAll(".site-nav a").forEach((a) => {
    const href = a.getAttribute("href").replace(/\/$/, "") || "/";
    const isActive =
      href === path || (href !== "/" && path.startsWith(href));
    if (isActive) a.classList.add("active");
  });
})();

/* ---------- reveal on scroll ---------- */
(function () {
  const els = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
})();

/* ---------- draggable hero stickers ---------- */
(function () {
  document.querySelectorAll("[data-drag]").forEach((el) => {
    let dragging = false,
      sx = 0,
      sy = 0,
      ox = 0,
      oy = 0;
    el.addEventListener("pointerdown", (e) => {
      // only drag when stickers are absolutely positioned (desktop layout)
      if (getComputedStyle(el).position !== "absolute") return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
      sx = e.clientX;
      sy = e.clientY;
      const r = el.getBoundingClientRect();
      const pr = el.offsetParent.getBoundingClientRect();
      ox = r.left - pr.left;
      oy = r.top - pr.top;
      el.classList.add("dragging");
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      el.style.left = ox + e.clientX - sx + "px";
      el.style.top = oy + e.clientY - sy + "px";
      el.style.right = "auto";
      el.style.bottom = "auto";
    });
    const stop = () => {
      dragging = false;
      el.classList.remove("dragging");
    };
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
  });
})();

/* ---------- guestbook ---------- */
(function () {
  const wall = document.getElementById("gb-wall");
  if (!wall) return;
  const form = document.getElementById("gb-form");
  const status = document.getElementById("gb-status");

  function render(n, i) {
    const el = document.createElement("div");
    el.className = "note note--" + (n.color || "sun");
    el.style.transform = "rotate(" + (((n.id || i) % 7) - 3) + "deg)";
    const msg = document.createElement("p");
    msg.className = "n-msg";
    msg.textContent = n.message;
    const meta = document.createElement("div");
    meta.className = "n-meta";
    const who = document.createElement("span");
    who.textContent = "— " + n.name;
    const when = document.createElement("span");
    when.textContent = new Date(n.ts).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });
    meta.append(who, when);
    el.append(msg, meta);
    return el;
  }

  fetch("/api/guestbook")
    .then((r) => r.json())
    .then((list) => {
      wall.innerHTML = "";
      list.forEach((n, i) => wall.appendChild(render(n, i)));
    })
    .catch(() => {
      wall.innerHTML =
        '<p class="wall-offline">The wall lives on the backend — run <code>npm start</code> and it lights up with real, saved notes.</p>';
    });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button");
    const fd = new FormData(form);
    btn.disabled = true;
    status.textContent = "";
    try {
      const r = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          message: fd.get("message"),
          color: fd.get("color"),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Something went wrong.");
      const el = render(d, 0);
      el.classList.add("pop");
      wall.prepend(el);
      form.reset();
    } catch (err) {
      status.textContent = err.message || "Couldn't reach the server.";
    } finally {
      btn.disabled = false;
    }
  });
})();

/* ---------- contact form ---------- */
(function () {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button");
    const fd = new FormData(form);
    btn.disabled = true;
    status.className = "form-status";
    status.textContent = "Sending…";
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          email: fd.get("email"),
          message: fd.get("message"),
        }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Something went wrong.");
      status.className = "form-status ok";
      status.textContent = "Sent ✓ — it's in my inbox. Talk soon.";
      form.reset();
    } catch (err) {
      status.className = "form-status err";
      status.textContent = err.message || "Couldn't reach the server.";
    } finally {
      btn.disabled = false;
    }
  });
})();

/* ---------- live visit counter (footer) ---------- */
(function () {
  const el = document.getElementById("visits");
  if (!el) return;
  fetch("/api/stats")
    .then((r) => r.json())
    .then((d) => {
      el.textContent = d.visits.toLocaleString("en") + " visits";
    })
    .catch(() => {
      el.textContent = "";
    });
})();
