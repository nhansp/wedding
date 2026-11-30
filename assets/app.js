const LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname) || location.hostname.endsWith(".local");
const MEDIA = LOCAL ? "/_r2/" : (window.MEDIA_BASE || "https://wedding-bucket.nhansp.id.vn/");
const DL = "https://nhansp.id.vn/wedding/dl/";
const HERO = window.HERO;
const BURST_GAP = 20000;
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;

const nf = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "muted") { el.muted = true; el.defaultMuted = true; el.setAttribute("muted", ""); }
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
};
const svg = (d) => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = d.startsWith("<") ? d : `<path d="${d}"/>`;
  return s;
};

// Material Icons (Apache 2.0), plus a drawn motion-photo mark.
const ICON = {
  play: "M8 5v14l11-7z",
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  close: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  info: "M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z",
  download: "M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z",
  prev: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
  next: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z",
  date: "M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z",
  camera: "M9.4 10.5l4.77-8.26C13.47 2.09 12.75 2 12 2c-2.4 0-4.6.85-6.32 2.25l3.66 6.35.06-.1zM21.54 9c-.92-2.92-3.15-5.26-6-6.34L11.88 9h9.66zm.26 1h-7.49l.29.5 4.76 8.25C21 16.97 22 14.61 22 12c0-.69-.07-1.35-.2-2zM8.54 12l-3.9-6.75C3.01 7.03 2 9.39 2 12c0 .69.07 1.35.2 2h7.49l-1.15-2zm-6.08 3c.92 2.92 3.15 5.26 6 6.34L12.12 15H2.46zm11.27 0l-3.9 6.76c.7.15 1.42.24 2.17.24 2.4 0 4.6-.85 6.32-2.25l-3.66-6.35-.93 1.6z",
  image: "M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-4.86 8.86-3 3.87L9 13.14 6 17h12l-3.86-5.14z",
  video: "M15 8v8H5V8h10m1-2H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4V7c0-.55-.45-1-1-1z",
  clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z",
  file: "M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zM6 20V4h7v5h5v11H6z",
  album: "M20 4v12H8V4h12m0-2H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8.5 9.67 1.69 2.26 2.48-3.1L19 15H9zM2 6v14c0 1.1.9 2 2 2h14v-2H4V6H2z",
  check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  motion: '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3.2 2.2"/><circle cx="12" cy="12" r="4.2" fill="currentColor"/>',
};

const WD = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const ymd = (iso) => iso.slice(0, 10).split("-").map(Number);
const time = (iso) => iso.slice(11, 16);
const fullTime = (iso) => iso.slice(11, 19);
const dayText = (iso) => { const [y, m, d] = ymd(iso); return `${d} tháng ${m}, ${y}`; };
const shortDay = (iso) => { const [y, m, d] = ymd(iso); return `${d} thg ${m}, ${y}`; };
const weekday = (iso) => { const [y, m, d] = ymd(iso); return WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]; };
const dur = (s) => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const durLong = (s) => { s = Math.round(s); const m = Math.floor(s / 60); return m ? `${m} phút ${s % 60} giây` : `${s} giây`; };
const bytes = (n) => n >= 1e9 ? `${nf.format(n / 1e9)} GB` : n >= 1e6 ? `${nf.format(n / 1e6)} MB` : `${nf.format(n / 1e3)} KB`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const base = new URL("./", location.href);
const asset = (name) => new URL(`m/${name}`, base).href;
const liveSrc = (it) => `${asset(it.live)}?v=2`;
const origUrl = (it) => it.orig.length === 1 ? it.orig[0] : `${DL}${it.orig[0].split("/").slice(-2, -1)[0]}/${it.file}`;

let flat = [];

