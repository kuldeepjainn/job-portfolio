document.getElementById("year").textContent = new Date().getFullYear();

const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Rotating role in the hero eyebrow: slide the old word up and the new one in */
document.querySelectorAll(".role-cycle").forEach((el) => {
  const words = el.dataset.words.split("|");
  let i = 0;
  el.setAttribute("aria-label", words.join(", "));
  if (reduceMotion) return;
  setInterval(() => {
    el.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % words.length;
      el.textContent = words[i];
      el.classList.remove("out");
      el.classList.add("in");
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("in")));
    }, 350);
  }, 3000);
});

/* ---------- Hero: split headline into words ---------- */
document.querySelectorAll(".split").forEach((h) => {
  let n = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement("span");
          w.className = "w";
          const inner = document.createElement("span");
          inner.textContent = part;
          inner.style.setProperty("--d", (0.15 + n++ * 0.055).toFixed(3) + "s");
          w.appendChild(inner);
          frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) walk(child);
    });
  };
  walk(h);
});
const heroDelays = { eyebrow: 0, lede: 0.75, "hero-actions": 0.9, location: 1.05, "hero-photo": 0.35 };
document.querySelectorAll(".hero-in").forEach((el) => {
  const key = Object.keys(heroDelays).find((k) => el.classList.contains(k));
  el.style.setProperty("--d", (heroDelays[key] ?? 0) + "s");
});
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("loaded")));
/* Once the words have risen in, stop clipping them */
setTimeout(() => document.querySelectorAll(".split").forEach((h) => h.classList.add("done")), 2600);

/* ---------- Count-up numbers ---------- */
function countUp(el) {
  const final = el.textContent;
  const values = (final.match(/\d+(\.\d+)?/g) || []).map(Number);
  // Only count up large figures; counting 0→2 or 0→5 looks odd
  if (reduceMotion || !values.length || Math.max(...values) < 10) return;
  const start = performance.now(), duration = 1400;
  const tick = (now) => {
    const p = Math.min(1, (now - start) / duration);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = final.replace(/\d+(\.\d+)?/g, (m) => {
      const v = parseFloat(m) * e;
      return m.includes(".") ? v.toFixed(1) : Math.round(v);
    });
    if (p < 1) requestAnimationFrame(tick); else el.textContent = final;
  };
  requestAnimationFrame(tick);
}

/* ---------- Scroll reveals with stagger ---------- */
document.querySelectorAll(".reveal").forEach((el) => {
  const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  const idx = siblings.indexOf(el);
  if (siblings.length > 1) el.style.setProperty("--d", ((idx % 6) * 0.08).toFixed(2) + "s");
});
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("visible");
      observer.unobserve(el);
      el.querySelectorAll(".num").forEach(countUp);
      if (el.classList.contains("reveal")) {
        const delay = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
        setTimeout(() => el.classList.add("settled"), (delay + 0.9) * 1000);
      }
    });
  },
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal, .section-title").forEach((el) => observer.observe(el));

/* ---------- Scroll progress + active nav link ---------- */
const bar = document.querySelector(".scroll-progress");
const navLinks = [...document.querySelectorAll('.nav nav a[href^="#"]')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const onScrollMotion = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (bar) bar.style.setProperty("--progress", max > 0 ? (scrollY / max).toFixed(4) : 0);
  let current = null;
  sections.forEach((sec) => { if (sec.getBoundingClientRect().top < innerHeight * 0.4) current = sec.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
};
window.addEventListener("scroll", onScrollMotion, { passive: true });
onScrollMotion();

/* ---------- Cursor spotlight on cards ---------- */
document.querySelectorAll(".stat, .skill-group, .creative").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
  });
});

/* ---------- Photo tilt ---------- */
const photo = document.querySelector(".hero-photo");
if (photo && !reduceMotion) {
  const frame = photo.querySelector(".frame");
  photo.addEventListener("pointermove", (e) => {
    const r = photo.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    frame.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
    frame.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
  });
  photo.addEventListener("pointerleave", () => { frame.style.setProperty("--rx", "0deg"); frame.style.setProperty("--ry", "0deg"); });
}

/* ---------- Marquee: duplicate tracks for a seamless loop ---------- */
document.querySelectorAll(".marquee-row").forEach((row) => {
  const track = row.querySelector(".marquee-track");
  row.appendChild(track.cloneNode(true));
});

const root = document.documentElement;
document.getElementById("theme-toggle").addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  if (!localStorage.getItem("theme")) root.setAttribute("data-theme", e.matches ? "dark" : "light");
});

