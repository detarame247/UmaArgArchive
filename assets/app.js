/* ===== The Definitive UMA ARG Archive — interactions ===== */
(function () {
  "use strict";

  function all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById("lightbox");
  var lbStage = document.getElementById("lbStage");
  var lbCap = document.getElementById("lbCap");
  var lbCount = document.getElementById("lbCount");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");
  var gallery = [];
  var gIndex = 0;

  function isTall(src) {
    return /\/LOGS\/|Timeline|Rare%20Chance%20Avaiable|REFRENCES|Machan%20Arc%20Ao%20extra|Trainees|19880101|Pasted%20image/i.test(src) && !/COMICS/.test(src);
  }

  function renderSlide() {
    var item = gallery[gIndex];
    lbStage.innerHTML = "";
    lbCap.textContent = item.cap || "";
    if (item.type === "video") {
      var v = document.createElement("video");
      v.src = item.src;
      v.controls = true;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      lbStage.appendChild(v);
    } else {
      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.cap || "Archive image";
      if (isTall(item.src)) img.className = "tall";
      lbStage.appendChild(img);
    }
    lbCount.textContent = gallery.length > 1 ? (gIndex + 1) + " / " + gallery.length : "";
    lbPrev.style.display = gallery.length > 1 ? "grid" : "none";
    lbNext.style.display = gallery.length > 1 ? "grid" : "none";
  }

  function openLightbox(items, index) {
    gallery = items;
    gIndex = index || 0;
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    renderSlide();
  }

  function closeLightbox() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lbStage.innerHTML = "";
  }

  function step(dir) {
    if (!gallery.length) return;
    gIndex = (gIndex + dir + gallery.length) % gallery.length;
    renderSlide();
  }

  lbPrev.addEventListener("click", function () { step(-1); });
  lbNext.addEventListener("click", function () { step(1); });
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* data-lightbox-group groups items of one gallery; data-lightbox-src opens a single item */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-lightbox-src]");
    if (!el) return;
    e.preventDefault();
    var groupName = el.getAttribute("data-lightbox-group");
    var src = el.getAttribute("data-lightbox-src");
    var cap = el.getAttribute("data-lightbox-cap") || el.getAttribute("alt") || "";
    var type = el.getAttribute("data-lightbox-type") || "image";
    if (groupName) {
      var nodes = all('[data-lightbox-group="' + groupName + '"]');
      var items = nodes.map(function (n) {
        return {
          src: n.getAttribute("data-lightbox-src"),
          cap: n.getAttribute("data-lightbox-cap") || n.getAttribute("alt") || "",
          type: n.getAttribute("data-lightbox-type") || "image"
        };
      });
      var idx = nodes.indexOf(el);
      openLightbox(items, idx < 0 ? 0 : idx);
    } else {
      openLightbox([{ src: src, cap: cap, type: type }], 0);
    }
  });

  /* ---------- Tab groups (comics + Ao arcs share one helper) ---------- */
  function setupTabs(buttons, panels, attr) {
    if (!buttons.length || !panels.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute(attr);
        buttons.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("on", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (p) {
          var on = p.id === id;
          p.classList.toggle("on", on);
          /* Hidden tabs defer lazy images; load them as soon as the tab opens. */
          if (on) {
            all("img[loading='lazy']", p).forEach(function (img) { img.loading = "eager"; });
          }
        });
      });
    });
  }
  setupTabs(all(".comic-tabs button"), all(".comic-chapter"), "data-chapter");
  setupTabs(all(".ao-tabs button"), all(".ao-tab-panel"), "data-ao-tab");

  /* Ao's side icon follows the active arc tab */
  var aoIcon = document.getElementById("ao-icon");
  var aoIcons = {
    "ao-wakaba": { src: "ICONS/Mugshot.png", cap: "Ao — registry mugshot (Wakaba era)", alt: "Ao — registry portrait in purple vest and tie, messy black hair with a white streak" },
    "ao-sub": { src: "ICONS/Ao%20(Sub-Trainer%20Arc).png", cap: "Ao (Sub-Trainer Arc) — 2002–2004", alt: "Ao in the Sub-Trainer Arc — older, tired, stubbled, striped shirt with tie and suspenders, holding his hat" },
    "ao-machan": { src: "ICONS/Mugshot2.png", cap: "Ao as The Man in the Machan Suit", alt: "Ao wearing the Machan suit head — blue-grey cap with horse ears and black eye mask" }
  };
  function setAoIcon(id) {
    if (!aoIcon || !aoIcons[id]) return;
    var d = aoIcons[id];
    aoIcon.setAttribute("src", d.src);
    aoIcon.setAttribute("alt", d.alt);
    aoIcon.setAttribute("data-lightbox-src", d.src);
    aoIcon.setAttribute("data-lightbox-cap", d.cap);
  }
  all(".ao-tabs button").forEach(function (btn) {
    btn.addEventListener("click", function () { setAoIcon(btn.getAttribute("data-ao-tab")); });
  });
  var aoOn = document.querySelector(".ao-tab-panel.on");
  if (aoOn) setAoIcon(aoOn.id);

  /* ---------- Header height feeds the scroll offset (header grows on phones) ---------- */
  var siteHeader = document.querySelector(".site-header");
  function setHeaderHeight() {
    if (!siteHeader) return;
    document.documentElement.style.setProperty("--header-h", siteHeader.offsetHeight + "px");
  }
  setHeaderHeight();
  window.addEventListener("resize", setHeaderHeight);
  window.addEventListener("load", setHeaderHeight);

  /* ---------- Main section tabs: one section per tab ---------- */
  var sectionPanels = all("section.tab-panel");
  var sectionLinks = all(".section-tabs a[data-section-tab], .main-nav a[data-section-tab]");
  var sectionBar = document.getElementById("section-tabs");
  var firstSection = sectionPanels.length ? sectionPanels[0].id : "";

  function panelFor(node) {
    return node && node.closest ? node.closest("section.tab-panel") : null;
  }

  function showSection(id) {
    var found = false;
    sectionPanels.forEach(function (p) {
      var on = p.id === id;
      p.classList.toggle("on", on);
      if (on) found = true;
    });
    if (!found) return false;
    sectionLinks.forEach(function (a) {
      var on = a.getAttribute("data-section-tab") === id;
      a.classList.toggle("on", on);
      a.classList.toggle("active", on);
      if (a.getAttribute("role") === "tab") a.setAttribute("aria-selected", on ? "true" : "false");
    });
    return true;
  }

  function openChain(el) {
    var node = el;
    while (node) {
      if (node.tagName === "DETAILS") node.open = true;
      node = node.parentElement;
    }
  }

  function goToHash(hash) {
    var id = String(hash || "").replace(/^#/, "");
    if (!id) {
      if (firstSection) showSection(firstSection);
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    var el = document.getElementById(id);
    if (!el) return;
    var panel = panelFor(el);
    if (panel) showSection(panel.id);
    openChain(el);
    if (el === panel && sectionBar) sectionBar.scrollIntoView({ block: "start" });
    else el.scrollIntoView({ block: "start" });
  }

  /* All in-page hash links open the tab that holds the target, then scroll to it. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href || href === "#") return;
    var id = href.slice(1);
    if (id !== "top" && !document.getElementById(id)) return;
    e.preventDefault();
    if (history.pushState) history.pushState(null, "", "#" + id);
    else location.hash = id;
    goToHash("#" + id);
  });

  window.addEventListener("popstate", function () { goToHash(location.hash); });
  window.addEventListener("hashchange", function () { goToHash(location.hash); });
  if (location.hash) goToHash(location.hash);

  /* ---------- Character filters ---------- */
  var filterBtns = all(".filter-bar button");
  var charCards = all(".char[data-cat], .sup[data-cat], .ref-item[data-cat]");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) { b.classList.toggle("on", b === btn); });
      charCards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(" ");
        card.style.display = (f === "all" || cats.indexOf(f) !== -1) ? "" : "none";
      });
      all(".char-group").forEach(function (g) {
        var visible = all("[data-cat]", g).some(function (c) { return c.style.display !== "none"; });
        g.style.display = visible ? "" : "none";
      });
    });
  });

  /* ---------- Lore chapter highlight ---------- */
  function observeActive(links, rootMargin) {
    if (!("IntersectionObserver" in window) || !links.length) return;
    var targets = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
    if (!targets.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
        });
      });
    }, { rootMargin: rootMargin, threshold: 0 });
    targets.forEach(function (t) { io.observe(t); });
  }
  observeActive(all(".lore-nav a"), "-20% 0px -70% 0px");

  /* ---------- File index: expand all / collapse all ---------- */
  var fileGroups = all("#fileIndex details.file-group");
  all("[data-file-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("data-file-toggle") === "open";
      fileGroups.forEach(function (d) { d.open = open; });
    });
  });

  /* ---------- Back to top ---------- */
  var toTop = document.getElementById("toTop");
  if (toTop) {
    var onScroll = function () { toTop.classList.toggle("show", window.scrollY > 600); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
