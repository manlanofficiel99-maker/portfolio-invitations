"use strict";
const C = window.PORTFOLIO, M = C.maquettes, $ = id => document.getElementById(id);
const el = (t, a = {}, ...e) => { const n = document.createElement(t); for (const k in a) k === "class" ? n.className = a[k] : n.setAttribute(k, a[k]); n.append(...e); return n; };
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), partie = (p, a, b) => borne((p - a) / (b - a));
const image = (n, alt = "", vite) => { const i = el("img", { alt, width: 624, height: 1350, decoding: "async", loading: vite ? "eager" : "lazy", draggable: "false" }); i.src = `images/${n}.webp`; return i; };
const intitule = m => m.titre.join(" ");
let prenom = "";
const adresse = m => C.base + m.id + "/" + (prenom ? "?invite=" + encodeURIComponent(prenom) : "");

$("logo").textContent = $("pied-nom").textContent = C.nom;

/* La roue de l'accueil : la carte du haut s'ouvre */
const roue = $("roue"), cartes = [], PAS = 360 / 16;
for (let i = 0; i < 16; i++) {
  const m = M[i % 8], a = el("a", { class: "carton", href: "#" + m.id }, image(m.id + "-0", "", true), image(m.id + "-1", "", true));
  if (i < 8) a.setAttribute("aria-label", "Voir la maquette : " + intitule(m)); else { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
  a.style.transformOrigin = "50% calc(var(--w)*4.05)";
  a.style.top = "calc(var(--w)*-4.05)"; a.style.transform = `rotate(${i * PAS}deg)`;
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { angle = -i * PAS; arret = true; tourner(); } });
  cartes.push(a); roue.append(a);
}
let angle = calme ? 0 : 14, arret = calme, tire = null, visible = true, avant = 0;
const tourner = () => {
  roue.style.transform = `rotate(${angle}deg)`;
  cartes.forEach((c, i) => { const d = ((i * PAS + angle) % 360 + 540) % 360 - 180; c.classList.toggle("ouvert", Math.abs(d) < PAS * .56); });
};
const mesurer = () => $("scene-roue").style.setProperty("--haut", document.querySelector(".accroche").getBoundingClientRect().bottom - $("accueil").getBoundingClientRect().top + 34 + "px");
const boucle = t => { const dt = Math.min(50, t - avant); avant = t; if (visible && !arret && !tire && !menuOuvert()) { angle -= dt * .006; tourner(); } requestAnimationFrame(boucle); };
const zone = $("scene-roue");
let glisse = false;
zone.addEventListener("pointerdown", e => { if (e.button) return; tire = { x: e.clientX, a: angle }; glisse = false; });
addEventListener("pointermove", e => { if (!tire) return; const d = e.clientX - tire.x; if (Math.abs(d) > 6) glisse = true; if (glisse) { angle = tire.a + d * .09; tourner(); } });
for (const f of ["pointerup", "pointercancel"]) addEventListener(f, () => { tire = null; });
zone.addEventListener("click", e => { if (glisse) { e.preventDefault(); glisse = false; } }, true);
zone.addEventListener("dragstart", e => e.preventDefault());
new IntersectionObserver(r => { visible = r[0].isIntersecting; }).observe($("accueil"));
const etatPause = () => { $("pause").setAttribute("aria-pressed", arret); $("pause").querySelector(".vh").textContent = arret ? "Faire tourner la roue" : "Arrêter la roue"; };
$("pause").addEventListener("click", () => { arret = !arret; etatPause(); });