document.querySelectorAll(".video-wrap").forEach((wrap) => {
  const video = wrap.querySelector("video");
  const cover = wrap.querySelector(".video-cover");
  const preview = wrap.classList.contains("preview"); // silent looping preview under the cover
  cover.addEventListener("click", () => {
    wrap.classList.add("playing");
    video.controls = true;
    if (preview) {
      video.loop = false;
      video.muted = false;
      video.currentTime = 0;
    }
    video.play();
  });
  video.addEventListener("ended", () => {
    wrap.classList.remove("playing");
    video.controls = false;
    video.currentTime = 0;
    if (preview) {
      video.muted = true;
      video.loop = true;
      video.play().catch(() => {});
    }
  });
});

/* ---------- Mobile menu (built from the nav links) ---------- */
(() => {
  const navEl = document.querySelector(".nav");
  const navBar = navEl && navEl.querySelector("nav");
  if (!navBar) return;
  const links = [...navBar.querySelectorAll("a")];
  const btn = document.createElement("button");
  btn.className = "menu-toggle";
  btn.type = "button";
  btn.setAttribute("aria-label", "Open menu");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "mobile-menu");
  btn.innerHTML = '<span class="bars"><span></span><span></span></span>';
  navBar.appendChild(btn);
  const panel = document.createElement("div");
  panel.className = "mobile-menu";
  panel.id = "mobile-menu";
  links.forEach((a) => {
    const copy = document.createElement("a");
    copy.href = a.getAttribute("href");
    copy.textContent = a.textContent;
    panel.appendChild(copy);
  });
  navEl.appendChild(panel);
  const setOpen = (open) => {
    navEl.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => setOpen(!navEl.classList.contains("menu-open")));
  panel.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  window.addEventListener("resize", () => { if (innerWidth > 560) setOpen(false); });
})();

/* ---------- Demo clips: play muted while on screen ---------- */
(() => {
  const vids = document.querySelectorAll("video[data-inview]");
  if (!vids.length || reduceMotion || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(
    (entries) => entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        // Only the silent preview resumes on its own, never a clip playing with sound
        if (v.dataset.userPaused || v.closest(".playing")) return;
        if (v.preload === "none") v.preload = "auto";
        v.play().catch(() => {});
      } else if (!v.paused) {
        v.dataset.auto = "1";
        v.pause();
      }
    }),
    { threshold: 0.5 }
  );
  vids.forEach((v) => {
    io.observe(v);
    // Respect a viewer who pauses a clip themselves
    v.addEventListener("pause", () => {
      if (v.dataset.auto) { delete v.dataset.auto; return; }
      if (!v.ended) v.dataset.userPaused = "1";
    });
    v.addEventListener("play", () => delete v.dataset.userPaused);
  });
})();

/* ---------- Shrink wide mock-ups (admin console frames) to fit small screens ---------- */
(() => {
  const frames = [...document.querySelectorAll(".browser")];
  if (!frames.length) return;
  const fit = () => {
    frames.forEach((b) => {
      b.style.zoom = 1;
      const box = b.closest(".screen-item") || b.parentElement;
      const avail = Math.min(box.parentElement.clientWidth, document.documentElement.clientWidth - 40);
      const natural = b.offsetWidth;
      const z = natural > avail ? avail / natural : 1;
      b.style.zoom = z.toFixed(3);
      const cap = box.querySelector("figcaption");
      if (cap) cap.style.maxWidth = Math.max(260, Math.round(natural * z)) + "px";
    });
  };
  fit();
  window.fitFrames = fit;
  let t;
  window.addEventListener("resize", () => { clearTimeout(t); t = setTimeout(fit, 150); });
})();

