const LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname) || location.hostname.endsWith(".local");
const MEDIA = LOCAL ? "/_r2/" : (window.MEDIA_BASE || "https://media.nhansp.id.vn/");
const HERO = window.HERO_ID;
const BURST_GAP = 20000;

const nf = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const $ = (s, el = document) => el.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
};
const svg = (d) => {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("aria-hidden", "true");
  s.innerHTML = d;
  return s;
};
const ICON = {
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  prev: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  next: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
};

const time = (iso) => iso.slice(11, 16);
const fullTime = (iso) => iso.slice(11, 19);
const dayText = (iso) => {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${+d} tháng ${+m}, ${y}`;
};
const dur = (s) => {
  s = Math.round(s);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
};
const bytes = (n) => n >= 1e9 ? `${nf.format(n / 1e9)} GB` : n >= 1e6 ? `${nf.format(n / 1e6)} MB` : `${nf.format(n / 1e3)} KB`;
const durLong = (s) => {
  s = Math.round(s);
  const m = Math.floor(s / 60);
  return m ? `${m} phút ${s % 60} giây` : `${s} giây`;
};

const base = new URL("./", location.href);
const asset = (name) => new URL(`m/${name}`, base).href;

let flat = [];

async function main() {
  const man = await (await fetch(new URL("manifest.json", base))).json();
  document.title = man.title;
  renderHero(man);
  renderBar(man);
  renderChapters(man);
  renderFoot(man);
  setupReveal();
  setupPreviews();
  setupSpy();
  setupHeroScroll();
}

function heroItem(man) {
  for (const s of man.sections) for (const it of s.items) if (it.id === HERO) return it;
  return man.sections.flatMap((s) => s.items).find((i) => i.type === "photo");
}

function renderHero(man) {
  const it = heroItem(man);
  const hero = $(".hero");
  hero.append(
    h("div", { class: "hero-text" },
      h("h1", { class: "names" }, h("span", {}, man.groom), h("i", { class: "and", "aria-label": "và" }), h("span", {}, man.bride)),
      h("p", { class: "dates" }, h("span", {}, man.dateText), h("span", { class: "lunar" }, man.lunarText))),
    h("picture", {},
      h("source", { srcset: asset(it.full), type: "image/avif" }),
      h("img", { src: asset(it.thumb), alt: `${man.groom} và ${man.bride} trên xe hoa`, fetchpriority: "high" })),
  );
}

function renderBar(man) {
  const ul = $(".chapters");
  for (const s of man.sections) ul.append(h("li", {}, h("a", { href: `#${s.id}` }, s.title)));
  $(".bar-title").textContent = man.title;
}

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

function photoHit(it, extra = {}) {
  const ar = `${it.w} / ${it.h}`;
  return h("button", { class: "hit", type: "button", "data-i": it._i, style: `aspect-ratio:${ar};--ar:${ar}`, "aria-label": `Xem ảnh lúc ${fullTime(it.time)}`, ...extra },
    h("img", { src: asset(it.thumb), alt: "", loading: "lazy", decoding: "async", width: it.w, height: it.h }),
    it.live ? h("span", { class: "live-dot" }, "Ảnh động") : null);
}

function renderChapters(man) {
  const main = $("main");
  for (const s of man.sections) {
    s.items.forEach((it) => { it._i = flat.length; it._section = s; flat.push(it); });
    const photos = s.items.filter((i) => i.type === "photo").length;
    const videos = s.items.length - photos;
    const first = s.items[0]?.time;
    const sec = h("section", { class: "chapter", id: s.id, "aria-labelledby": `${s.id}-h` },
      h("header", { class: "chapter-head" },
        first ? h("div", { class: "chapter-time" }, time(first), h("small", {}, dayText(first))) : null,
        h("h2", { id: `${s.id}-h` }, s.title),
        h("p", { class: "lede" }, s.lede),
        h("p", { class: "count" }, [photos && `${photos} ảnh`, videos && `${videos} video`].filter(Boolean).join(", "))));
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
        h("button", { class: "hit reveal", type: "button", "data-i": it._i, "aria-label": `Xem video ${dur(it.duration)}: ${it.caption}` },
          h("video", { class: "pv", muted: true, loop: true, playsinline: true, preload: "none", poster: asset(it.poster), "data-src": asset(it.preview), "aria-hidden": "true" }),
          h("span", { class: "play" }, svg(ICON.play), dur(it.duration))),
        h("figcaption", {}, star ? h("span", { class: "flag" }, star === 3 ? "Không thể bỏ lỡ" : "Nên xem") : null, it.caption)));
  }
  if (g.items.length === 1) {
    return h("div", { class: `row single${it.h > it.w ? " tall" : ""}` },
      h("div", { class: "when" }, time(it.time)),
      h("figure", { class: "media reveal" }, photoHit(it)));
  }
  return h("div", { class: "row burst" },
    h("div", { class: "when" }, time(it.time)),
    h("div", { class: "media reveal" },
      h("div", { class: "strip", role: "group", "aria-label": `${g.items.length} ảnh chụp liền nhau lúc ${time(it.time)}` }, g.items.map((x) => photoHit(x))),
      h("p", { class: "strip-note" }, `${g.items.length} ảnh, vuốt ngang để xem`)));
}