/* Une façon de s'ouvrir par évènement. p va de 0 (fermé) à 1 (ouvert) */
const cercle = (x, y) => (e, p) => { e.b[0].style.clipPath = `circle(${p * 120}% at ${x}% ${y}%)`; };
const GESTES = {
  enveloppe: { a: 2, b: 1, fait(e, p) { e.a[0].style.clipPath = "inset(0 0 52% 0)"; e.a[1].style.clipPath = "inset(48% 0 0 0)"; e.a[0].style.transform = `translateY(${-p * 52}%)`; e.a[1].style.transform = `translateY(${p * 54}%)`; } },
  bougies: { a: 1, b: 1, dessus: true, fait(e, p) { e.noir.style.opacity = partie(p, 0, .35); cercle(50, 62)(e, partie(p, .42, 1)); } },
  nuages: { a: 2, b: 1, fait(e, p) { e.a[0].style.clipPath = "inset(0 50% 0 0)"; e.a[1].style.clipPath = "inset(0 0 0 50%)"; e.a.forEach((n, i) => { n.style.transform = `translateX(${(i ? 1 : -1) * p * 55}%)`; n.style.opacity = 1 - partie(p, .45, 1); }); } },
  broderie: { a: 1, b: 1, dessus: true, fait(e, p) { e.b[0].style.clipPath = `inset(0 ${100 - p * 100}% 0 0)`; e.trait.style.left = `calc(${p * 100}% - 3px)`; e.trait.style.opacity = p > 0 && p < 1 ? 1 : 0; } },
  vitrail: { a: 1, b: 1, dessus: true, fait: cercle(50, 14) },
  rideau: { a: 1, b: 1, fait(e, p) { e.a[0].style.transform = `translateY(${-p * 101}%)`; } },
  surligneur: { a: 1, b: 8, dessus: true, fait(e, p) { e.b.forEach((n, i) => { n.style.clipPath = `inset(${i * 12.5}% ${100 - partie(p, i * .09, i * .09 + .37) * 100}% ${Math.max(0, 87.3 - i * 12.5)}% 0)`; }); } },
  chaise: { a: 1, b: 1, dessus: true, fait: cercle(50, 40.5) }
};
const larg = matchMedia("(min-width:900px) and (min-height:600px)");
const scenes = M.map(m => {
  const g = GESTES[m.geste], e = { m, g, a: [], b: [], noir: el("div", { class: "noir" }), trait: el("div", { class: "trait" }), fixe: false };
  for (let i = 0; i < g.a; i++) e.a.push(image(m.id + "-0"));
  for (let i = 0; i < g.b; i++) e.b.push(image(m.id + "-1", i ? "" : `La page d'invitation, une fois ouverte : ${intitule(m)}`));
  const ecran = el("div", { class: "ecran" }, ...(g.dessus ? [...e.a, e.noir, ...e.b, e.trait] : [...e.b, ...e.a]));
  e.tel = el("div", { class: "tel" }, ecran);
  e.titre = el("h2", { class: "titre" }, ...m.titre.map((t, i) => el("span", {}, (i ? " " : "") + t)));
  e.lien = el("a", { class: "btn plein", target: "_blank", rel: "noopener noreferrer" });
  e.essai = el("button", { class: "btn essai", type: "button", "aria-pressed": "false" }, "L'essayer ici");
  e.essai.addEventListener("click", () => {
    e.fixe = !e.fixe;
    if (e.fixe) {
      const f = el("iframe", { title: "Maquette : " + intitule(m), sandbox: "allow-scripts allow-same-origin allow-popups allow-forms", referrerpolicy: "no-referrer" });
      f.src = adresse(m); f.style.transform = `scale(${ecran.clientWidth / 390})`; f.style.height = ecran.clientHeight / (ecran.clientWidth / 390) + "px"; ecran.append(f);
    } else ecran.querySelector("iframe").remove();
    e.essai.textContent = e.fixe ? "Refermer" : "L'essayer ici"; e.essai.setAttribute("aria-pressed", e.fixe); suivre();
  });
  e.sec = el("section", { class: "maquette", id: m.id, "data-sol": m.sol, "data-encre": m.encre, "data-groupe": "maquettes" },
    el("div", { class: "colle" }, el("div", { class: "dire" }, e.titre, el("div", { class: "bas" }, el("p", {}, m.texte), el("div", { class: "actions" }, e.lien, e.essai))), e.tel));
  e.sec.style.setProperty("--sol", m.sol); e.sec.style.setProperty("--encre", m.encre); e.sec.style.setProperty("--lignes", m.titre.length);
  $("scenes").append(e.sec);
  return e;
});
addEventListener("resize", () => scenes.forEach(e => { if (e.fixe && !larg.matches) e.essai.click(); }));

/* Le titre, une fois grand ouvert, remplit juste sa place */
const ajuster = () => scenes.forEach(e => {
  e.titre.style.setProperty("--ouv", 150);
  const f = parseFloat(getComputedStyle(e.titre).fontSize), z = document.createRange();
  const l = Math.max(...[...e.titre.children].map(s => { z.selectNodeContents(s); return z.getBoundingClientRect().width; }));
  e.titre.style.setProperty("--em", (l / f * 1.02).toFixed(2)); e.titre.style.setProperty("--ouv", 50 + (e.p || 0) * 100);
});
const sections = [...document.querySelectorAll("[data-sol]")], liens = [...document.querySelectorAll("nav a")];
let ici = null, prevu = false;
const suivre = () => {
  prevu = false;
  const H = innerHeight;
  for (const e of scenes) {
    const r = e.sec.getBoundingClientRect();
    if (r.bottom < -50 || r.top > H + 50) continue;
    const p = calme || e.fixe ? 1 : partie(-r.top / Math.max(1, r.height - H), .06, .72);
    if (p === e.p) continue; e.p = p;
    e.g.fait(e, p);
    e.titre.style.setProperty("--ouv", 50 + p * 100); e.tel.style.setProperty("--pli", 1 - p);
  }
  const s = sections.filter(x => x.getBoundingClientRect().top <= 40).pop() || sections[0];
  if (s !== ici) {
    ici = s;
    $("tete").style.setProperty("--sol", s.dataset.sol); $("tete").style.setProperty("--encre", s.dataset.encre);
    document.querySelector("meta[name=theme-color]").content = s.dataset.sol;
    liens.forEach(l => { (l.hash === "#" + s.id || (l.dataset.groupe && l.dataset.groupe === s.dataset.groupe)) ? l.setAttribute("aria-current", "location") : l.removeAttribute("aria-current"); });
  }
};
const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(suivre); } };
addEventListener("scroll", demander, { passive: true });
addEventListener("resize", () => { mesurer(); demander(); });