async function main() {
  const man = await (await fetch(new URL("manifest.json", base))).json();
  document.title = man.title;
  renderHero(man);
  renderBar(man);
  renderChapters(man);
  setupReveal();
  setupPreviews();
  setupSpy();
  setupHeroScroll();
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

/* ---------- hero ---------- */

const seg = (t) => Intl.Segmenter ? Array.from(new Intl.Segmenter("vi", { granularity: "grapheme" }).segment(t.normalize("NFC")), (x) => x.segment) : Array.from(t.normalize("NFC"));
const letters = (t, from) => h("span", { class: "line", "aria-hidden": "true" },
  seg(t).map((c, i) => h("span", { class: "ch", style: `--i:${from + i}` }, c === " " ? " " : c)));

function renderHero(man) {
  const hero = $(".hero");
  const src = (k) => new URL(HERO[k], base).href;
  const vid = h("video", { class: "l-vid", src: src("video"), poster: src("poster"), muted: true, playsinline: true, preload: "auto", "aria-hidden": "true" });
  vid.muted = true;
  hero.append(
    h("div", { class: "hstage" },
      h("div", { class: "flood" }, h("div", { class: "fig r" }, h("img", { class: "cut", src: src("rightCut"), alt: "" }))),
      h("div", { class: "fig l" }, h("img", { class: "cut", src: src("left"), alt: "" }), vid),
      h("h1", { class: "names", "aria-label": `${man.groom} và ${man.bride}` }, letters(man.groom, 0), letters(man.bride, seg(man.groom).length)),
      h("div", { class: "fig m" }, h("img", { src: src("mid"), alt: `${man.groom} và ${man.bride}`, fetchpriority: "high" })),
      h("p", { class: "dates" }, h("span", {}, man.dateText), h("span", { class: "lunar" }, man.lunarText))),
  );
  let ripped = false;
  const rip = () => {
    if (ripped) return;
    ripped = true;
    // The white wave starts as the clip's own soft squircle and grows from it, uncovering the right photo as it passes.
    const hr = hero.getBoundingClientRect(), lr = $(".fig.l", hero).getBoundingClientRect();
    hero.style.setProperty("--fx", `${lr.left + lr.width / 2 - hr.left}px`);
    hero.style.setProperty("--fy", `${lr.top + lr.height / 2 - hr.top}px`);
    hero.style.setProperty("--fs0", `${lr.width}px`);
    hero.classList.add("rip");
    setTimeout(() => hero.classList.add("end"), 3600);
    setTimeout(unlock, 3300);
  };
  if (STILL) { hero.classList.add("go", "rip", "end"); return; }
  // Hold the page still while the opening plays, unless the visitor arrived on a chapter link.
  const html = document.documentElement;
  const stop = (e) => e.preventDefault();
  const unlock = () => { html.classList.remove("locked"); removeEventListener("touchmove", stop); removeEventListener("wheel", stop); };
  if (!location.hash) {
    scrollTo(0, 0);
    html.classList.add("locked");
    addEventListener("touchmove", stop, { passive: false });
    addEventListener("wheel", stop, { passive: false });
    setTimeout(unlock, 14000);
  }
  vid.addEventListener("ended", rip);
  const go = () => {
    hero.classList.add("go");
    vid.play().catch(() => setTimeout(rip, 1200));
    setTimeout(rip, 7000);
  };
  const ready = Promise.all([...hero.querySelectorAll("img")].map((i) => i.decode().catch(() => {})));
  const canplay = new Promise((r) => { if (vid.readyState >= 3) r(); else vid.addEventListener("canplaythrough", r, { once: true }); setTimeout(r, 2500); });
  Promise.all([ready, canplay]).then(() => requestAnimationFrame(go));
}

function renderBar(man) {
  const ul = $(".chapters");
  for (const s of man.sections) ul.append(h("li", {}, h("a", { href: `#${s.id}` }, s.title)));
  $(".bar-title").textContent = man.title;
}

/* ---------- timeline ---------- */

function groups(items) {
  const out = [];
  for (const it of items) {
    const last = out.at(-1);
    const prev = last?.items.at(-1);
    if (it.type === "photo" && last?.kind === "photos" && Date.parse(it.time) - Date.parse(prev.time) <= BURST_GAP) last.items.push(it);
    else out.push({ kind: it.type === "photo" ? "photos" : "video", items: [it] });
  }
  return out;
}

const selMark = () => h("span", { class: "sel", "aria-hidden": "true" }, svg(ICON.check));

function photoHit(it) {
  const ar = `${it.w} / ${it.h}`;
  return h("button", { class: "hit", type: "button", "data-i": it._i, style: `aspect-ratio:${ar};--ar:${ar}`, "aria-label": `Xem ảnh lúc ${fullTime(it.time)}` },
    h("img", { src: asset(it.thumb), alt: "", loading: "lazy", decoding: "async", width: it.w, height: it.h, draggable: "false" }),
    it.live ? h("video", { class: "lv", muted: true, playsinline: true, preload: "none", "data-src": liveSrc(it), "aria-hidden": "true" }) : null,
    it.live ? h("span", { class: "live-ic", title: "Ảnh động" }, svg(ICON.motion)) : null,
    selMark());
}

function renderChapters(man) {
  const main = $("main");
  for (const s of man.sections) {
    s.items.forEach((it) => { it._i = flat.length; it._section = s; flat.push(it); });
    const first = s.items[0]?.time;
    const sec = h("section", { class: "chapter", id: s.id, "aria-labelledby": `${s.id}-h` },
      h("header", { class: "chapter-head" },
        first ? h("div", { class: "chapter-time" }, time(first), h("small", {}, dayText(first))) : null,
        h("h2", { id: `${s.id}-h` }, s.title)));
    for (const g of groups(s.items)) sec.append(renderGroup(g));
    main.append(sec);
  }
}

function renderGroup(g) {
  const it = g.items[0];
  if (g.kind === "video") {
    const star = it.star || 0;
    return h("div", { class: `row vid s${star}${star ? " star" : ""}` },
      h("div", { class: "when" }, time(it.time)),
      h("figure", { class: "media" },
        h("button", { class: "hit reveal", type: "button", "data-i": it._i, "aria-label": `Xem video lúc ${time(it.time)}, dài ${dur(it.duration)}` },
          h("video", { class: "pv", muted: true, loop: true, playsinline: true, preload: "none", poster: asset(it.poster), "data-src": asset(it.preview), "aria-hidden": "true" }),
          h("span", { class: "play" }, svg(ICON.play), dur(it.duration)),
          selMark())));
  }
  if (g.items.length === 1) {
    return h("div", { class: `row single${it.h > it.w ? " tall" : ""}` },
      h("div", { class: "when" }, time(it.time)),
      h("figure", { class: "media reveal" }, photoHit(it)));
  }
  return h("div", { class: "row burst" },
    h("div", { class: "when" }, time(it.time)),
    h("div", { class: "media reveal" },
      h("div", { class: "strip", role: "group", "aria-label": `${g.items.length} ảnh chụp liền nhau lúc ${time(it.time)}` }, g.items.map(photoHit))));
}

function setupReveal() {
  const els = document.querySelectorAll(".reveal");
  if (STILL || !("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("in", "done"));
    return;
  }
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      e.target.classList.add("in");
      setTimeout(() => e.target.classList.add("done"), 1500);
      io.unobserve(e.target);
    }
  }, { rootMargin: "0px 0px -12% 0px" });
  els.forEach((e) => io.observe(e));
}

