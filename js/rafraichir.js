/*
 * Tirer vers le bas, tout en haut de la page, pour recharger (appli installée seulement : dans le navigateur,
 * Safari et Chrome le font déjà). Utilisé par l'appli (index.html) et la page de l'équipe (/equipe).
 * Rien sur la carte (le doigt déplace la carte), ni dans une fenêtre ouverte devant la page (inert).
 * Un rond blanc descend avec le doigt et se remplit ; lâché une fois plein, il tourne et la page se recharge.
 */
(function () {
  "use strict";
  const installee = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (!installee || !("ontouchstart" in window)) return;
  const SEUIL = 70;
  const MAX = 110;
  const TOUR = 56.5; // périmètre du cercle (r = 9)
  const rond = document.createElement("div");
  rond.className = "tirer";
  rond.setAttribute("aria-hidden", "true");
  rond.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/></svg>';
  document.body.appendChild(rond);
  const cercle = rond.querySelector("circle");
  let y0 = null;
  let d = 0;

  function placer(v, anime) {
    rond.style.transition = anime ? "transform .25s ease, opacity .25s ease" : "none";
    rond.style.transform = "translateY(" + v + "px)";
    rond.style.opacity = v > 8 ? "1" : "0";
    cercle.style.strokeDashoffset = String(TOUR * (1 - Math.min(1, v / SEUIL)));
    rond.classList.toggle("pret", v >= SEUIL);
  }

  window.addEventListener("touchstart", (e) => {
    y0 = null;
    if (window.scrollY > 0 || e.touches.length !== 1 || rond.classList.contains("charge")) return;
    if (document.body.classList.contains("sur-carte") || e.target.closest(".leaflet-container, [inert], input, textarea, select")) return;
    y0 = e.touches[0].clientY;
    d = 0;
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0;
    if (dy <= 0 || window.scrollY > 0) {
      if (d) placer(0, false);
      d = 0;
      return;
    }
    e.preventDefault(); // la page ne rebondit pas pendant qu'on tire
    d = Math.min(MAX, dy * 0.5);
    placer(d, false);
  }, { passive: false });

  window.addEventListener("touchend", () => {
    if (y0 === null) return;
    y0 = null;
    if (d >= SEUIL) {
      rond.classList.add("charge");
      placer(SEUIL, true);
      setTimeout(() => location.reload(), 450);
    } else placer(0, true);
    d = 0;
  });
  window.addEventListener("touchcancel", () => {
    y0 = null;
    d = 0;
    placer(0, true);
  });
})();
