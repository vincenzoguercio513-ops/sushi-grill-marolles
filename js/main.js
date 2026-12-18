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

  // ---------- Cookies ----------
  // Seul Google Maps dépose des cookies, et rien n'est chargé depuis Google avant l'accord.
  // Le choix (accepté ou refusé) est daté et redemandé au bout de 6 mois (recommandation de la CNIL).
  const CONSENT_KEY = "consent-google-maps";
  const CONSENT_DAYS = 182;
  const map = document.getElementById("map");
  const placeholder = map ? map.innerHTML : "";
  const readChoice = () => {
    try {
      const c = JSON.parse(localStorage.getItem(CONSENT_KEY));
      if (c && c.v >= 2 && Date.now() - c.date < CONSENT_DAYS * 864e5) return { maps: c.maps !== false };
    } catch { /* valeur absente ou ancien format */ }
    try { localStorage.removeItem(CONSENT_KEY); } catch { /* rien */ }
    return null;
  };
  const mapsAllowed = () => readChoice()?.maps === true;
  const saveChoice = (maps) => { try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: 3, date: Date.now(), maps })); } catch { /* navigation privée */ } };

  const showPlaceholder = () => {
    if (!map) return;
    map.innerHTML = placeholder;
    map.querySelector("#map-accept")?.addEventListener("click", () => { saveChoice(true); closePanel(); loadMap(); });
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
      saveChoice(false);
      showPlaceholder();
      showToast("Votre accord est retiré : la carte Google Maps n'est plus chargée.");
    });
    map.replaceChildren(frame, bar);
  };
  const applyChoice = () => { if (mapsAllowed()) loadMap(); else if (map && map.querySelector("iframe")) showPlaceholder(); };

  let panel = null;
  const closePanel = () => { panel?.remove(); panel = null; document.body.classList.remove("has-cookie-panel"); };
  const openPanel = (focus) => {
    closePanel();
    panel = document.createElement("section");
    panel.className = "cookie-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "cookie-title");
    panel.innerHTML = `
      <h2 id="cookie-title">Cookies</h2>
      <p>Ce site n'utilise ni mesure d'audience ni publicité. Seul le plan Google Maps dépose des cookies, et seulement si vous l'acceptez.</p>
      <label class="cookie-option">
        <span><strong>Google Maps</strong><small>Plan interactif pour venir au restaurant</small></span>
        <span class="switch"><input type="checkbox" id="cookie-maps"${mapsAllowed() ? " checked" : ""}><span></span></span>
      </label>
      <div class="cookie-actions">
        <button type="button" class="btn btn-outline" data-choice="none">Tout refuser</button>
        <button type="button" class="btn btn-outline" data-choice="save">Enregistrer</button>
        <button type="button" class="btn btn-dark" data-choice="all">Tout accepter</button>
      </div>`;
    panel.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-choice]");
      if (!btn) return;
      const c = btn.dataset.choice;
      saveChoice(c === "all" || (c === "save" && panel.querySelector("#cookie-maps").checked));
      closePanel();
      applyChoice();
    });
    document.body.append(panel);
    document.body.classList.add("has-cookie-panel");
    if (focus) panel.querySelector("button").focus();
  };

  if (map) { if (mapsAllowed()) loadMap(); else showPlaceholder(); }
  if (!readChoice()) openPanel(false);
  document.querySelectorAll("[data-cookie-reset]").forEach((b) => b.addEventListener("click", () => openPanel(true)));

  // ---------- Ouvert ou fermé, à l'heure de Paris ----------
  const status = document.getElementById("status");
  if (status) {
    // 0 = dimanche … 6 = samedi ; créneaux en minutes depuis minuit
    const LUNCH = [720, 870], DINNER = [1140, 1350];
    const slots = (d) => (d === 6 ? [DINNER] : [LUNCH, DINNER]);
    const hhmm = (m) => `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;
    const update = () => {
      const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Paris", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
        .formatToParts(new Date()).map((p) => [p.type, p.value]));
      const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
      const now = Number(parts.hour) * 60 + Number(parts.minute);
      const open = slots(day).find(([o, c]) => now >= o && now < c);
      let label, text;
      if (open) { label = "Ouvert"; text = ` jusqu'à ${hhmm(open[1])}`; }
      else {
        label = "Fermé";
        const next = slots(day).find(([o]) => now < o);
        if (next) text = ` pour l'instant, on rouvre à ${hhmm(next[0])}`;
        else text = ` pour aujourd'hui, on rouvre demain à ${hhmm(slots((day + 1) % 7)[0][0])}`;
      }
      const strong = document.createElement("strong");
      strong.textContent = label;
      const line = document.createElement("span");
      line.append(strong, text);
      status.replaceChildren(line);
      status.classList.toggle("is-open", Boolean(open));
      status.hidden = false;
    };
    update();
    setInterval(update, 60000);
  }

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
