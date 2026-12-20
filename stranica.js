import { db } from "./firebase.js";
import {
  collection,
  getDocs,
  query as fsQuery,
  orderBy,
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";
let M = [];
function ytId(v) {
  const m = (v || "").match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : v || "";
}

const $ = (s) => document.querySelector(s);

const PER = 9;
let genre = "Sve",
  query = "",
  page = 0,
  list = new Set();
try {
  const s = localStorage.getItem("cs-list");
  if (s) list = new Set(JSON.parse(s));
} catch (e) {}
function save() {
  try {
    localStorage.setItem("cs-list", JSON.stringify([...list]));
  } catch (e) {}
}
const bg = (m) => `linear-gradient(160deg,${m.c[0]},${m.c[1]})`;
function poster(m) {
  const img = m.yt
    ? `<img class="pimg" src="https://img.youtube.com/vi/${m.yt}/maxresdefault.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='https://img.youtube.com/vi/${m.yt}/mqdefault.jpg'">`
    : "";
  return `<div class="poster" style="background:${bg(m)}">${img}<span class="ptxt">${m.t}<small>${m.y}</small></span></div>`;
}
function renderCount() {
  $("#wlc").textContent = list.size;
}
function renderHero() {
  const m = M[0];
  $("#hero").innerHTML =
    `<span class="tag">Film dana, ${m.g.join(" i ")}, ${m.m} min</span><h1>${m.t}</h1><p>${m.d}</p><div class="row"><button class="btn main" data-open="0">Gdje gledati</button><button class="btn" data-add="0" style="color:#eef0fb;border-color:#5a60a8;background:transparent">Dodaj na listu</button></div>`;
}

function renderChips() {
  const gs = ["Sve", ...new Set(M.flatMap((m) => m.g))].sort((a, b) =>
    a === "Sve" ? -1 : b === "Sve" ? 1 : a.localeCompare(b),
  );
  $("#chips").innerHTML = gs
    .map(
      (g) =>
        `<button class="chip" aria-pressed="${g === genre}" data-g="${g}">${g}</button>`,
    )
    .join("");
}
function renderGrid() {
  const q = query.toLowerCase();
  const res = M.map((m, i) => [m, i]).filter(
    ([m]) =>
      (genre === "Sve" || m.g.includes(genre)) &&
      (!q || (m.t + " " + m.g.join(" ")).toLowerCase().includes(q)),
  );
  const pages = Math.max(1, Math.ceil(res.length / PER));
  if (page >= pages) page = pages - 1;
  const part = res.slice(page * PER, page * PER + PER);
  $("#grid").innerHTML = part
    .map(
      ([m, i]) =>
        `<button class="card" data-open="${i}">${poster(m)}<div class="meta"><b>${m.t}</b><span class="star">${m.r}</span></div></button>`,
    )
    .join("");
  $("#empty").hidden = res.length > 0;
  $("#pager").hidden = pages <= 1;
  $("#pinfo").textContent = `Stranica ${page + 1} od ${pages}`;
  $("#pprev").disabled = page === 0;
  $("#pnext").disabled = page >= pages - 1;
}
function goPage(d) {
  page += d;
  renderGrid();
  $("#grid").scrollIntoView({ behavior: "smooth", block: "start" });
}
let slideI = 0,
  curFilm = 0;
function slides(m) {
  let s = (m.imgs || []).filter(Boolean).map((u) => ({ k: "img", u }));
  if (!s.length && m.yt)
    s = ["maxresdefault", "hq1", "hq2", "hq3"].map((n) => ({
      k: "img",
      u: `https://img.youtube.com/vi/${m.yt}/${n}.jpg`,
      fb: `https://img.youtube.com/vi/${m.yt}/hqdefault.jpg`,
    }));
  if (!s.length) s.push({ k: "grad" });
  s.push({ k: "trailer" });
  return s;
}
function slideHTML(m, s) {
  if (s.k === "img")
    return `<img src="${s.u}" alt="${m.t}"${s.fb ? ` onerror="this.onerror=null;this.src='${s.fb}'"` : ""}>`;
  if (s.k === "grad")
    return `<div class="gslide" style="background:${bg(m)}">${m.t}</div>`;
  if (m.yt)
    return `<iframe src="https://www.youtube-nocookie.com/embed/${m.yt}" title="Trailer: ${m.t}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  return `<div class="gslide" style="background:${bg(m)}"><a class="btn main" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(m.t + " " + m.y + " trailer")}">Traži trailer na YouTubeu</a></div>`;
}
function showSlide() {
  const m = M[curFilm],
    sl = slides(m);
  $("#stage").innerHTML = slideHTML(m, sl[slideI]);
  $("#sdots").innerHTML = sl
    .map(
      (s, k) =>
        `<button class="dot" data-slide="${k}" aria-current="${k === slideI}" aria-label="${s.k === "trailer" ? "Trailer" : "Slika " + (k + 1)}"></button>`,
    )
    .join("");
}
function openFilm(i, keep) {
  const m = M[i],
    inl = list.has(i);
  if (!keep) slideI = 0;
  curFilm = i;
  $("#dc").innerHTML = `<div class="gallery"><div id="stage"></div>
  <button class="nav prev" data-nav="-1" aria-label="Prethodno">‹</button>
  <button class="nav next" data-nav="1" aria-label="Sljedeće">›</button>
  <div class="dots" id="sdots"></div></div>
  <div class="dbody"><h3>${m.t}</h3><p class="note">${m.y}, ${m.g.join(", ")}, ${m.m} min</p>
  <p><span class="star">Ocjena ${m.r} / 10</span></p><p>${m.d}</p>
  <b>Gdje gledati</b><div class="plats">${m.w.map((p) => `<span class="plat">${p[0]}<i>${p[1]}</i></span>`).join("")}</div>
  <p class="note">Primjer podataka. Stvarna dostupnost zavisi od zemlje.</p>
  <button class="btn main" data-add="${i}">${inl ? "Ukloni s liste" : "Dodaj na listu"}</button></div>`;
  showSlide();
  if (!$("#dlg").open) $("#dlg").showModal();
}
function toggle(i) {
  list.has(i) ? list.delete(i) : list.add(i);
  save();
  renderCount();
}