function setupPreviews() {
  if (STILL) return;
  const play = (v) => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
  const pv = new IntersectionObserver((es) => {
    for (const e of es) e.isIntersecting ? play(e.target) : e.target.pause();
  }, { threshold: .6 });
  document.querySelectorAll("video.pv").forEach((v) => pv.observe(v));

  // Each motion photo plays once, the first time it reaches the middle of the screen.
  const lv = new IntersectionObserver((es) => {
    for (const e of es) {
      const v = e.target, hit = v.closest(".hit");
      if (e.isIntersecting) {
        v.currentTime = 0;
        play(v);
        v.addEventListener("playing", () => hit.classList.add("lv-on"), { once: true });
      } else {
        v.pause();
        hit.classList.remove("lv-on");
      }
    }
  }, { rootMargin: "-38% 0px -38% 0px" });
  document.querySelectorAll("video.lv").forEach((v) => v.addEventListener("ended", () => {
    v.closest(".hit").classList.remove("lv-on");
    lv.unobserve(v);
  }, { once: true }));
  document.querySelectorAll("video.lv").forEach((v) => lv.observe(v));
}

function setupSpy() {
  const links = new Map([...document.querySelectorAll(".chapters a")].map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      links.forEach((a) => a.removeAttribute("aria-current"));
      const a = links.get(e.target.id);
      a.setAttribute("aria-current", "true");
      const ul = a.closest("ul");
      ul.scrollTo({ left: a.offsetLeft - (ul.clientWidth - a.offsetWidth) / 2, behavior: "smooth" });
    }
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll(".chapter").forEach((s) => io.observe(s));
}