/* Le prénom de l'invité */
const nommer = () => {
  prenom = $("nom").value.trim();
  const n = prenom || $("nom").placeholder;
  $("nom").style.setProperty("--n", Math.max(6, ($("nom").value || $("nom").placeholder).length));
  $("bulle-texte").textContent = `Bonjour ${n}, voici ton invitation à notre mariage :`;
  const lien = C.base + "mariage/?invite=" + encodeURIComponent(n);
  $("bulle-lien").textContent = lien; $("voir-nom").href = lien; $("voir-nom").textContent = "Ouvrir pour " + n; $("copie").textContent = "";
  scenes.forEach(e => { e.lien.href = adresse(e.m); e.lien.textContent = prenom ? "Ouvrir pour " + prenom : "Ouvrir l'invitation"; e.lien.setAttribute("aria-label", `${e.lien.textContent} : ${intitule(e.m)} (nouvel onglet)`); });
};
$("nom").addEventListener("input", nommer);
$("copier").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("bulle-lien").textContent); $("copie").textContent = "Lien copié."; }
  catch { $("copie").textContent = "La copie n'a pas marché. Sélectionnez le lien pour le copier."; }
});

/* Ce que contient chaque page */
const F = [
  ["Le compte à rebours", "Les jours, les heures et les minutes avant la fête.", "anniversaire-1"],
  ["Le programme", "Chaque étape a son heure, son lieu et le numéro de la personne qui accueille.", "f-inauguration"],
  ["La réponse", "L'invité dit s'il vient, et à combien. Les réponses se rangent dans une liste à part.", "f-anniversaire"],
  ["L'itinéraire", "Un bouton ouvre le chemin dans Google Maps.", "f-bapteme"],
  ["Le cadeau", "Les numéros Orange Money et Moov Money se copient d'un geste.", "f-bapteme-musulman"],
  ["L'album", "Après la fête, la même adresse peut montrer les photos.", "f-diplome"]
];
const lignes = F.map(([t, d, i], k) => {
  const b = el("button", { type: "button", "aria-controls": "d" + k }, t), v = el("div", { class: "detail", id: "d" + k }, el("p", {}, d), el("div", { class: "vue" }, image(i)));
  b.addEventListener("click", () => montrer(k));
  $("fonctions").append(el("li", {}, el("h3", {}, b), v));
  return { b, v };
});
const montrer = k => lignes.forEach((l, i) => { l.b.setAttribute("aria-expanded", i === k); l.v.hidden = i !== k; });
montrer(0);

/* La demande */
[...M.map(intitule), "Autre évènement"].forEach(t => $("evenement").append(el("option", { value: t }, t)));
$("demande").addEventListener("submit", e => {
  e.preventDefault();
  const d = $("date").value.trim();
  const t = `Bonjour, je voudrais une page d'invitation.\nÉvènement : ${$("evenement").value}` + (d ? `\nDate : ${d}` : "");
  open(`https://wa.me/${C.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t)}`, "_blank", "noopener,noreferrer");
});

/* Pied de page et menu */
M.forEach((m, i) => $(i < 4 ? "pied-1" : "pied-2").append(el("li", {}, el("a", { href: "#" + m.id }, intitule(m)))));
const menu = $("menu");
function menuOuvert() { return menu.classList.contains("ouvert"); }
const basculer = o => { menu.classList.toggle("ouvert", o); $("burger").setAttribute("aria-expanded", o); if (o) $("fermer").focus(); };
$("burger").addEventListener("click", () => basculer(true));
$("fermer").addEventListener("click", () => { basculer(false); $("burger").focus(); });
menu.addEventListener("click", e => { if (e.target.closest("a")) basculer(false); });
document.addEventListener("click", e => { if (menuOuvert() && !menu.contains(e.target) && !$("burger").contains(e.target)) basculer(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && menuOuvert()) { basculer(false); $("burger").focus(); } });

nommer(); etatPause(); mesurer(); tourner(); suivre();
ajuster();
document.fonts.ready.then(() => { mesurer(); ajuster(); });
if (!calme) requestAnimationFrame(t => { avant = t; boucle(t); });
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