function ask(text) {
  const t = text.toLowerCase(),
    gm = {
      triler: "Triler",
      horor: "Horor",
      strah: "Horor",
      sci: "Sci-Fi",
      svemir: "Sci-Fi",
      interstellar: "Sci-Fi",
      akcij: "Akcija",
      drama: "Drama",
      krimi: "Krimi",
      histor: "Historija",
      avantur: "Avantura",
    };
  const gs = new Set();
  for (const k in gm) if (t.includes(k)) gs.add(gm[k]);
  const n = t.match(/(\d+(?:[.,]\d)?)/);
  const min = n ? parseFloat(n[1].replace(",", ".")) : 0;
  let res = M.filter(
    (m) =>
      (!gs.size || m.g.some((g) => gs.has(g))) &&
      m.r >= min &&
      !(t.includes("slič") && t.includes(m.t.toLowerCase())),
  );
  res.sort((a, b) => b.r - a.r);
  res = res.slice(0, 3);
  const out = $("#aiout");
  if (!res.length) {
    out.innerHTML = `<div class="empty">Nisam našao film za taj upit. Probaj žanr (triler, horor, sci-fi, akcija) ili nižu ocjenu.</div>`;
    return;
  }
  out.innerHTML = res
    .map(
      (m) =>
        `<button class="rec" data-open="${M.indexOf(m)}">${poster(m)}<span><b>${m.t}</b> (${m.y})<br><span class="note">Ocjena ${m.r}, ${m.g.join(", ")}</span></span></button>`,
    )
    .join("");
}

document.addEventListener("click", (e) => {
  const n = e.target.closest("[data-nav]"),
    d = e.target.closest("[data-slide]");
  if (n) {
    const len = slides(M[curFilm]).length;
    slideI = (slideI + +n.dataset.nav + len) % len;
    showSlide();
    return;
  }
  if (d) {
    slideI = +d.dataset.slide;
    showSlide();
    return;
  }
  const o = e.target.closest("[data-open]"),
    a = e.target.closest("[data-add]"),
    g = e.target.closest("[data-g]"),
    x = e.target.closest("[data-ex]");
  if (a) {
    const i = +a.dataset.add;
    toggle(i);
    if ($("#dlg").open) openFilm(i, true);
    else a.textContent = list.has(i) ? "Na listi" : "Dodaj na listu";
    return;
  }
  if (o) {
    openFilm(+o.dataset.open);
    return;
  }
  if (g) {
    genre = g.dataset.g;
    page = 0;
    renderChips();
    renderGrid();
    return;
  }
  if (x) {
    $("#aiq").value = x.dataset.ex;
    ask(x.dataset.ex);
  }
});
$("#dx").onclick = () => $("#dlg").close();
$("#dlg").addEventListener("click", (e) => {
  if (e.target.id === "dlg") e.target.close();
});
$("#q").addEventListener("input", (e) => {
  query = e.target.value;
  page = 0;
  renderGrid();
});
$("#aif").addEventListener("submit", (e) => {
  e.preventDefault();
  ask($("#aiq").value);
});
$("#wl").onclick = () => {
  const items = [...list].map((i) => M[i]);
  $("#dc").innerHTML =
    `<div class="dbody"><h3 style="font:700 1.4rem var(--display);margin:0 0 12px">Moja lista</h3>${items.length ? items.map((m) => `<button class="rec" data-open="${M.indexOf(m)}" style="margin-bottom:8px">${poster(m)}<span><b>${m.t}</b> (${m.y})</span></button>`).join("") : '<div class="empty">Lista je prazna. Otvori film i dodaj ga na listu.</div>'}</div>`;
  $("#dlg").showModal();
};
$("#ex").innerHTML = [
  "Preporuči mi triler s ocjenom preko 8",
  "Neki dobar sci-fi",
  "Horor za večeras",
  "Akcija ocjena 8",
]
  .map((s) => `<button data-ex="${s}">${s}</button>`)
  .join("");

$("#pprev").onclick = () => goPage(-1);
$("#pnext").onclick = () => goPage(1);

async function loadFilms(){
  try{
    const snap=await getDocs(fsQuery(collection(db,"films"),orderBy("order")));
    M=snap.docs.map(d=>{
      const f=d.data();
      f.w=f.w.map(p=>[p.n,p.t]);
      f.yt=ytId(f.yt);
      return f;
    });
    renderHero();renderChips();renderGrid();renderCount();
  }catch(e){
    console.error(e);
    $("#empty").hidden=false;
    $("#empty").textContent="Ne mogu učitati filmove: "+e.message;
  }
}
loadFilms();