function renderFoot(man) {
  $(".foot").append(
    h("p", {}, `${man.groom} và ${man.bride}, ${man.dateText.toLowerCase()}.`),
    h("p", {}, "Bấm vào ảnh hoặc video để xem lớn và tải bản gốc."));
}

function setupReveal() {
  const els = document.querySelectorAll(".reveal");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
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
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const io = new IntersectionObserver((es) => {
    for (const e of es) {
      const v = e.target;
      if (e.isIntersecting && !still) {
        if (!v.src) v.src = v.dataset.src;
        v.play().catch(() => {});
      } else v.pause();
    }
  }, { threshold: .6 });
  document.querySelectorAll("video.pv").forEach((v) => io.observe(v));
}

function setupSpy() {
  const links = new Map([...document.querySelectorAll(".chapters a")].map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      links.forEach((a) => a.removeAttribute("aria-current"));
      const a = links.get(e.target.id);
      a.setAttribute("aria-current", "true");
      a.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll(".chapter").forEach((s) => io.observe(s));
}

function setupHeroScroll() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const hero = $(".hero");
  let raf = 0;
  const upd = () => {
    raf = 0;
    const p = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
    hero.style.setProperty("--p", p.toFixed(3));
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
  upd();
}

const lb = $(".lb");
let cur = -1;
let leaflet;

document.addEventListener("click", (e) => {
  const b = e.target.closest(".hit");
  if (b) open(+b.dataset.i);
});

function open(i) {
  if (!lb.open) {
    lb.showModal();
    document.documentElement.style.overflow = "hidden";
  }
  show(i);
}

lb.addEventListener("close", () => {
  $(".stage", lb).replaceChildren();
  document.documentElement.style.overflow = "";
  const b = document.querySelector(`.hit[data-i="${cur}"]`);
  b?.focus({ preventScroll: true });
  b?.scrollIntoView({ block: "nearest", inline: "nearest" });
});

lb.addEventListener("keydown", (e) => {
  if (e.target.closest("video, .map")) return;
  if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
  if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
});

function step(d) {
  const n = cur + d;
  if (n >= 0 && n < flat.length) show(n);
}

let tx = null;
lb.addEventListener("touchstart", (e) => { if (e.target.closest(".stage") && !e.target.closest("video")) tx = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
lb.addEventListener("touchend", (e) => {
  if (!tx) return;
  const dx = e.changedTouches[0].clientX - tx[0];
  const dy = e.changedTouches[0].clientY - tx[1];
  tx = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
});

function show(i) {
  cur = i;
  const it = flat[i];
  const stage = $(".stage", lb);
  const nav = [
    h("button", { class: "lb-btn lb-close", type: "button", "aria-label": "Đóng", onclick: () => lb.close() }, svg(ICON.close)),
    h("button", { class: "lb-btn lb-prev", type: "button", "aria-label": "Ảnh trước", disabled: i === 0, onclick: () => step(-1) }, svg(ICON.prev)),
    h("button", { class: "lb-btn lb-next", type: "button", "aria-label": "Ảnh sau", disabled: i === flat.length - 1, onclick: () => step(1) }, svg(ICON.next)),
  ];
  if (it.type === "photo") {
    const img = h("img", { class: "full loading", src: asset(it.thumb), alt: `Ảnh lúc ${fullTime(it.time)}`, width: it.w, height: it.h });
    const hi = new Image();
    hi.onload = () => { if (cur === i) { img.src = hi.src; img.classList.remove("loading"); } };
    hi.src = asset(it.full);
    stage.replaceChildren(img, ...nav);
    if (it.live) {
      const clip = h("video", { class: "live-clip", muted: true, playsinline: true, src: asset(it.live) });
      const btn = h("button", { class: "lb-live", type: "button", onclick: () => { clip.currentTime = 0; clip.play(); } }, "Phát ảnh động");
      clip.addEventListener("loadedmetadata", () => { clip.style.width = `${img.clientWidth}px`; clip.style.height = `${img.clientHeight}px`; });
      clip.addEventListener("ended", () => clip.load());
      stage.append(clip, btn);
    }
  } else {
    const v = h("video", { controls: true, playsinline: true, preload: "metadata", poster: asset(it.poster), autoplay: true },
      h("source", { src: MEDIA + it.av1, type: 'video/mp4; codecs="av01.0.09M.08, mp4a.40.2"' }),
      h("source", { src: MEDIA + it.h264, type: 'video/mp4; codecs="avc1.640028, mp4a.40.2"' }));
    stage.replaceChildren(v, ...nav);
  }
  renderSide(it);
  $(".lb-close", lb).focus({ preventScroll: true });
  for (const n of [flat[i + 1], flat[i - 1]]) if (n?.type === "photo") new Image().src = asset(n.full);
}

function renderSide(it) {
  const side = $(".side", lb);
  const e = it.exif || {};
  const rows = [];
  const add = (k, v) => v && rows.push(h("dt", {}, k), h("dd", {}, v));
  add("Chương", it._section.title);
  if (it.type === "photo") {
    add("Máy ảnh", [e.make, e.model].filter(Boolean).join(" "));
    add("Ống kính", e.lens);
    add("Khẩu độ", e.aperture);
    add("Tốc độ", e.shutter);
    add("ISO", e.iso && String(e.iso));
    add("Tiêu cự", e.focal && (e.focal35 ? `${e.focal}, tương đương ${e.focal35}` : e.focal));
    add("Kích thước", `${it.w} × ${it.h} px`);
    if (it.kind === "portrait") add("Chế độ", "Chân dung");
    if (it.kind === "night") add("Chế độ", "Chụp đêm");
  } else {
    add("Thời lượng", durLong(it.duration));
    add("Máy quay", [e.make, e.model].filter(Boolean).join(" "));
    add("Bản gốc", `${it.w} × ${it.h} px, ${e.fps} khung/giây`);
    add("Định dạng", `${e.codec}, ${nf.format(e.bitrate / 1e6)} Mb/s`);
    add("Bản xem", "1080p AV1, tự chuyển sang 720p trên máy cũ");
  }
  add("Dung lượng gốc", bytes(it.size));
  add("Tên tệp", it.file);
  const gps = e.gps;
  if (gps) add("Toạ độ", `${gps[0].toFixed(5)}, ${gps[1].toFixed(5)}${e.alt != null ? `, cao ${e.alt} m` : ""}`);

  const dls = [];
  if (it.orig.length === 1) {
    dls.push(h("a", { class: "primary", href: it.orig[0], download: it.file }, it.type === "photo" ? "Tải ảnh gốc" : "Tải video gốc", h("span", {}, bytes(it.size))));
  } else {
    it.orig.forEach((u, k) => dls.push(h("a", { class: k ? "secondary" : "primary", href: u, download: true }, `Tải video gốc, phần ${k + 1}/${it.orig.length}`, h("span", {}, bytes(k < it.orig.length - 1 ? 2146435072 : it.size - 2146435072 * k)))));
  }
  if (it.type === "video") {
    dls.push(h("a", { class: "secondary", href: MEDIA + it.av1, download: `${it.id}-1080p.mp4` }, "Tải bản 1080p", h("span", {}, bytes(it.streamSize))));
  }
  const name = it.file;
  const note = it.orig.length > 1 ? h("p", { class: "dl-note" },
    `Tệp gốc lớn hơn 2 GB nên được chia ${it.orig.length} phần. Tải đủ các phần vào cùng thư mục rồi ghép lại. Windows: `,
    h("code", {}, `copy /b ${it.orig.map((_, k) => `${name}.part${k + 1}`).join("+")} ${name}`),
    ". macOS hoặc Linux: ",
    h("code", {}, `cat ${name}.part* > ${name}`), ".") : null;

  side.replaceChildren(...[
    h("h3", {}, fullTime(it.time)),
    h("p", { class: "day" }, dayText(it.time)),
    it.caption ? h("p", { class: "cap" }, it.caption) : null,
    h("div", { class: "dl" }, dls),
    note,
    h("dl", { class: "meta" }, rows),
    gps ? h("div", { class: "map", id: "map", role: "img", "aria-label": `Bản đồ vị trí ${gps[0].toFixed(4)}, ${gps[1].toFixed(4)}` }) : null,
    gps ? h("a", { class: "map-link", href: `https://www.openstreetmap.org/?mlat=${gps[0]}&mlon=${gps[1]}#map=17/${gps[0]}/${gps[1]}`, target: "_blank", rel: "noopener" }, "Mở trên OpenStreetMap") : null,
  ].filter(Boolean));
  if (gps) drawMap(gps);
}

function loadLeaflet() {
  if (leaflet) return leaflet;
  leaflet = new Promise((res, rej) => {
    const css = h("link", { rel: "stylesheet", href: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" });
    const js = h("script", { src: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js" });
    js.onload = () => res(window.L);
    js.onerror = rej;
    document.head.append(css, js);
  });
  return leaflet;
}

let map;
async function drawMap(gps) {
  const L = await loadLeaflet();
  const el = document.getElementById("map");
  if (!el) return;
  map?.remove();
  map = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView(gps, 16);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  L.circleMarker(gps, { radius: 8, color: "#b21f2d", weight: 2, fillColor: "#b21f2d", fillOpacity: .35 }).addTo(map);
}

main();
