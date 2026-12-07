/* ==========================================================================
   TIYAB INSIGHT — Interactions & Logique Applicative
   ========================================================================== */
(() => {
  "use strict";

  let WA_BASE = "https://wa.me/22872333231";
  let calcUpsUnit = 98000;
  let calcSupportUnit = 45000;
  let salesReps = [
    { code: "NICOLAS5", name: "Nicolas-D LIGLIH", discountPct: 5, perkLabel: "5 % de remise sur Pack IT", active: true },
    { code: "SALIFOU5", name: "Salifou (Commercial IT)", discountPct: 5, perkLabel: "5 % de remise sur Pack IT", active: true },
    { code: "ALICE5", name: "Alice (Commerciale B2B)", discountPct: 5, perkLabel: "5 % de remise sur Pack IT", active: true }
  ];
  let activePromo = null;
  const formatFCFA = (n) => new Intl.NumberFormat("fr-FR").format(Math.round(n));

  /* Catalogue de repli (identique à data/products.json) si ouverture locale file:// */
  const FALLBACK_PRODUCTS = [
    {
      id: "hp-probook-450-g10",
      name: "HP ProBook 450 G10 — Professionnel",
      category: "PC portables",
      priceFrom: 485000,
      badge: "Recommandé PME",
      description: "Portable professionnel 15,6\" conçu pour la gestion financière, Excel avancé et Power BI en mobilité.",
      specs: { "Processeur": "Intel Core i5 (13e gén.)", "Mémoire / Stockage": "16 Go RAM · SSD 512 Go", "Garantie & Support": "1 an + support 48 h" },
      image: "/assets/prod-laptop.svg"
    },
    {
      id: "hp-pro-tower-290-g9",
      name: "HP Pro Tower 290 G9 + Écran 22\"",
      category: "Ordinateurs de bureau",
      priceFrom: 395000,
      badge: "Poste fixe",
      description: "Station de travail fiable pour comptabilité, accueil hôtelier, régies et secrétariats de mairies.",
      specs: { "Processeur": "Intel Core i5 · Win 11 Pro", "Mémoire / Stockage": "8 Go RAM · SSD 512 Go", "Écran inclus": "HP 21,5\" Full HD" },
      image: "/assets/prod-desktop.svg"
    },
    {
      id: "epson-ecotank-l3250",
      name: "Epson EcoTank L3250 — Multifonction Wi-Fi",
      category: "Imprimantes",
      priceFrom: 145000,
      badge: "Coût/page réduit",
      description: "Imprimante 3-en-1 à réservoirs d'encre haute capacité pour impressions quotidiennes sans rupture de cartouches.",
      specs: { "Fonctions": "Impression, scan, copie", "Connectivité": "USB + Wi-Fi Direct", "Autonomie": "4 500 p. noir / 7 500 coul." },
      image: "/assets/prod-printer-epson.svg"
    },
    {
      id: "hp-laserjet-pro-4003dw",
      name: "HP LaserJet Pro 4003dw — Réseau",
      category: "Imprimantes",
      priceFrom: 265000,
      badge: "Haute cadence",
      description: "Imprimante laser monochrome rapide (40 ppm) avec recto-verso automatique pour PME et administrations.",
      specs: { "Vitesse": "40 pages / min (A4)", "Fonctions": "Recto-verso · Ethernet/Wi-Fi", "Volume": "Jusqu'à 4 000 p. / mois" },
      image: "/assets/prod-printer-hp.svg"
    },
    {
      id: "kit-cameras-ip-pro",
      name: "Kit Vidéosurveillance IP PoE (4 Caméras)",
      category: "Caméras",
      priceFrom: 290000,
      badge: "Sécurité site",
      description: "Système complet NVR + 4 caméras HD vision nocturne pour boutiques, hôtels, entrepôts et mairies.",
      specs: { "Résolution": "Full HD 1080p · Nuit 30 m", "Stockage": "Enregistreur NVR 1 To", "Accès": "Consultation à distance" },
      image: "/assets/prod-camera.svg"
    },
    {
      id: "onduleur-apc-1200va",
      name: "Onduleur APC Back-UPS 1200 VA / 650 W",
      category: "Onduleurs",
      priceFrom: 98000,
      badge: "Continuité IT",
      description: "Protection contre les coupures et variations de tension pour sauvegarder vos postes et serveurs locaux.",
      specs: { "Capacité": "1200 VA / 650 W · AVR", "Prises": "6 prises protégées", "Autonomie": "20-35 min (1 PC + box)" },
      image: "/assets/prod-ups.svg"
    },
    {
      id: "pack-stockage-usb-pro",
      name: "Lot Clés USB 3.2 (64 Go) & Disque 1 To",
      category: "Clés USB et stockage",
      priceFrom: 45000,
      badge: "Sauvegarde",
      description: "Supports de transfert chiffrés et sauvegarde physique pour archives comptables et pièces justificatives.",
      specs: { "Capacités": "Clés 64/128 Go · HDD 1 To", "Interface": "USB 3.2 Gen 1", "Format": "Unité ou lot (×10)" },
      image: "/assets/prod-storage.svg"
    },
    {
      id: "hp-elitebook-840-g10",
      name: "HP EliteBook 840 G10 — Direction",
      category: "PC portables",
      priceFrom: 640000,
      badge: "Direction & DAF",
      description: "Ultrabook aluminium 14\" haute autonomie conçu pour les dirigeants, DAF et chefs de mission.",
      specs: { "Processeur": "Intel Core i7 (13e gén.)", "Mémoire / Stockage": "16 Go RAM · SSD 512 Go", "Garantie & Support": "1 an + support 48 h" },
      image: "/assets/prod-laptop.svg"
    },
    {
      id: "onduleur-eaton-1600va",
      name: "Onduleur Eaton 5E 1600 VA — Multi-postes",
      category: "Onduleurs",
      priceFrom: 135000,
      badge: "Zéro coupure",
      description: "Onduleur Line-Interactive haute capacité pour protéger simultanément 2 à 3 postes fixes et votre switch réseau.",
      specs: { "Capacité": "1600 VA / 900 W · AVR", "Prises": "6 prises protégées", "Usage": "Multi-postes + réseau" },
      image: "/assets/prod-ups.svg"
    }
  ];

  /* ------------------------------------------------------------------------
     1. En-tête sticky + menu mobile + UTM
     ------------------------------------------------------------------------ */
  const entete = document.getElementById("entete");
  const heroSection = document.querySelector(".hero");
  const onScroll = () => {
    if (!entete) return;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const pastHero = heroSection ? heroSection.getBoundingClientRect().bottom <= 160 : scrollTop > 40;
    entete.classList.toggle("scrolled", scrollTop > 40 || pastHero);
  };
  document.addEventListener("scroll", onScroll, { passive: true, capture: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", () => {
    onScroll();
    setTimeout(onScroll, 350);
    setTimeout(onScroll, 900);
  });
  window.addEventListener("hashchange", () => setTimeout(onScroll, 150));
  if (heroSection && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        entete?.classList.toggle("scrolled", !entry.isIntersecting || scrollTop > 40);
      });
    }, { threshold: [0, 0.5, 0.85] }).observe(heroSection);
  }
  onScroll();

  const menuMobile = document.getElementById("menu-mobile");
  if (menuMobile) {
    menuMobile.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => { menuMobile.open = false; });
    });
  }

  /* Recherche globale accessible dès l'en-tête */
  const globalSearchPanel = document.getElementById("global-search-panel");
  const globalSearchInput = document.getElementById("global-search-input");
  const globalSearchResults = document.getElementById("global-search-results");
  let siteServicesCache = [
    { title: "Calculateur de Pack IT Clef en Main", cat: "Simulateur", href: "#calculateur" },
    { title: "Audit Data & Dashboard (Excel / Power BI)", cat: "Service Data", href: "#service-audit-data" },
    { title: "Formation Collectivités & Régies", cat: "Formation B2G", href: "#service-formation-collectivites" },
    { title: "Atelier de démonstration sur site", cat: "Démonstration B2G", href: "#service-atelier-demo" },
    { title: "Fiches techniques & Programmes PDF", cat: "Documents B2G", href: "#espace-b2g" },
    { title: "Devis Express (5 champs, réponse <= 24 h)", cat: "Contact", href: "#contact" }
  ];

  const openGlobalSearch = () => {
    if (!globalSearchPanel) return;
    globalSearchPanel.hidden = false;
    renderGlobalSearch(globalSearchInput?.value || "");
    setTimeout(() => globalSearchInput?.focus(), 50);
  };
  document.getElementById("open-global-search")?.addEventListener("click", openGlobalSearch);
  document.getElementById("open-global-search-mobile")?.addEventListener("click", openGlobalSearch);
  document.getElementById("close-global-search")?.addEventListener("click", () => {
    if (globalSearchPanel) globalSearchPanel.hidden = true;
  });

  function renderGlobalSearch(raw) {
    if (!globalSearchResults) return;
    const q = raw.trim().toLowerCase();
    const prodHits = allProducts
      .filter((p) => !q || `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q))
      .slice(0, 6)
      .map((p) => ({
        title: p.name,
        cat: `${p.category} · ${formatFCFA(p.priceFrom)} FCFA HT`,
        href: `#produit-${p.id}`
      }));
    const servHits = siteServicesCache
      .filter((s) => !q || `${s.title} ${s.cat}`.toLowerCase().includes(q))
      .slice(0, 4);

    const hits = [...prodHits, ...servHits];
    if (!hits.length) {
      globalSearchResults.innerHTML = `<div class="search-result-item"><span>Aucun résultat pour « <strong>${q.replace(/</g, "&lt;")}</strong> ».</span><a class="btn btn-action btn-sm" href="#contact">Demander sur devis</a></div>`;
      return;
    }
    globalSearchResults.innerHTML = hits.map((h) => `
      <a class="search-result-item" href="${h.href}">
        <span><strong>${h.title}</strong></span>
        <span class="search-result-cat">${h.cat}</span>
      </a>`).join("");

    globalSearchResults.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        if (globalSearchPanel) globalSearchPanel.hidden = true;
      });
    });
  }

  globalSearchInput?.addEventListener("input", () => {
    const q = globalSearchInput.value.trim();
    renderGlobalSearch(q);
    if (q.length >= 3) {
      clearTimeout(globalSearchInput._t);
      globalSearchInput._t = setTimeout(() => trackEvent("global_search", q), 600);
    }
  });

  const params = new URLSearchParams(window.location.search);
  const setVal = (id, val) => { const el = document.getElementById(id); if (el && val) el.value = val; };
  setVal("field-utm", params.get("utm_source") || (document.referrer ? new URL(document.referrer).hostname : "direct"));
  setVal("field-utm-medium", params.get("utm_medium") || "");
  setVal("field-utm-campaign", params.get("utm_campaign") || "");
  setVal("field-referrer", document.referrer || "direct");

  const getDeviceInfo = () => {
    const w = window.innerWidth;
    const type = w <= 768 ? "mobile" : (w <= 1060 ? "tablette" : "desktop");
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const net = conn ? `${conn.effectiveType || "inconnu"} (${conn.downlink || "?"} Mbps)` : "inconnu";
    const navEntry = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null;
    const loadMs = navEntry ? Math.round(navEntry.domContentLoadedEventEnd) : 0;
    return { type, lang: navigator.language || "fr", net, loadMs, width: w };
  };
  const deviceInfo = getDeviceInfo();
  setVal("field-device", `${deviceInfo.type} (${deviceInfo.width}px) | ${deviceInfo.lang} | Réseau=${deviceInfo.net} | Load=${deviceInfo.loadMs}ms`);

  /* ------------------------------------------------------------------------
     2. Carte Glassmorphic du Hero (interactive)
     ------------------------------------------------------------------------ */
  const glassResult = document.getElementById("glass-result");
  const glassButtons = document.querySelectorAll("[data-glass-mode]");
  const GLASS_VIEWS = {
    marge: `
      <div class="glass-kpi-row">
        <span class="glass-kpi-val">18,4 %</span>
        <span class="glass-kpi-delta">+2,1 pts / mois</span>
      </div>
      <svg viewBox="0 0 300 54" width="300" height="54" role="img" aria-label="Courbe de marge nette en hausse">
        <path d="M0 44 L30 40 L60 45 L90 36 L120 38 L150 28 L180 31 L210 22 L240 24 L270 14 L296 8 L296 54 L0 54Z" fill="#10B981" fill-opacity="0.22"/>
        <path d="M0 44 L30 40 L60 45 L90 36 L120 38 L150 28 L180 31 L210 22 L240 24 L270 14 L296 8" fill="none" stroke="#6EE7B7" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="296" cy="8" r="3.5" fill="#FFFFFF" stroke="#10B981" stroke-width="2"/>
      </svg>
      <div class="glass-mini-stats">
        <div><b>42,6 M</b><span>CA FCFA (exemple)</span></div>
        <div><b>96 %</b><span>Parc actif</span></div>
        <div><b>3</b><span>Tickets ouverts</span></div>
      </div>`,
    pack: `
      <div class="glass-kpi-row">
        <span class="glass-kpi-val">1 743 000 <small style="font-size:.8rem">FCFA</small></span>
        <span class="glass-kpi-delta">Devis &le; 24 h</span>
      </div>
      <p style="font-size:.9rem;color:#E2E8F0">Exemple Pack PME : 3 PC ProBook + 1 Epson EcoTank L3250 + 1 Onduleur APC + Support 48 h.</p>
      <div class="glass-mini-stats">
        <div><b>3 PC</b><span>HP ProBook</span></div>
        <div><b>1 Imp.</b><span>Epson / HP</span></div>
        <div><b>48 h</b><span>Support inclus</span></div>
      </div>`,
    b2g: `
      <div class="glass-kpi-row">
        <span class="glass-kpi-val">+24 %</span>
        <span class="glass-kpi-delta">Recouvrement suivi</span>
      </div>
      <p style="font-size:.9rem;color:#E2E8F0">Atelier sur site (&lt; 50 km) pour mairies et régies : lecture chronométrée du tableau de recettes locales en 5 s.</p>
      <div class="glass-mini-stats">
        <div><b>&lt; 50 km</b><span>Zone démo</span></div>
        <div><b>PDF</b><span>Fiches incluses</span></div>
        <div><b>5 s</b><span>Indicateurs clés</span></div>
      </div>`
  };

  glassButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      glassButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mode = btn.getAttribute("data-glass-mode");
      if (glassResult && GLASS_VIEWS[mode]) {
        glassResult.innerHTML = GLASS_VIEWS[mode];
        glassResult.classList.remove("swap-anim");
        void glassResult.offsetWidth;
        glassResult.classList.add("swap-anim");
      }
    });
  });

  const glassQuickForm = document.getElementById("glass-quick-form");
  const glassInput = document.getElementById("glass-input");
  if (glassQuickForm && glassInput) {
    glassQuickForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = glassInput.value.trim();
      const besoin = q || "Simulation rapide depuis l'accueil";
      prefillQuote({
        need: q.toLowerCase().includes("mairie") || q.toLowerCase().includes("atelier") ? "Atelier démo B2G / Collectivité" : "Pack IT / Matériel HP & Epson",
        tag: q.toLowerCase().includes("mairie") ? "#Collectivité" : "#PME",
        summary: `Demande rapide : « ${besoin} »`
      });
      glassInput.value = "";
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     3. Modale Démonstration 20 secondes (cut toutes les 2 s, sans son auto)
     ------------------------------------------------------------------------ */
  const modalDemo = document.getElementById("modal-demo");
  const btnDemo = document.getElementById("btn-demo-video");
  const closeDemo = document.getElementById("close-demo");
  const replayDemo = document.getElementById("replay-demo");
  const demoToCalc = document.getElementById("demo-to-calc");
  const demoTimer = document.getElementById("demo-timer");
  const demoVisual = document.getElementById("demo-visual");
  const demoSubtitle = document.getElementById("demo-subtitle");
  const demoBar = document.getElementById("demo-bar");

  const DEMO_CUTS = [
    { t: 0, title: "1. Zéro panne informatique au démarrage", sub: "00–04 s : PC HP ProBook et imprimantes Epson/HP livrés, configurés et protégés par onduleurs." },
    { t: 4, title: "2. Vos chiffres lisibles en 5 secondes", sub: "04–08 s : Chaque matin, votre marge nette et vos recettes apparaissent sur un écran clair." },
    { t: 8, title: "3. Imprimantes HP & Epson haute cadence", sub: "08–12 s : Jusqu'à 40 pages/minute sans rupture d'encre grâce aux packs réassort 24 h." },
    { t: 12, title: "4. Formation des équipes & collectivités", sub: "12–16 s : Vos agents maîtrisent Excel, Power BI et la traçabilité des encaissements." },
    { t: 16, title: "5. Support garanti sous 48 h & Devis 24 h", sub: "16–20 s : Décrivez votre besoin en 5 champs et recevez votre devis en FCFA HT sous 24 h." }
  ];

  let demoInterval = null;
  let demoSec = 0;

  const stopDemo = () => {
    if (demoInterval) {
      clearInterval(demoInterval);
      demoInterval = null;
    }
  };

  const renderDemoStep = (sec) => {
    const cut = [...DEMO_CUTS].reverse().find((c) => sec >= c.t) || DEMO_CUTS[0];
    if (demoTimer) demoTimer.textContent = `${String(sec).padStart(2, "0")} s / 20 s`;
    if (demoVisual) demoVisual.textContent = cut.title;
    if (demoSubtitle) demoSubtitle.textContent = cut.sub;
    if (demoBar) demoBar.style.width = `${(sec / 20) * 100}%`;
  };

  const startDemo = () => {
    stopDemo();
    demoSec = 0;
    renderDemoStep(0);
    demoInterval = setInterval(() => {
      demoSec += 1;
      if (demoSec > 20) {
        stopDemo();
        return;
      }
      renderDemoStep(demoSec);
    }, 1000);
  };

  if (btnDemo && modalDemo) {
    btnDemo.addEventListener("click", () => {
      modalDemo.hidden = false;
      startDemo();
    });
  }
  closeDemo?.addEventListener("click", () => {
    stopDemo();
    modalDemo.hidden = true;
  });
  replayDemo?.addEventListener("click", startDemo);
  demoToCalc?.addEventListener("click", () => {
    stopDemo();
    modalDemo.hidden = true;
  });

  /* Modale Mentions légales */
  const modalMentions = document.getElementById("modal-mentions");
  document.getElementById("open-mentions")?.addEventListener("click", (e) => {
    e.preventDefault();
    if (modalMentions) modalMentions.hidden = false;
  });
  document.getElementById("close-mentions")?.addEventListener("click", () => {
    if (modalMentions) modalMentions.hidden = true;
  });
  [modalDemo, modalMentions].forEach((m) => {
    m?.addEventListener("click", (e) => {
      if (e.target === m) {
        stopDemo();
        m.hidden = true;
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Calculateur de Pack IT (temps réel sans rechargement)
     ------------------------------------------------------------------------ */
  const pcTypeEl = document.getElementById("calc-pc-type");
  const pcQtyEl = document.getElementById("calc-pc-qty");
  const printerEl = document.getElementById("calc-printer");
  const upsQtyEl = document.getElementById("calc-ups-qty");
  const supportEl = document.getElementById("calc-support");
  const installEl = document.getElementById("calc-install");
  const calcTotalVal = document.getElementById("calc-total-val");
  const calcBreakdown = document.getElementById("calc-breakdown");
  const btnCalcDevis = document.getElementById("btn-calc-devis");
  const btnCalcWa = document.getElementById("btn-calc-wa");

  let lastPackSummary = "";
  let lastPackTotal = 0;

  const updateCalculator = () => {
    if (!pcTypeEl || !pcQtyEl || !printerEl || !upsQtyEl) return;

    const pcUnit = Number(pcTypeEl.value);
    const pcLabel = pcTypeEl.selectedOptions[0]?.dataset.label || "PC";
    const pcQty = Number(pcQtyEl.value);
    const pcTotal = pcUnit * pcQty;

    const printerUnit = Number(printerEl.value);
    const printerLabel = printerEl.selectedOptions[0]?.dataset.label || "Imprimante";

    const upsQty = Number(upsQtyEl.value);
    const upsTotal = upsQty * calcUpsUnit;

    const supportCost = supportEl?.checked ? calcSupportUnit : 0;
    const rawTotal = pcTotal + printerUnit + upsTotal + supportCost;
    const pct = (activePromo && activePromo.discountPct > 0) ? Number(activePromo.discountPct) : 0;
    const total = pct > 0 ? Math.round(rawTotal * (1 - pct / 100)) : rawTotal;
    lastPackTotal = total;

    const promoBadge = document.getElementById("calc-promo-badge");
    if (promoBadge) {
      if (activePromo) {
        promoBadge.textContent = `Code ${activePromo.code} appliqué (${activePromo.perkLabel}) · au lieu de ${formatFCFA(rawTotal)} FCFA`;
        promoBadge.hidden = false;
      } else {
        promoBadge.hidden = true;
      }
    }

    const lines = [
      { label: `${pcQty} × ${pcLabel}`, price: `${formatFCFA(pcTotal)} FCFA` }
    ];
    if (printerUnit > 0) {
      lines.push({ label: `1 × ${printerLabel}`, price: `${formatFCFA(printerUnit)} FCFA` });
    }
    if (upsQty > 0) {
      lines.push({ label: `${upsQty} × Onduleur APC 1200 VA`, price: `${formatFCFA(upsTotal)} FCFA` });
    }
    if (supportCost > 0) {
      lines.push({ label: "Contrat Support préventif ≤ 48 h (1 an)", price: `${formatFCFA(supportCost)} FCFA` });
    }
    if (installEl?.checked) {
      lines.push({ label: "Livraison & mise en service sur site", price: "Incluse" });
    }
    if (pct > 0) {
      lines.push({ label: `Avantage code ${activePromo.code} (-${pct} %)`, price: `-${formatFCFA(rawTotal - total)} FCFA` });
    }

    if (calcTotalVal) calcTotalVal.textContent = formatFCFA(total);
    if (calcBreakdown) {
      calcBreakdown.innerHTML = lines
        .map((l) => `<li><span>${l.label}</span><strong>${l.price}</strong></li>`)
        .join("");
    }

    lastPackSummary = lines.map((l) => `${l.label} (${l.price})`).join(" + ") + ` — Total indicatif : ${formatFCFA(total)} FCFA HT` + (activePromo ? ` [Code: ${activePromo.code}]` : "");

    if (btnCalcWa) {
      const msg = encodeURIComponent(`Bonjour TIYAB Insight, je souhaite commander ce Pack IT : ${lastPackSummary}`);
      btnCalcWa.href = `${WA_BASE}?text=${msg}`;
    }
  };

  [pcTypeEl, pcQtyEl, printerEl, upsQtyEl, supportEl, installEl].forEach((el) => {
    el?.addEventListener("change", updateCalculator);
  });
  updateCalculator();

  btnCalcDevis?.addEventListener("click", () => {
    let budget = "500 000 – 1 500 000 FCFA HT";
    if (lastPackTotal < 500000) budget = "< 500 000 FCFA HT";
    else if (lastPackTotal > 5000000) budget = "> 5 000 000 FCFA HT";
    else if (lastPackTotal > 1500000) budget = "1 500 000 – 5 000 000 FCFA HT";

    prefillQuote({
      need: "Pack IT / Matériel HP & Epson",
      budget,
      tag: "#PME",
      summary: `Pack IT simulé (${formatFCFA(lastPackTotal)} FCFA HT) : ${lastPackSummary}`
    });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  });

  /* ------------------------------------------------------------------------
     5. Boutique IT Filtrable (data/products.json + fallback local)
     ------------------------------------------------------------------------ */
  const produitsGrid = document.getElementById("produits-grid");
  const filterBtns = document.querySelectorAll("[data-filter]");
  let allProducts = FALLBACK_PRODUCTS;

  const showSiteToast = (msg) => {
    let toast = document.getElementById("site-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "site-toast";
      toast.className = "site-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { toast.hidden = true; }, 3000);
  };

  const buildDirectUrl = (key, id) => {
    const u = new URL(window.location.href);
    u.search = `?${key}=${encodeURIComponent(id)}`;
    u.hash = key === "produit" ? `#produit-${id}` : `#service-${id}`;
    return u.toString();
  };

  const copyDirectLink = (key, id, label) => {
    const url = buildDirectUrl(key, id);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => showSiteToast(`Lien direct copié (${label})`));
    } else {
      showSiteToast(url);
    }
  };

  const boutiqueSearch = document.getElementById("boutique-search");
  let activeCategory = "Tous";
  let searchDebounce = null;

  /* Normalise les caractéristiques : accepte l'ancien format objet et le nouveau format liste. */
  const specPairs = (specs) =>
    Array.isArray(specs)
      ? specs.map((s) => [s.label, (s.value ?? "")])
      : Object.entries(specs || {});

  const renderProducts = (category = activeCategory, query = (boutiqueSearch?.value || "")) => {
    if (!produitsGrid) return;
    activeCategory = category;
    const q = query.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      const catOk = category === "Tous" || p.category === category;
      if (!catOk) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.category} ${p.description} ${specPairs(p.specs).map(([, v]) => v).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    if (list.length === 0) {
      produitsGrid.innerHTML = `<div style="grid-column:1/-1;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;padding:24px;text-align:center"><p style="color:#475569;margin-bottom:12px">Aucun équipement trouvé pour « <strong>${q.replace(/</g, "&lt;")}</strong> » dans notre catalogue affiché.</p><a class="btn btn-action btn-sm" href="#contact">Demander cet équipement sur devis</a></div>`;
      return;
    }

    produitsGrid.innerHTML = list.map((p) => {
      const specsHtml = specPairs(p.specs)
        .map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`)
        .join("");
      const waMsg = encodeURIComponent(`Bonjour TIYAB Insight, je souhaite commander / obtenir des infos sur : ${p.name} (${formatFCFA(p.priceFrom)} FCFA HT).`);

      return `
        <article class="produit-card" id="produit-${p.id}">
          <div class="produit-media">
            <img src="${p.image}" alt="${p.name}" loading="lazy" width="400" height="240">
            ${p.badge ? `<span class="produit-badge">${p.badge}</span>` : ""}
            <button class="produit-share" type="button" data-share-product="${p.id}" data-share-name="${p.name.replace(/"/g, "&quot;")}" title="Copier le lien direct vers ce produit">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
              Lien
            </button>
          </div>
          <div class="produit-body">
            <span class="produit-cat">${p.category}</span>
            <h3>${p.name}</h3>
            <p class="produit-desc">${p.description}</p>
            <table class="produit-specs" aria-label="Fiche technique ${p.name}">
              <tbody>${specsHtml}</tbody>
            </table>
          </div>
          <div class="produit-footer">
            <div class="produit-prix">
              <span>Tarif</span>
              <strong>${formatFCFA(p.priceFrom)} FCFA HT</strong>
            </div>
            <div class="produit-actions">
              <button class="btn btn-action" type="button" data-quote-product="${p.name.replace(/"/g, "&quot;")}" data-quote-price="${p.priceFrom}">Demander un devis</button>
              <a class="btn btn-contour" href="${WA_BASE}?text=${waMsg}" target="_blank" rel="noopener">WhatsApp</a>
            </div>
          </div>
        </article>`;
    }).join("");

    produitsGrid.querySelectorAll("[data-share-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyDirectLink("produit", btn.getAttribute("data-share-product"), btn.getAttribute("data-share-name"));
      });
    });

    produitsGrid.querySelectorAll("[data-quote-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-quote-product");
        const price = Number(btn.getAttribute("data-quote-price"));
        trackEvent("quote_click", name);
        prefillQuote({
          need: "Pack IT / Matériel HP & Epson",
          budget: price < 500000 ? "< 500 000 FCFA HT" : "500 000 – 1 500 000 FCFA HT",
          tag: "#PME",
          summary: `Produit sélectionné : ${name} (${formatFCFA(price)} FCFA HT)`
        });
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    produitsGrid.querySelectorAll(".produit-actions a").forEach((waLink) => {
      waLink.addEventListener("click", () => {
        const title = waLink.closest(".produit-card")?.querySelector("h3")?.textContent || "Produit";
        trackEvent("whatsapp_click", title);
      });
    });

    observeReveals(produitsGrid.querySelectorAll(".produit-card"));
  };

  boutiqueSearch?.addEventListener("input", () => {
    const q = boutiqueSearch.value.trim();
    renderProducts(activeCategory, q);
    clearTimeout(searchDebounce);
    if (q.length >= 3) {
      searchDebounce = setTimeout(() => {
        const matches = allProducts.filter((p) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q.toLowerCase()));
        trackEvent(matches.length === 0 ? "search_empty" : "search", q);
      }, 600);
    }
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cat = btn.getAttribute("data-filter");
      trackEvent("filter_category", cat);
      renderProducts(cat);
    });
  });

  document.querySelectorAll("[data-quick-search]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const term = btn.getAttribute("data-quick-search") || "";
      if (boutiqueSearch) {
        boutiqueSearch.value = term;
        filterBtns.forEach((b) => b.classList.toggle("active", b.getAttribute("data-filter") === "Tous"));
        renderProducts("Tous", term);
        trackEvent("quick_search", term);
      }
    });
  });

  fetch("data/products.json?v=" + Date.now())
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && Array.isArray(data.products) && data.products.length > 0) {
        allProducts = data.products;
      }
      renderProducts("Tous");
      handleDeepLink();
    })
    .catch(() => {
      renderProducts("Tous");
      handleDeepLink();
    });

  /* 5b. Hydratation dynamique des contenus éditables (data/site-content.json) */
  const applySiteContent = (cfg) => {
    if (!cfg) return;
    if (cfg.seo) {
      if (cfg.seo.title) document.title = cfg.seo.title;
      const md = document.getElementById("meta-description");
      const mk = document.getElementById("meta-keywords");
      if (md && cfg.seo.description) md.setAttribute("content", cfg.seo.description);
      if (mk && cfg.seo.keywords) mk.setAttribute("content", cfg.seo.keywords);
    }

    if (cfg.analytics) {
      loadCookielessCloudflare(cfg.analytics);
      if (localStorage.getItem("tiyab_consent") === "accepted") {
        initExternalAnalytics(cfg.analytics);
      }
    }
    window.__tiyabAnalyticsCfg = cfg.analytics || null;

    if (cfg.sections) {
      const s = cfg.sections;
      const setTxt = (id, v) => { const el = document.getElementById(id); if (el && v) el.textContent = v; };
      setTxt("profiles-kicker", s.profilesKicker);
      setTxt("t-profils", s.profilesTitle);
      setTxt("profiles-intro", s.profilesIntro);
      setTxt("it-kicker", s.itKicker);
      setTxt("t-offres-it", s.itTitle);
      setTxt("it-intro", s.itIntro);
      setTxt("data-kicker", s.dataKicker);
      setTxt("t-data", s.dataTitle);
      setTxt("data-intro", s.dataIntro);
      setTxt("method-kicker", s.methodKicker);
      setTxt("t-methode", s.methodTitle);
      setTxt("contact-kicker", s.contactKicker);
      setTxt("t-contact", s.contactTitle);
      setTxt("contact-intro", s.contactIntro);
      setTxt("footer-desc", s.footerText);
    }

    if (Array.isArray(cfg.personas)) {
      const pg = document.getElementById("personas-grid");
      if (pg && cfg.personas.length >= 3) {
        const hrefs = ["#calculateur", "#espace-b2g", "#contact"];
        pg.innerHTML = cfg.personas.map((p, idx) => `
          <article class="profil reveal is-visible">
            <span class="pour">${p.badge}</span>
            <h3>${p.title}</h3>
            <p>${p.description}</p>
            <a class="btn btn-contour btn-sm" href="${hrefs[idx] || "#contact"}"${idx === 2 ? ' data-prefill-need="Formation & Bailleurs" data-prefill-tag="#Bailleur"' : ""}>
              <span>${p.cta.replace(/\s*→\s*$/, "")}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            </a>
          </article>`).join("");
      }
    }

    if (Array.isArray(cfg.methodSteps)) {
      const ms = document.getElementById("method-steps");
      if (ms && cfg.methodSteps.length) {
        ms.innerHTML = cfg.methodSteps.map((st) => `
          <li class="reveal is-visible">
            <b>${st.title}</b>
            <span class="delai">${st.delay}</span>
            <p>${st.description}</p>
          </li>`).join("");
      }
    }

    if (cfg.hero) {
      const k = document.getElementById("hero-kicker");
      const t1 = document.getElementById("hero-title-1");
      const t2 = document.getElementById("hero-title-2");
      const sub = document.getElementById("hero-subtitle");
      if (k && cfg.hero.kicker) k.textContent = cfg.hero.kicker;
      if (t1 && cfg.hero.titleLine1) t1.textContent = cfg.hero.titleLine1;
      if (t2 && cfg.hero.titleLine2) t2.textContent = cfg.hero.titleLine2;
      if (sub && cfg.hero.subtitle) sub.textContent = cfg.hero.subtitle;
    }

    if (cfg.calculator) {
      const c = cfg.calculator;
      if (typeof c.upsPrice === "number") calcUpsUnit = c.upsPrice;
      if (typeof c.supportPrice === "number") calcSupportUnit = c.supportPrice;
      if (pcTypeEl && pcTypeEl.options.length >= 2) {
        pcTypeEl.options[0].value = String(c.laptopPrice || 485000);
        pcTypeEl.options[0].dataset.label = c.laptopLabel || "PC Portable HP ProBook";
        pcTypeEl.options[0].textContent = `${pcTypeEl.options[0].dataset.label} (${formatFCFA(pcTypeEl.options[0].value)} FCFA)`;
        pcTypeEl.options[1].value = String(c.desktopPrice || 395000);
        pcTypeEl.options[1].dataset.label = c.desktopLabel || "PC Bureau HP Pro Tower + Écran";
        pcTypeEl.options[1].textContent = `${pcTypeEl.options[1].dataset.label} (${formatFCFA(pcTypeEl.options[1].value)} FCFA)`;
      }
      if (printerEl && printerEl.options.length >= 2) {
        printerEl.options[0].value = String(c.epsonPrice || 145000);
        printerEl.options[0].dataset.label = c.epsonLabel || "Epson EcoTank L3250";
        printerEl.options[0].textContent = `${printerEl.options[0].dataset.label} (${formatFCFA(printerEl.options[0].value)} FCFA)`;
        printerEl.options[1].value = String(c.hpPrinterPrice || 265000);
        printerEl.options[1].dataset.label = c.hpPrinterLabel || "HP LaserJet Pro 4003dw";
        printerEl.options[1].textContent = `${printerEl.options[1].dataset.label} (${formatFCFA(printerEl.options[1].value)} FCFA)`;
      }
      if (upsQtyEl && upsQtyEl.options.length >= 4) {
        [1, 3, 5].forEach((qty, idx) => {
          upsQtyEl.options[idx + 1].textContent = `${qty} onduleur${qty > 1 ? "s" : ""} (${formatFCFA(qty * calcUpsUnit)} FCFA)`;
        });
      }
      updateCalculator();
    }

    if (Array.isArray(cfg.dataOffers)) {
      const list = document.getElementById("offres-data-list");
      if (list) {
        list.innerHTML = cfg.dataOffers.map((o, idx) => {
          const sid = o.id || `offre-${idx + 1}`;
          const priceLabel = (o.priceText || "").replace(/à partir de/gi, "").trim();
          return `
            <li id="service-${sid}">
              <b>${o.title} <button class="service-link-btn" type="button" data-share-service="${sid}" data-share-name="${o.title.replace(/"/g, "&quot;")}" title="Copier le lien direct"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true" style="vertical-align:-1px;margin-right:3px"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>Lien</button></b>
              <span class="prix">${priceLabel}${o.priceBadge ? ` <span class="badge-statut">${o.priceBadge}</span>` : ""}</span>
              <p>${o.description}</p>
            </li>`;
        }).join("");
        list.querySelectorAll("[data-share-service]").forEach((btn) => {
          btn.addEventListener("click", () => {
            copyDirectLink("service", btn.getAttribute("data-share-service"), btn.getAttribute("data-share-name"));
          });
        });
      }
    }

    if (cfg.dashboards) {
      if (cfg.dashboards.pme) DASH_MODES.pme = cfg.dashboards.pme;
      if (cfg.dashboards.b2g) DASH_MODES.b2g = cfg.dashboards.b2g;
      const activeDash = document.querySelector("[data-dash].active")?.getAttribute("data-dash") || "pme";
      const d = DASH_MODES[activeDash];
      if (d) {
        if (dashLabel) dashLabel.textContent = d.label;
        if (dashVal) dashVal.textContent = d.val;
        if (dashDelta) dashDelta.textContent = d.delta;
        if (dashMinis) dashMinis.innerHTML = d.minis.map((m) => `<div><b>${m.b}</b><span>${m.span}</span></div>`).join("");
      }
    }

    if (Array.isArray(cfg.docs)) {
      const docsList = document.getElementById("b2g-docs-list");
      if (docsList) {
        docsList.innerHTML = cfg.docs.map((doc) => `
          <li>
            <a href="${doc.url}" download>
              <span style="display:inline-flex;align-items:center;gap:8px">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1E3A5F" stroke-width="2" aria-hidden="true" style="flex-shrink:0"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3"/></svg>
                <span>${doc.title}</span>
              </span>
              <span class="doc-meta">${doc.meta}</span>
            </a>
          </li>`).join("");
      }
    }

    if (cfg.caseStudy) {
      const ck = document.getElementById("cas-kicker");
      const cb = document.getElementById("cas-badge");
      const ct = document.getElementById("t-cas");
      const cd = document.getElementById("cas-desc");
      const cm = document.getElementById("cas-metrics");
      if (ck) ck.textContent = cfg.caseStudy.kicker || "";
      if (cb) {
        cb.textContent = cfg.caseStudy.statusBadge || "";
        cb.style.display = cfg.caseStudy.statusBadge ? "inline-block" : "none";
      }
      if (ct && cfg.caseStudy.title) ct.textContent = cfg.caseStudy.title;
      if (cd && cfg.caseStudy.description) cd.textContent = cfg.caseStudy.description;
      if (cm && Array.isArray(cfg.caseStudy.metrics)) {
        cm.innerHTML = cfg.caseStudy.metrics.map((m) => `<div><b>${m.value}</b><span>${m.label}</span></div>`).join("");
      }
    }

    if (cfg.contact) {
      const c = cfg.contact;
      if (c.whatsappNumber) WA_BASE = `https://wa.me/${c.whatsappNumber.replace(/\D/g, "")}`;
      const canaux = document.getElementById("contact-canaux");
      if (canaux) {
        const telHref = (c.phone || "").replace(/\s+/g, "");
        canaux.innerHTML = `
          <li><span class="lib">Téléphone</span><span class="val"><a class="btn btn-contour btn-sm" href="tel:${telHref}">${c.phone}</a></span></li>
          <li><span class="lib">WhatsApp</span><span class="val"><a class="btn btn-action btn-sm" href="${WA_BASE}" target="_blank" rel="noopener">Discuter sur WhatsApp</a></span></li>
          <li><span class="lib">E-mail</span><span class="val"><a href="mailto:${c.email}">${c.email}</a></span></li>
          <li><span class="lib">Siège</span><span class="val">${c.location}</span></li>`;
      }
      const social = document.getElementById("footer-social");
      if (social) {
        social.innerHTML = `
          <li><a href="${c.linkedin}" target="_blank" rel="noopener">LinkedIn TIYAB Insight</a></li>
          <li><a href="${c.tiktok}" target="_blank" rel="noopener">TikTok @tiyabin</a></li>
          <li><a href="${c.facebook}" target="_blank" rel="noopener">Facebook</a></li>
          <li><a href="${WA_BASE}" target="_blank" rel="noopener">WhatsApp (${c.phone})</a></li>`;
      }
    }

    if (Array.isArray(cfg.salesReps)) {
      salesReps = cfg.salesReps;
      const cur = (document.getElementById("f-promo")?.value || params.get("promo") || params.get("ref") || sessionStorage.getItem("tiyab_promo") || "").trim();
      if (cur) applyPromoCode(cur, true);
    }
  };

  fetch("data/site-content.json?v=" + Date.now())
    .then((r) => (r.ok ? r.json() : null))
    .then((cfg) => applySiteContent(cfg))
    .catch(() => {});

  /* ------------------------------------------------------------------------
     6. Toggle Tableau de Bord 5s (PME vs Collectivité B2G)
     ------------------------------------------------------------------------ */
  const dashButtons = document.querySelectorAll("[data-dash]");
  const dashLabel = document.getElementById("dash-label");
  const dashVal = document.getElementById("dash-val");
  const dashDelta = document.getElementById("dash-delta");
  const dashMinis = document.getElementById("dash-minis");

  const DASH_MODES = {
    pme: {
      label: "Marge nette du mois · Exemple PME",
      val: "18,4 %",
      delta: "+2,1 pts par rapport au mois précédent",
      minis: [
        { b: "42,6 M", span: "CA FCFA (exemple)" },
        { b: "96 %", span: "Parc actif" },
        { b: "3", span: "Tickets ouverts" }
      ]
    },
    b2g: {
      label: "Recouvrement recettes · Exemple Collectivité",
      val: "84,2 %",
      delta: "+14,5 pts après déploiement & formation",
      minis: [
        { b: "18,9 M", span: "Recettes suivies" },
        { b: "12", span: "Agents formés" },
        { b: "5 s", span: "Lecture synthèse" }
      ]
    }
  };

  dashButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      dashButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const d = DASH_MODES[btn.getAttribute("data-dash")];
      if (!d) return;
      if (dashLabel) dashLabel.textContent = d.label;
      if (dashVal) dashVal.textContent = d.val;
      if (dashDelta) dashDelta.textContent = d.delta;
      if (dashMinis) {
        dashMinis.innerHTML = d.minis.map((m) => `<div><b>${m.b}</b><span>${m.span}</span></div>`).join("");
      }
      const card = document.querySelector(".dashboard-card");
      if (card) {
        card.classList.remove("swap-anim");
        void card.offsetWidth;
        card.classList.add("swap-anim");
      }
      trackEvent("dashboard_toggle", btn.getAttribute("data-dash"));
    });
  });

  /* ------------------------------------------------------------------------
     7. Réservation d'atelier B2G & Liens de pré-remplissage
     ------------------------------------------------------------------------ */
  const b2gForm = document.getElementById("b2g-booking-form");
  b2gForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const org = document.getElementById("b2g-org")?.value.trim() || "";
    const date = document.getElementById("b2g-date")?.value || "";
    const agents = document.getElementById("b2g-agents")?.value || "12";

    const nomInput = document.getElementById("f-nom");
    if (nomInput && org) nomInput.value = org;

    prefillQuote({
      need: "Atelier démo B2G / Collectivité",
      zone: "< 50 km (Lomé & Grand Lomé)",
      tag: "#Collectivité",
      summary: `Réservation atelier B2G : ${org} · Date souhaitée : ${date} · Effectif : ${agents} agents`
    });
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll("[data-prefill-need]").forEach((el) => {
    el.addEventListener("click", () => {
      prefillQuote({
        need: el.getAttribute("data-prefill-need"),
        tag: el.getAttribute("data-prefill-tag") || "#PME",
        summary: `Parcours sélectionné : ${el.getAttribute("data-prefill-need")}`
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Formulaire Devis Express (Validation, Anti-spam, Trello & Aide WhatsApp)
     ------------------------------------------------------------------------ */
  const devisForm = document.getElementById("devis-form");
  const prefillBox = document.getElementById("devis-prefill");
  const prefillText = document.getElementById("devis-prefill-text");
  const clearPrefillBtn = document.getElementById("clear-prefill");
  const fieldSubject = document.getElementById("field-subject");
  const fieldDetails = document.getElementById("field-details");
  const fieldContexte = document.getElementById("field-contexte");
  const besoinSelect = document.getElementById("f-besoin");
  const budgetSelect = document.getElementById("f-budget");
  const zoneSelect = document.getElementById("f-zone");
  const formAccuse = document.getElementById("form-accuse");
  const accuseResume = document.getElementById("accuse-resume");
  const accuseWaLink = document.getElementById("accuse-wa-link");
  const btnNewDevis = document.getElementById("btn-new-devis");
  const formErrorBox = document.getElementById("form-error");
  const captchaLabel = document.getElementById("captcha-label");
  const captchaInput = document.getElementById("f-captcha");
  const btnAssistWa = document.getElementById("btn-assist-wa");

  const pageOpenedAt = Date.now();
  let lastSubmitAt = 0;
  let captchaA = 2 + Math.floor(Math.random() * 5);
  let captchaB = 1 + Math.floor(Math.random() * 5);

  function refreshCaptcha() {
    captchaA = 2 + Math.floor(Math.random() * 5);
    captchaB = 1 + Math.floor(Math.random() * 5);
    if (captchaLabel) captchaLabel.textContent = `Vérification anti-spam : Combien font ${captchaA} + ${captchaB} ? *`;
    if (captchaInput) captchaInput.value = "";
  }
  refreshCaptcha();

  const promoInput = document.getElementById("f-promo");
  const promoFeedback = document.getElementById("promo-feedback");
  const fieldPromo = document.getElementById("field-promo");
  const fieldRepName = document.getElementById("field-rep-name");

  function applyPromoCode(rawCode, fromUrl) {
    const clean = (rawCode || "").trim().toUpperCase();
    const rep = salesReps.find((r) => r.active !== false && String(r.code).toUpperCase() === clean);
    activePromo = rep || null;
    if (promoInput && fromUrl && clean) promoInput.value = clean;
    if (fieldPromo) fieldPromo.value = rep ? rep.code : clean;
    if (fieldRepName) fieldRepName.value = rep ? rep.name : "";
    if (rep) sessionStorage.setItem("tiyab_promo", rep.code);

    if (promoFeedback) {
      if (rep) {
        promoFeedback.textContent = `Avantage activé : ${rep.perkLabel} (Conseiller : ${rep.name})`;
        promoFeedback.style.color = "#047857";
        promoFeedback.hidden = false;
      } else if (clean.length >= 3) {
        promoFeedback.textContent = "Code non reconnu (vous pouvez continuer sans code).";
        promoFeedback.style.color = "#475569";
        promoFeedback.hidden = false;
      } else {
        promoFeedback.hidden = true;
      }
    }
    updateCalculator();
    updateTrelloSubject();
    updateAssistWaLink();
  }

  promoInput?.addEventListener("input", () => applyPromoCode(promoInput.value, false));
  const initialPromo = params.get("promo") || params.get("ref") || sessionStorage.getItem("tiyab_promo") || "";
  if (initialPromo) applyPromoCode(initialPromo, true);

  function updateTrelloSubject(customTag) {
    const nom = document.getElementById("f-nom")?.value.trim() || "Nouveau prospect";
    const selectedOpt = besoinSelect?.selectedOptions[0];
    const tag = customTag || selectedOpt?.dataset.tag || "#PME";
    const promoTag = activePromo ? ` #${activePromo.code}` : "";
    if (fieldSubject) {
      fieldSubject.value = `Devis TIYAB — ${nom} ${tag}${promoTag}`;
    }
  }

  function updateAssistWaLink() {
    if (!btnAssistWa) return;
    const nom = document.getElementById("f-nom")?.value.trim() || "";
    const need = besoinSelect?.value || "";
    const details = fieldDetails?.value || "";
    const msg = encodeURIComponent(
      `Bonjour TIYAB Insight, j'ai besoin d'aide pour finaliser ma commande/demande.${nom ? "\nOrganisation : " + nom : ""}${need ? "\nBesoin : " + need : ""}${details ? "\nDétails : " + details : ""}`
    );
    btnAssistWa.href = `${WA_BASE}?text=${msg}`;
  }

  function prefillQuote({ need, budget, zone, tag, summary }) {
    if (besoinSelect && need) besoinSelect.value = need;
    if (budgetSelect && budget) budgetSelect.value = budget;
    if (zoneSelect && zone) zoneSelect.value = zone;
    if (fieldDetails && summary) fieldDetails.value = summary;
    if (prefillBox && prefillText && summary) {
      prefillText.textContent = summary;
      prefillBox.hidden = false;
    }
    updateTrelloSubject(tag);
    updateAssistWaLink();
    if (formAccuse && devisForm) {
      formAccuse.hidden = true;
      devisForm.hidden = false;
    }
  }

  clearPrefillBtn?.addEventListener("click", () => {
    if (prefillBox) prefillBox.hidden = true;
    if (fieldDetails) fieldDetails.value = "";
    updateAssistWaLink();
  });

  besoinSelect?.addEventListener("change", () => {
    updateTrelloSubject();
    updateAssistWaLink();
  });
  document.getElementById("f-nom")?.addEventListener("input", updateAssistWaLink);

  devisForm?.querySelectorAll("input, select").forEach((inp) => {
    inp.addEventListener("focus", () => {
      if (!telemetry.formStarted) {
        telemetry.formStarted = true;
        trackEvent("form_start", "devis-tiyab");
      }
    });
  });

  function showFormError(msg) {
    if (!formErrorBox) return;
    formErrorBox.textContent = msg;
    formErrorBox.hidden = false;
  }

  devisForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (formErrorBox) formErrorBox.hidden = true;

    const honeypot = devisForm.querySelector('[name="bot-field"]')?.value;
    if (honeypot) return;

    if (Date.now() - pageOpenedAt < 1500) {
      showFormError("Envoi trop rapide. Veuillez vérifier vos champs puis réessayer.");
      return;
    }

    if (Date.now() - lastSubmitAt < 10000) {
      showFormError("Veuillez patienter quelques secondes avant de renvoyer une demande.");
      return;
    }

    const nomVal = (document.getElementById("f-nom")?.value || "").trim();
    const contactVal = (document.getElementById("f-contact")?.value || "").trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactVal);
    const phoneDigits = contactVal.replace(/\D/g, "");
    const phoneOk = phoneDigits.length >= 8;

    if (nomVal.length < 3) {
      showFormError("Veuillez indiquer votre nom et celui de votre organisation (au moins 3 caractères).");
      return;
    }
    if (!emailOk && !phoneOk) {
      showFormError("Veuillez saisir un numéro de téléphone valide (8 chiffres min.) ou une adresse e-mail valide.");
      return;
    }
    if (Number(captchaInput?.value) !== captchaA + captchaB) {
      showFormError("Réponse anti-spam incorrecte. Veuillez recalculer l'addition.");
      captchaInput?.focus();
      return;
    }

    updateTrelloSubject();
    if (fieldContexte) fieldContexte.value = buildCommercialContext();

    const formData = new FormData(devisForm);
    const nom = formData.get("nom_organisation");
    const contact = formData.get("contact");
    const zone = formData.get("zone_intervention");
    const besoin = formData.get("type_besoin");
    const budget = formData.get("tranche_budget");
    const details = formData.get("details_configuration");

    /* Envoi compatible Netlify Forms en production (avec vérification réelle du statut HTTP) */
    const isNetlifyProd = window.location.protocol.startsWith("http") && !["localhost", "127.0.0.1"].includes(window.location.hostname);
    if (window.location.protocol.startsWith("http")) {
      try {
        const postRes = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(formData).toString()
        });
        if (isNetlifyProd && !postRes.ok) {
          showFormError("La réception automatique Netlify Forms a renvoyé une erreur (" + postRes.status + "). Utilisez WhatsApp ou l'e-mail direct ci-dessous pour ne pas perdre votre demande.");
          return;
        }
      } catch (_) {
        if (isNetlifyProd) {
          showFormError("Connexion impossible au serveur de formulaire. Utilisez WhatsApp ou l'e-mail direct ci-dessous.");
          return;
        }
      }
    }

    lastSubmitAt = Date.now();
    telemetry.formSubmitted = true;
    trackEvent("form_submit", String(besoin));
    flushTelemetry(true);

    const compRef = document.getElementById("comp-ref");
    if (compRef) compRef.value = `${nom} (${contact})`;
    const compForm = document.getElementById("complement-form");
    const compMsg = document.getElementById("comp-saved-msg");
    if (compForm) compForm.hidden = false;
    if (compMsg) compMsg.hidden = true;

    if (accuseResume) {
      accuseResume.textContent = `${nom} (${contact}) · ${besoin} · ${zone} · Budget : ${budget}${details ? " · " + details : ""}`;
    }
    const summaryText = `Bonjour TIYAB Insight, je viens d'envoyer une demande de devis :\n- Organisation : ${nom}\n- Contact : ${contact}\n- Zone : ${zone}\n- Besoin : ${besoin}\n- Budget : ${budget}${details ? "\n- Détails : " + details : ""}`;
    if (accuseWaLink) {
      accuseWaLink.href = `${WA_BASE}?text=${encodeURIComponent(summaryText)}`;
    }
    const accuseMailLink = document.getElementById("accuse-mail-link");
    if (accuseMailLink) {
      accuseMailLink.href = `mailto:tiyab.services@gmail.com?subject=${encodeURIComponent(fieldSubject?.value || "Demande de devis TIYAB Insight")}&body=${encodeURIComponent(summaryText)}`;
    }

    devisForm.hidden = true;
    if (formAccuse) formAccuse.hidden = false;
    refreshCaptcha();
  });

  document.getElementById("complement-form")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    const fd = new FormData(this);
    if (window.location.protocol.startsWith("http")) {
      try {
        await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(fd).toString()
        });
      } catch (_) {}
    }
    trackEvent("complement_submit", String(fd.get("secteur") || "ok"));
    flushTelemetry(true);
    const msg = document.getElementById("comp-saved-msg");
    const btn = document.getElementById("btn-save-comp");
    if (msg) msg.hidden = false;
    if (btn) btn.hidden = true;
  });

  btnNewDevis?.addEventListener("click", () => {
    devisForm?.reset();
    refreshCaptcha();
    if (formErrorBox) formErrorBox.hidden = true;
    if (prefillBox) prefillBox.hidden = true;
    if (fieldDetails) fieldDetails.value = "";
    if (formAccuse) formAccuse.hidden = true;
    if (devisForm) devisForm.hidden = false;
  });

  /* ------------------------------------------------------------------------
     9. Liens directs, Révélation au scroll, Cookies & Mesure d'audience
     ------------------------------------------------------------------------ */
  function focusTargetElement(el) {
    if (!el) return;
    el.classList.add("is-visible");
    setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("target-highlight");
      void el.offsetWidth;
      el.classList.add("target-highlight");
    }, 120);
  }

  function handleDeepLink() {
    const prodId = params.get("produit") || (window.location.hash.startsWith("#produit-") ? window.location.hash.replace("#produit-", "") : "");
    const servId = params.get("service") || (window.location.hash.startsWith("#service-") ? window.location.hash.replace("#service-", "") : "");
    if (prodId) {
      const target = document.getElementById("produit-" + prodId);
      if (target) focusTargetElement(target);
    } else if (servId) {
      const map = { "pack-it": "calculateur", "boutique": "offres-it", "data": "data", "b2g": "espace-b2g", "devis": "contact" };
      const target = document.getElementById("service-" + servId) || document.getElementById(map[servId] || servId);
      if (target) focusTargetElement(target);
    }
  }

  function observeReveals(nodes) {
    const items = Array.from(nodes || []);
    if (!items.length) return;
    const revealIfVisible = (el) => {
      const r = el.getBoundingClientRect();
      if (r.top <= window.innerHeight * 1.15) {
        el.classList.add("is-visible");
        return true;
      }
      return false;
    };
    items.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(i % 4) * 55}ms`;
      revealIfVisible(el);
    });
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.02, rootMargin: "80px 0px 80px 0px" });
    items.forEach((el) => {
      if (!el.classList.contains("is-visible")) io.observe(el);
    });
    setTimeout(() => items.forEach(revealIfVisible), 800);
  }

  observeReveals(document.querySelectorAll(".profil, .calc-box, .data-layout, .b2g-card, .etapes li, .cas .wrap, .contact-grid"));

  /* Mesure d'audience : données comportementales anonymes (sans cookie) + rétention/pixels (avec cookie) */
  const telemetry = {
    sessionId: "s_" + Math.random().toString(36).slice(2, 10),
    startedAt: Date.now(),
    page: window.location.pathname || "/",
    entryHash: window.location.hash || "",
    lang: document.documentElement.lang || "fr",
    viewport: window.innerWidth + "x" + window.innerHeight,
    screen: (window.screen && window.screen.width ? window.screen.width + "x" + window.screen.height : ""),
    utm: params.get("utm_source") || "direct",
    utmMedium: params.get("utm_medium") || "",
    utmCampaign: params.get("utm_campaign") || "",
    referrer: document.referrer || "direct",
    device: deviceInfo,
    visitsCount: 1,
    returning: false,
    maxScrollPct: 0,
    interactions: 0,
    calcTargetPrice: 0,
    events: [],
    formStarted: false,
    formSubmitted: false
  };

  /* Suivi anonyme (sans cookie) : vidéo démo, téléchargements PDF B2G, simulateur Pack IT */
  btnDemo?.addEventListener("click", () => trackEvent("video_demo", "play_20s"));
  document.getElementById("b2g-docs-list")?.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a) trackEvent("pdf_download", a.getAttribute("href") || "pdf");
  });
  [pcTypeEl, pcQtyEl, printerEl, upsQtyEl, supportEl].forEach((el) => {
    el?.addEventListener("change", () => {
      telemetry.calcTargetPrice = lastPackTotal;
      trackEvent("calc_config", `${lastPackTotal}_FCFA`);
    });
  });

  function hasConsent() {
    return localStorage.getItem("tiyab_consent") === "accepted";
  }

  function initRetentionStats() {
    if (!hasConsent()) return;
    const prev = Number(localStorage.getItem("tiyab_visits") || "0");
    telemetry.visitsCount = prev + 1;
    telemetry.returning = prev > 0;
    localStorage.setItem("tiyab_visits", String(telemetry.visitsCount));
    localStorage.setItem("tiyab_last_visit", new Date().toISOString());
  }

  function trackEvent(name, detail) {
    telemetry.interactions += 1;
    if (telemetry.events.length < 40) {
      telemetry.events.push({ name, detail, t: Math.round((Date.now() - telemetry.startedAt) / 1000) });
    }
    if (hasConsent() && typeof window.gtag === "function") {
      window.gtag("event", name, { event_label: detail });
    }
    if (hasConsent() && typeof window.plausible === "function") {
      window.plausible(name, { props: { detail } });
    }
  }

  function buildCommercialContext() {
    const sec = Math.round((Date.now() - telemetry.startedAt) / 1000);
    const evs = telemetry.events.slice(-6).map((x) => `${x.name}:${x.detail}`).join(", ");
    return `UTM=${telemetry.utm} | Ref=${telemetry.referrer} | Appareil=${deviceInfo.type}/${deviceInfo.net} | Temps=${sec}s | Scroll=${telemetry.maxScrollPct}% | Actions=[${evs || "aucune"}]`;
  }

  /* Cloudflare Web Analytics : 100 % sans cookie (chargé librement) */
  function loadCookielessCloudflare(cfg) {
    if (!cfg || !cfg.cloudflareToken || window.__cfLoaded) return;
    window.__cfLoaded = true;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: cfg.cloudflareToken }));
    document.head.appendChild(s);
  }

  /* Traceurs / Pixels publicitaires nécessitant consentement cookies */
  function initExternalAnalytics(cfg) {
    if (!cfg || !hasConsent()) return;
    if (cfg.ga4Id && !window.__ga4Loaded) {
      window.__ga4Loaded = true;
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4Id)}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", cfg.ga4Id, { anonymize_ip: true });
    }
    if (cfg.plausibleDomain && !window.__plausibleLoaded) {
      window.__plausibleLoaded = true;
      const p = document.createElement("script");
      p.defer = true;
      p.setAttribute("data-domain", cfg.plausibleDomain);
      p.src = "https://plausible.io/js/script.js";
      document.head.appendChild(p);
    }
    if (cfg.linkedinPartnerId && !window.__liLoaded) {
      window.__liLoaded = true;
      window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
      window._linkedin_data_partner_ids.push(cfg.linkedinPartnerId);
      const l = document.createElement("script");
      l.async = true;
      l.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
      document.head.appendChild(l);
    }
    if (cfg.metaPixelId && !window.__metaLoaded) {
      window.__metaLoaded = true;
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq("init", cfg.metaPixelId);
      window.fbq("track", "PageView");
    }
    if (cfg.tiktokPixelId && !window.__ttLoaded) {
      window.__ttLoaded = true;
      const tt = document.createElement("script");
      tt.async = true;
      tt.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(cfg.tiktokPixelId)}&lib=ttq`;
      document.head.appendChild(tt);
    }
  }

  /* Télémétrie anonyme envoyée sans identifiant personnel (sans cookie),
     avec champ returning/visitsCount renseigné uniquement si consentement cookies */
  function flushTelemetry(sync) {
    if (!window.location.protocol.startsWith("http")) return;
    const durationSec = Math.round((Date.now() - telemetry.startedAt) / 1000);
    const bounced = durationSec < 10 && telemetry.interactions === 0 && telemetry.maxScrollPct < 25;
    const payload = JSON.stringify({
      sessionId: telemetry.sessionId,
      startedAt: telemetry.startedAt,
      page: telemetry.page,
      entryHash: telemetry.entryHash,
      lang: telemetry.lang,
      viewport: telemetry.viewport,
      screen: telemetry.screen,
      utm: telemetry.utm,
      utmMedium: telemetry.utmMedium,
      utmCampaign: telemetry.utmCampaign,
      referrer: telemetry.referrer,
      deviceType: deviceInfo.type,
      network: deviceInfo.net,
      loadMs: deviceInfo.loadMs,
      returning: hasConsent() ? telemetry.returning : false,
      visitsCount: hasConsent() ? telemetry.visitsCount : 1,
      durationSec,
      maxScrollPct: telemetry.maxScrollPct,
      interactions: telemetry.interactions,
      calcTargetPrice: telemetry.calcTargetPrice || lastPackTotal,
      promoCode: activePromo ? activePromo.code : "",
      bounced,
      formAbandoned: telemetry.formStarted && !telemetry.formSubmitted,
      formSubmitted: telemetry.formSubmitted,
      events: telemetry.events
    });
    if (sync && navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics", new Blob([payload], { type: "application/json" }));
    } else {
      fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
    }
  }

  window.addEventListener("scroll", () => {
    const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.round((window.scrollY / docH) * 100));
    if (pct > telemetry.maxScrollPct) telemetry.maxScrollPct = pct;
  }, { passive: true });

  window.addEventListener("pagehide", () => flushTelemetry(true));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushTelemetry(true);
  });
  /* Envoi intermédiaire : évite de perdre la session si l'onglet est fermé brutalement.
     Le même identifiant de session écrase l'enregistrement précédent (pas de doublon). */
  setInterval(() => {
    if (telemetry.interactions > 0) flushTelemetry(false);
  }, 45000);

  /* Bandeau Cookies */
  const cookieBanner = document.getElementById("cookie-banner");
  const consent = localStorage.getItem("tiyab_consent");
  if (!consent && cookieBanner) {
    cookieBanner.hidden = false;
  } else if (consent === "accepted") {
    initRetentionStats();
  }

  document.getElementById("cookie-accept")?.addEventListener("click", () => {
    localStorage.setItem("tiyab_consent", "accepted");
    if (cookieBanner) cookieBanner.hidden = true;
    initRetentionStats();
    initExternalAnalytics(window.__tiyabAnalyticsCfg);
    flushTelemetry(false);
  });

  document.getElementById("cookie-refuse")?.addEventListener("click", () => {
    localStorage.setItem("tiyab_consent", "refused");
    if (cookieBanner) cookieBanner.hidden = true;
  });
})();