function setupHeroScroll() {
  const hero = $(".hero"), bar = $(".bar");
  let raf = 0;
  const upd = () => {
    raf = 0;
    const p = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    if (!STILL) hero.style.setProperty("--p", p.toFixed(3));
    bar.classList.toggle("on", scrollY > hero.offsetHeight * .55);
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
}

/* ---------- selection ---------- */

const sel = new Set();
const selbar = h("div", { class: "selbar", role: "toolbar", "aria-label": "Đã chọn" },
  h("button", { class: "icon-btn", type: "button", "aria-label": "Bỏ chọn", onclick: () => clearSel() }, svg(ICON.close)),
  h("span", { class: "sel-count", "aria-live": "polite" }),
  h("button", { class: "sel-dl", type: "button", onclick: () => downloadSel() }, svg(ICON.download), h("span", { class: "sel-dl-t" })));
document.body.append(selbar);

function toggleSel(b) {
  const i = +b.dataset.i;
  sel.has(i) ? sel.delete(i) : sel.add(i);
  b.classList.toggle("on", sel.has(i));
  b.setAttribute("aria-pressed", sel.has(i));
  updSel();
}

function clearSel() {
  sel.clear();
  document.querySelectorAll(".hit.on").forEach((b) => { b.classList.remove("on"); b.removeAttribute("aria-pressed"); });
  updSel();
}

function updSel() {
  const n = sel.size;
  document.body.classList.toggle("selecting", n > 0);
  $(".sel-count", selbar).textContent = `Đã chọn ${n}`;
  const total = [...sel].reduce((s, i) => s + flat[i].size, 0);
  $(".sel-dl-t", selbar).textContent = `Tải bản gốc (${bytes(total)})`;
}

async function downloadSel() {
  const items = [...sel].sort((a, b) => a - b).map((i) => flat[i]);
  clearSel();
  for (const it of items) {
    const f = h("iframe", { src: origUrl(it), hidden: true, title: it.file });
    document.body.append(f);
    setTimeout(() => f.remove(), 120000);
    await wait(700);
  }
}

let press = null, swallow = false;
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".hit");
  if (!b || e.button > 0) return;
  const x = e.clientX, y = e.clientY;
  press = { b, x, y, t: setTimeout(() => { swallow = true; press = null; toggleSel(b); navigator.vibrate?.(12); }, 450) };
});
const cancelPress = (e) => {
  if (!press) return;
  if (e.type === "pointermove" && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 10) return;
  clearTimeout(press.t);
  press = null;
};
document.addEventListener("pointermove", cancelPress, { passive: true });
document.addEventListener("pointerup", cancelPress);
document.addEventListener("pointercancel", cancelPress);
document.addEventListener("contextmenu", (e) => { if (e.target.closest(".hit")) e.preventDefault(); });

document.addEventListener("click", (e) => {
  const b = e.target.closest(".hit");
  if (swallow) { swallow = false; if (b) { e.preventDefault(); return; } }
  if (!b) return;
  if (sel.size || e.target.closest(".sel")) { toggleSel(b); return; }
  open(+b.dataset.i);
});

document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sel.size && !lb.open) clearSel(); });

/* ---------- viewer ---------- */

const lb = $(".lb");
let cur = -1;
const wide = () => matchMedia("(min-width: 901px)").matches;
let infoOpen = (() => { try { const v = localStorage.getItem("wed-info"); return v == null ? wide() : v === "1"; } catch { return wide(); } })();

function setInfo(v) {
  infoOpen = v;
  lb.classList.toggle("info", v);
  try { localStorage.setItem("wed-info", v ? "1" : "0"); } catch {}
}

function open(i) {
  if (!lb.open) {
    lb.showModal();
    lb.classList.toggle("info", infoOpen);
    document.documentElement.style.overflow = "hidden";
  }
  show(i);
}

lb.addEventListener("close", () => {
  $(".stage", lb).replaceChildren();
  document.documentElement.style.overflow = "";
  const b = document.querySelector(`.hit[data-i="${cur}"]`);
  b?.focus({ preventScroll: true });
});

lb.addEventListener("keydown", (e) => {
  if (e.target.closest("video")) return;
  if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  if (e.key === "i") setInfo(!lb.classList.contains("info"));
});

function step(d) {
  const n = cur + d;
  if (n >= 0 && n < flat.length) show(n);
}

let tx = null;
lb.addEventListener("touchstart", (e) => { if (e.target.closest(".stage") && !e.target.closest("video[controls]")) tx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (!tx) return;
  const dx = e.changedTouches[0].clientX - tx[0];
  const dy = e.changedTouches[0].clientY - tx[1];
  tx = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) lb.close();
});

const iconBtn = (icon, label, onclick, extra = {}) =>
  h("button", { class: "icon-btn", type: "button", "aria-label": label, title: label, onclick, ...extra }, svg(icon));

