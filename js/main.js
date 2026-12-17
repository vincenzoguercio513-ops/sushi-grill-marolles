(() => {
  // Mobile navigation
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  const showToast = (msg) => {
    document.querySelector(".toast")?.remove();
    const t = document.createElement("p");
    t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.append(t);
    setTimeout(() => t.remove(), 6000);
  };
  try { const m = sessionStorage.getItem("toast"); if (m) { sessionStorage.removeItem("toast"); showToast(m); } } catch { /* rien */ }

  // Google Maps : rien n'est chargé depuis Google avant le consentement.
  // L'accord est daté et expire au bout de 6 mois (recommandation de la CNIL) ;
  // l'ancien format sans date ("oui") n'est plus reconnu et doit être redonné.
  const CONSENT_KEY = "consent-google-maps";
  const CONSENT_DAYS = 182;
  const map = document.getElementById("map");
  const placeholder = map ? map.innerHTML : "";
  const readConsent = () => {
    try {
      const c = JSON.parse(localStorage.getItem(CONSENT_KEY));
      if (c && c.v === 2 && Date.now() - c.date < CONSENT_DAYS * 864e5) return true;
    } catch { /* valeur absente ou ancien format */ }
    try { localStorage.removeItem(CONSENT_KEY); } catch { /* rien */ }
    return false;
  };
  const saveConsent = () => { try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: 2, date: Date.now() })); } catch { /* navigation privée */ } };
  const withdraw = () => { try { localStorage.removeItem(CONSENT_KEY); } catch { /* rien */ } };
  const showPlaceholder = () => {
    if (!map) return;
    map.innerHTML = placeholder;
    map.querySelector("#map-accept")?.addEventListener("click", () => { saveConsent(); loadMap(); });
  };
  const loadMap = () => {
    if (!map || map.querySelector("iframe")) return;
    const frame = document.createElement("iframe");
    frame.className = "map";
    frame.title = "Plan d'accès au Sushi Grill";
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.src = map.dataset.src;
    const bar = document.createElement("p");
    bar.className = "map-consent-bar";
    bar.innerHTML = 'Carte Google Maps affichée avec votre accord. <button type="button" class="link-button">Retirer mon accord</button>';
    bar.querySelector("button").addEventListener("click", () => {
      withdraw();
      showPlaceholder();
      showToast("Votre accord est retiré : la carte Google Maps n'est plus chargée.");
    });
    map.replaceChildren(frame, bar);
  };
  if (map) { if (readConsent()) loadMap(); else showPlaceholder(); }
  document.querySelectorAll("[data-cookie-reset]").forEach((b) => b.addEventListener("click", () => {
    const had = readConsent();
    withdraw();
    if (had) { sessionStorage.setItem("toast", "Votre accord pour Google Maps est retiré. La carte ne s'affichera plus sans votre accord."); location.reload(); }
    else showToast("Aucun cookie tiers n'est actif. Google Maps ne s'affiche que si vous l'acceptez dans la rubrique Adresse.");
  }));

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Carte rendering
  const carte = document.getElementById("carte");
  if (carte) {
    const fmt = (n) => n.toFixed(2).replace(".", ",") + " €";
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';

    // La carte est déjà écrite dans le HTML (tools/build_carte.py) ; ce rendu ne sert que de secours
    if (window.MENU && !carte.querySelector(".cat")) {
    document.getElementById("cat-links").innerHTML = MENU.map(
      (c) => `<li><a href="#${c.id}" data-cat="${c.id}">${esc(c.title)}</a></li>`
    ).join("");

    carte.innerHTML = MENU.map((c) => `
      <section class="cat" id="${c.id}" aria-labelledby="t-${c.id}">
        <div class="cat-grid">
          <div class="cat-visual">
            <img src="${c.img}" alt="${esc(c.title)}" loading="lazy" width="900" height="675">
            <div class="cat-title"><h2 id="t-${c.id}">${esc(c.title)}</h2></div>
            ${c.note ? `<p class="cat-note">${esc(c.note)}</p>` : ""}
            ${c.evening ? `<span class="badge-evening">${moon}Le soir</span>` : ""}
          </div>
          <ul class="dishes">
            ${c.items.map(([code, name, price]) => `
              <li class="dish" data-search="${esc((code + " " + name).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""))}">
                <span class="code${code ? "" : " empty"}">${code}</span>
                <span class="name">${esc(name)}</span>
                <span class="price">${fmt(price)}</span>
              </li>`).join("")}
          </ul>
        </div>
      </section>`).join("");
    }

    // Deep link (#california…) once the carte is rendered
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        const jump = () => target.scrollIntoView({ behavior: "instant" });
        jump();
        if (document.readyState === "complete") setTimeout(jump, 50);
        else window.addEventListener("load", () => setTimeout(jump, 50), { once: true });
      }
    }

    // Search
    const input = document.getElementById("search");
    const noResult = document.getElementById("no-result");
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      let total = 0;
      carte.querySelectorAll(".cat").forEach((sec) => {
        let n = 0;
        sec.querySelectorAll(".dish").forEach((d) => {
          const show = !q || d.dataset.search.includes(q);
          d.hidden = !show; if (show) n++;
        });
        sec.hidden = n === 0; total += n;
      });
      noResult.style.display = total ? "none" : "block";
    });

    // Scrollspy for category chips
    const links = [...document.querySelectorAll(".cat-nav a")];
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => {
          const on = l.dataset.cat === en.target.id;
          l.classList.toggle("active", on);
          if (on) {
            l.setAttribute("aria-current", "true");
            l.scrollIntoView({ block: "nearest", inline: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          } else l.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-35% 0px -60% 0px" });
    carte.querySelectorAll(".cat").forEach((s) => spy.observe(s));
  }

  // Hide the header "Voir la carte" button once the visitor scrolls down
  const onScroll = () => document.body.classList.toggle("is-scrolled", window.scrollY > 80);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    reveals.forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 70}ms`; io.observe(el); });
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }
})();