/* ---------- Screens pages: show one flow at a time ---------- */
(() => {
  const index = document.querySelector(".flow-index");
  const groups = [...document.querySelectorAll(".flow-group")];
  if (!index || groups.length < 2) return;
  document.body.classList.add("flows-tabbed");

  const links = [...index.querySelectorAll(".flow-nav a")];
  const appOf = new Map();
  index.querySelectorAll(".flow-nav-row").forEach((row) => {
    const app = row.querySelector(".flow-nav-app");
    row.querySelectorAll(".flow-nav a").forEach((a) => {
      const g = document.getElementById(a.hash.slice(1));
      if (g) appOf.set(g, app);
    });
  });
  const linkOf = (g) => links.find((a) => a.hash === "#" + g.id);
  const nameOf = (g) => {
    const a = linkOf(g);
    return a ? a.firstChild.textContent.trim() : g.querySelector("h2").textContent.trim();
  };
  const appName = (g) => (appOf.get(g)?.textContent || "").split("·")[0].trim();
  const countOf = (g) => g.querySelectorAll(".screen-item").length;

  // Sticky bar that follows the reader once the flow list scrolls away
  const bar = document.createElement("div");
  bar.className = "flow-bar";
  bar.innerHTML = '<div class="wrap"><div class="flow-bar-in">' +
    '<button type="button" class="flow-pg-btn" data-step="-1" aria-label="Previous flow">‹</button>' +
    '<span class="flow-bar-now" aria-live="polite"></span>' +
    '<button type="button" class="flow-pg-btn" data-step="1" aria-label="Next flow">›</button>' +
    '<button type="button" class="flow-bar-all">All flows ↑</button></div></div>';
  const hero = index.closest("section");
  hero.after(bar);

  // Previous / next at the end of the open flow
  const pager = document.createElement("div");
  pager.className = "flow-pager";

  let current = null;
  const show = (g, scroll) => {
    if (!g) return;
    current = g;
    const i = groups.indexOf(g);
    groups.forEach((x) => { x.hidden = x !== g; });
    links.forEach((a) => {
      const on = a.hash === "#" + g.id;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    index.querySelectorAll(".flow-nav-app").forEach((a) => a.classList.toggle("on", a === appOf.get(g)));
    const app = appName(g);
    bar.querySelector(".flow-bar-now").innerHTML =
      (app ? "<em>" + app + "</em> " : "") + "<strong>" + nameOf(g) + "</strong> <span>" + countOf(g) + " screens · " + (i + 1) + " of " + groups.length + "</span>";
    bar.querySelector('[data-step="-1"]').disabled = i === 0;
    bar.querySelector('[data-step="1"]').disabled = i === groups.length - 1;
    const prev = groups[i - 1], next = groups[i + 1];
    pager.innerHTML =
      (prev ? '<button type="button" data-step="-1"><small>Previous flow</small>← ' + nameOf(prev) + "</button>" : "<span></span>") +
      (next ? '<button type="button" data-step="1" class="next"><small>Next flow</small>' + nameOf(next) + " →</button>" : "<span></span>");
    (g.querySelector(".wrap") || g).appendChild(pager);
    if (history.replaceState) history.replaceState(null, "", "#" + g.id);
    if (window.fitFrames) window.fitFrames();
    if (scroll === "top") g.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (scroll && g.getBoundingClientRect().top > innerHeight * 0.75) g.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const step = (d) => show(groups[groups.indexOf(current) + d], "top");

  links.forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    show(document.getElementById(a.hash.slice(1)), true);
  }));
  index.querySelectorAll(".flow-nav-app").forEach((app) => app.addEventListener("click", (e) => {
    e.preventDefault();
    show(groups.find((g) => appOf.get(g) === app), true);
  }));
  const onStep = (e) => {
    const b = e.target.closest("[data-step]");
    if (b) step(+b.dataset.step);
  };
  bar.addEventListener("click", onStep);
  pager.addEventListener("click", onStep);
  bar.querySelector(".flow-bar-all").addEventListener("click", () => index.scrollIntoView({ behavior: "smooth", block: "center" }));

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => bar.classList.toggle("show", !en.isIntersecting && en.boundingClientRect.top < 0))
      .observe(index);
  }

  const fromHash = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    if (!el) return null;
    if (groups.includes(el)) return el;
    if (el.classList.contains("app-head")) {
      const app = index.querySelector('.flow-nav-app[href="#' + id + '"]');
      return groups.find((g) => appOf.get(g) === app);
    }
    return el.closest(".flow-group");
  };
  window.addEventListener("hashchange", () => { const g = fromHash(); if (g && g !== current) show(g, "top"); });
  const start = fromHash();
  show(start || groups[0]);
  if (start) setTimeout(() => start.scrollIntoView({ block: "start" }), 50);
})();

/* ---------- Floating call + WhatsApp buttons (every page) ---------- */
(() => {
  if (document.querySelector(".quick-contact")) return;
  const phone = "919461427980";
  const msg = "Hey Kuldeep, I saw your profile https://kuldeep-jain.netlify.app/ and I'd like to connect.";
  const box = document.createElement("div");
  box.className = "quick-contact";
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", "Contact Kuldeep");
  box.innerHTML =
    '<a class="qc-btn qc-wa" href="https://wa.me/' + phone + "?text=" + encodeURIComponent(msg) +
    '" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><span class="qc-tip">WhatsApp me</span>' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.25-.12-1.46-.72-1.7-.8-.22-.08-.4-.12-.56.12-.17.25-.64.8-.78.96-.14.17-.29.18-.54.06a6.7 6.7 0 0 1-3.3-2.9c-.25-.43.25-.4.72-1.33.08-.17.04-.3-.02-.42-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43h-.48c-.17 0-.43.06-.66.3-.22.25-.86.84-.86 2.05s.88 2.38 1 2.55c.12.17 1.73 2.64 4.2 3.7 1.55.67 2.15.73 2.93.62.48-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.15-1.18-.06-.1-.23-.17-.48-.3z"/></svg></a>' +
    '<a class="qc-btn qc-call" href="tel:+' + phone + '" aria-label="Call +91 94614 27980"><span class="qc-tip">Call +91 94614 27980</span>' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.55 3.5a1 1 0 0 1-.25 1z"/></svg></a>';
  document.body.appendChild(box);
})();
