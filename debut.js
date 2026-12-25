"use strict";
/* Chargé en premier : dit à la page s'il faut animer, et si l'enveloppe a déjà été vue */
(() => {
  const h = document.documentElement, calme = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let vue = false;
  try { vue = !!sessionStorage.getItem("enveloppe"); sessionStorage.setItem("enveloppe", "1"); } catch {}
  h.classList.add(calme ? "calme" : "anime");
  if (calme || vue || location.hash) h.classList.add("parti");
})();