function show(i) {
  cur = i;
  const it = flat[i];
  const stage = $(".stage", lb);
  const frame = h("div", { class: "frame", style: `--ar:${it.w} / ${it.h};--arn:${it.w / it.h}` });
  let clip = null;

  if (it.type === "photo") {
    const img = h("img", { class: "full loading", src: asset(it.thumb), alt: `Ảnh lúc ${fullTime(it.time)}` });
    const hi = new Image();
    hi.onload = () => { if (cur === i) { img.src = hi.src; img.classList.remove("loading"); } };
    hi.src = asset(it.full);
    frame.append(img);
    if (it.live) {
      clip = h("video", { class: "clip", muted: true, playsinline: true, preload: "auto", src: liveSrc(it), "aria-hidden": "true" });
      clip.muted = true;
      clip.addEventListener("playing", () => frame.classList.add("moving"));
      clip.addEventListener("ended", () => frame.classList.remove("moving"));
      frame.append(clip);
      if (!STILL) clip.play().catch(() => {});
    }
  } else {
    frame.append(h("video", { controls: true, playsinline: true, preload: "metadata", poster: asset(it.poster), autoplay: true },
      h("source", { src: MEDIA + it.av1, type: 'video/mp4; codecs="av01.0.09M.08, mp4a.40.2"' }),
      h("source", { src: MEDIA + it.h264, type: 'video/mp4; codecs="avc1.640028, mp4a.40.2"' })));
  }

  const top = h("div", { class: "top" },
    iconBtn(ICON.back, "Quay lại", () => lb.close(), { class: "icon-btn lb-close" }),
    h("div", { class: "top-r" },
      clip ? iconBtn(ICON.motion, "Phát ảnh động", () => { clip.currentTime = 0; clip.play(); }) : null,
      h("a", { class: "icon-btn", href: origUrl(it), download: it.file, "aria-label": "Tải bản gốc", title: "Tải bản gốc" }, svg(ICON.download)),
      iconBtn(ICON.info, "Thông tin", () => setInfo(!lb.classList.contains("info")))));
  const nav = [
    i > 0 ? iconBtn(ICON.prev, "Trước", () => step(-1), { class: "icon-btn lb-prev" }) : null,
    i < flat.length - 1 ? iconBtn(ICON.next, "Sau", () => step(1), { class: "icon-btn lb-next" }) : null,
  ];
  stage.replaceChildren(frame, top, ...nav.filter(Boolean));
  renderSide(it);
  $(".lb-close", lb).focus({ preventScroll: true });
  for (const n of [flat[i + 1], flat[i - 1]]) if (n?.type === "photo") new Image().src = asset(n.full);
}

const row = (icon, main, ...sub) => h("div", { class: "ir" }, svg(icon),
  h("div", {}, h("p", { class: "ir-main" }, main), ...sub.filter(Boolean).map((s) => h("p", { class: "ir-sub" }, s))));
const join = (...xs) => xs.filter(Boolean).join("   ");

function renderSide(it) {
  const side = $(".side", lb);
  const e = it.exif || {};
  const cam = [e.make, e.model].filter(Boolean).join(" ");
  const rows = [row(ICON.date, shortDay(it.time), `${weekday(it.time)}, ${fullTime(it.time)}  GMT+07:00`)];
  if (it.type === "photo") {
    rows.push(row(ICON.camera, cam || "Không rõ máy ảnh",
      join(e.aperture, e.shutter, e.focal, e.iso && `ISO ${e.iso}`),
      e.lens && (e.focal35 ? `${e.lens}, tương đương ${e.focal35}` : e.lens)));
    const mode = it.kind === "portrait" ? "Chân dung" : it.kind === "night" ? "Chụp đêm" : it.live ? "Ảnh động" : null;
    rows.push(row(ICON.image, it.file, join(`${nf.format(it.w * it.h / 1e6)} MP`, `${it.w} × ${it.h}`, bytes(it.size)), mode));
  } else {
    rows.push(row(ICON.video, cam || "Không rõ máy quay", join(`${it.w} × ${it.h}`, `${e.fps} khung/giây`), join(e.codec, e.bitrate && `${nf.format(e.bitrate / 1e6)} Mb/s`)));
    rows.push(row(ICON.clock, durLong(it.duration)));
    rows.push(row(ICON.file, it.file, bytes(it.size)));
  }
  rows.push(row(ICON.album, it._section.title));

  const dls = [h("a", { class: "dl-btn primary", href: origUrl(it), download: it.file }, svg(ICON.download), h("span", {}, "Tải bản gốc"), h("small", {}, bytes(it.size)))];
  if (it.type === "video") dls.push(h("a", { class: "dl-btn", href: MEDIA + it.av1, download: `${it.id}-1080p.mp4` }, svg(ICON.download), h("span", {}, "Tải bản 1080p"), h("small", {}, bytes(it.streamSize))));

  side.replaceChildren(
    h("div", { class: "side-head" }, iconBtn(ICON.close, "Đóng thông tin", () => setInfo(false)), h("h3", {}, "Thông tin")),
    h("p", { class: "side-label" }, "Chi tiết"),
    ...rows,
    h("p", { class: "side-label" }, "Tải xuống"),
    h("div", { class: "dl" }, dls));
}

main();
