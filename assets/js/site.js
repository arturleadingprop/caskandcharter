(function () {
  var RISK_WARNING = "Important Risk Warning: Scotch whisky casks are unregulated, illiquid tangible alternative assets not regulated by the Financial Conduct Authority (FCA) and not covered by the Financial Services Compensation Scheme (FSCS) or the Financial Ombudsman Service (FOS). Past performance is not a reliable indicator of future results. The value of a cask can fall as well as rise, capital is at risk, and exit values and timescales are not guaranteed. Information on this website is for general information only and does not constitute regulated financial, investment, or tax advice.";

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function toggleMobileNav() {
    var nav = qs("#mobile-nav");
    var ham = qs("#hamburger");
    if (!nav || !ham) return;
    var isOpen = nav.classList.toggle("open");
    ham.classList.toggle("open", isOpen);
    ham.setAttribute("aria-expanded", isOpen ? "true" : "false");
    document.body.classList.toggle("nav-open", isOpen);
  }

  function closeMobileNav() {
    var nav = qs("#mobile-nav");
    var ham = qs("#hamburger");
    if (nav) nav.classList.remove("open");
    if (ham) {
      ham.classList.remove("open");
      ham.setAttribute("aria-expanded", "false");
    }
    document.body.classList.remove("nav-open");
  }

  function initNav() {
    var ham = qs("#hamburger");
    if (ham) ham.addEventListener("click", toggleMobileNav);
    qsa(".mobile-nav a").forEach(function (link) {
      link.addEventListener("click", closeMobileNav);
    });
    window.addEventListener("scroll", function () {
      var nav = qs("#main-nav");
      if (nav) nav.style.background = window.scrollY > 60 ? "rgba(26,26,40,.99)" : "#1A1A28";
    });
  }

  var CASKS = {
    butt: { name: "First Fill Sherry Butt", litres: 500, rate: 0.018 },
    hogshead: { name: "Bourbon Hogshead", litres: 250, rate: 0.02 },
    barrel: { name: "Bourbon Barrel", litres: 200, rate: 0.022 },
    barrique: { name: "French Oak Barrique", litres: 225, rate: 0.021 }
  };

  function remainingLitres(startLitres, rate, years) {
    return startLitres * Math.pow(1 - rate, years);
  }

  function formatLitres(n) {
    return n.toFixed(1) + " litres";
  }

  function formatBottles(n) {
    return Math.floor(n / 0.7).toLocaleString("en-GB") + " bottles of 70cl";
  }

  function initSnapshot() {
    var typeEl = qs("#snap-type");
    var ageEl = qs("#snap-age");
    var holdEl = qs("#snap-hold");
    if (!typeEl || !ageEl || !holdEl) return;
    function update() {
      var cask = CASKS[typeEl.value] || CASKS.hogshead;
      var age = Number(ageEl.value);
      var hold = Number(holdEl.value);
      var left = remainingLitres(cask.litres, cask.rate, hold);
      qs("#snap-age-val").textContent = age + " years";
      qs("#snap-hold-val").textContent = hold + " years";
      qs("#snap-volume").textContent = formatLitres(left);
      qs("#snap-bottles").textContent = formatBottles(left);
      qs("#snap-end-age").textContent = (age + hold) + " years";
    }
    [typeEl, ageEl, holdEl].forEach(function (el) { el.addEventListener("input", update); });
    update();
  }

  var GALLERY = [];
  var galleryIndex = 0;

  function visibleGalleryItems() {
    return qsa(".gallery-item").filter(function (item) { return !item.classList.contains("hidden"); });
  }

  function openLightbox(index) {
    var items = visibleGalleryItems();
    if (!items.length) return;
    galleryIndex = (index + items.length) % items.length;
    var item = items[galleryIndex];
    var img = qs("#lightbox-image");
    var cap = qs("#lightbox-caption");
    img.src = item.getAttribute("data-full");
    img.alt = item.getAttribute("data-alt");
    cap.textContent = item.getAttribute("data-caption");
    qs("#lightbox").classList.add("open");
    document.body.style.overflow = "hidden";
    document.body.classList.add("lightbox-open");
  }

  function closeLightbox() {
    var box = qs("#lightbox");
    if (!box) return;
    box.classList.remove("open");
    document.body.style.overflow = "";
    document.body.classList.remove("lightbox-open");
  }

  function initGallery() {
    var grid = qs("#gallery-grid");
    if (!grid) return;
    GALLERY = qsa(".gallery-item");
    qsa(".filter-tab[data-gallery]").forEach(function (tab) {
      tab.addEventListener("click", function () {
        qsa(".filter-tab[data-gallery]").forEach(function (t) { t.classList.remove("on"); });
        tab.classList.add("on");
        var filter = tab.getAttribute("data-gallery");
        GALLERY.forEach(function (item) {
          var cats = item.getAttribute("data-cats") || "";
          item.classList.toggle("hidden", filter !== "all" && cats.indexOf(filter) === -1);
        });
      });
    });
    GALLERY.forEach(function (item) {
      item.addEventListener("click", function () {
        openLightbox(visibleGalleryItems().indexOf(item));
      });
    });
    var closeBtn = qs("#lightbox-close");
    var prevBtn = qs("#lightbox-prev");
    var nextBtn = qs("#lightbox-next");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", function () { openLightbox(galleryIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { openLightbox(galleryIndex + 1); });
    var box = qs("#lightbox");
    if (box) box.addEventListener("click", function (e) { if (e.target === box) closeLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (!qs("#lightbox") || !qs("#lightbox").classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(galleryIndex - 1);
      if (e.key === "ArrowRight") openLightbox(galleryIndex + 1);
    });
  }

  function initStages() {
    var buttons = qsa(".stage-btn");
    if (!buttons.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-stage");
        buttons.forEach(function (b) { b.classList.remove("on"); });
        qsa(".stage-panel").forEach(function (p) { p.classList.remove("on"); });
        btn.classList.add("on");
        var panel = qs("#stage-" + id);
        if (panel) panel.classList.add("on");
      });
    });
  }

  function initExplorer() {
    var typeEl = qs("#ex-type");
    var ageEl = qs("#ex-age");
    var holdEl = qs("#ex-hold");
    if (!typeEl || !ageEl || !holdEl) return;
    function update() {
      var cask = CASKS[typeEl.value] || CASKS.hogshead;
      var age = Number(ageEl.value);
      var hold = Number(holdEl.value);
      var left = remainingLitres(cask.litres, cask.rate, hold);
      var lost = cask.litres - left;
      qs("#ex-age-val").textContent = age + " years";
      qs("#ex-hold-val").textContent = hold + " years";
      qs("#ex-start").textContent = formatLitres(cask.litres);
      qs("#ex-remain").textContent = formatLitres(left);
      qs("#ex-lost").textContent = formatLitres(lost);
      qs("#ex-bottles").textContent = formatBottles(left);
      qs("#ex-end-age").textContent = (age + hold) + " years";
      qs("#ex-cask-name").textContent = cask.name;
    }
    [typeEl, ageEl, holdEl].forEach(function (el) { el.addEventListener("input", update); });
    update();
  }

  function initPortfolio() {
    var regionTabs = qsa(".region-tabs [data-region]");
    var styleEl = qs("#filter-style");
    var woodEl = qs("#filter-wood");
    var stageEl = qs("#filter-stage");
    var cards = qsa(".portfolio-card");
    if (!cards.length) return;
    var region = "all";
    function apply() {
      var style = styleEl ? styleEl.value : "all";
      var wood = woodEl ? woodEl.value : "all";
      var stage = stageEl ? stageEl.value : "all";
      cards.forEach(function (card) {
        var ok = (region === "all" || card.getAttribute("data-region") === region) &&
          (style === "all" || card.getAttribute("data-style") === style) &&
          (wood === "all" || card.getAttribute("data-wood") === wood) &&
          (stage === "all" || card.getAttribute("data-stage") === stage);
        card.classList.toggle("hidden", !ok);
      });
    }
    regionTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        regionTabs.forEach(function (t) { t.classList.remove("on"); });
        tab.classList.add("on");
        region = tab.getAttribute("data-region");
        apply();
      });
    });
    [styleEl, woodEl, stageEl].forEach(function (el) {
      if (el) el.addEventListener("change", apply);
    });
  }

  function initFaq() {
    var items = qsa(".faq-item");
    if (!items.length) return;
    items.forEach(function (item) {
      var btn = qs(".faq-q", item);
      if (btn) btn.addEventListener("click", function () { item.classList.toggle("open"); });
    });
    var search = qs("#faq-search");
    var cat = qs("#faq-category");
    function apply() {
      var q = (search && search.value || "").toLowerCase().trim();
      var c = cat ? cat.value : "all";
      var shown = 0;
      items.forEach(function (item) {
        var text = item.textContent.toLowerCase();
        var matchCat = c === "all" || item.getAttribute("data-cat") === c;
        var matchQ = !q || text.indexOf(q) !== -1;
        var ok = matchCat && matchQ;
        item.classList.toggle("hidden", !ok);
        if (ok) shown += 1;
      });
      var empty = qs("#faq-empty");
      if (empty) empty.style.display = shown ? "none" : "block";
    }
    if (search) search.addEventListener("input", apply);
    if (cat) cat.addEventListener("change", apply);
  }

  function setInvalid(group, invalid) {
    if (!group) return;
    group.classList.toggle("invalid", invalid);
  }

  function initEnquiry() {
    var form = qs("#enquiry-form");
    if (!form) return;
    var step = 1;
    var data = { interest: "", budget: "", horizon: "", contact: "email" };

    function showStep(n) {
      step = n;
      qsa(".form-step").forEach(function (el) {
        el.classList.toggle("on", Number(el.getAttribute("data-step")) === n);
      });
      qsa(".steps-progress span").forEach(function (el, i) {
        el.classList.toggle("on", i < n);
      });
    }

    qsa(".choice[data-field]").forEach(function (choice) {
      choice.addEventListener("click", function () {
        var field = choice.getAttribute("data-field");
        qsa('.choice[data-field="' + field + '"]').forEach(function (c) { c.classList.remove("on"); });
        choice.classList.add("on");
        data[field] = choice.getAttribute("data-value");
      });
    });

    qs("#enquiry-next-1").addEventListener("click", function () {
      if (!data.interest) {
        qs("#interest-error").style.display = "block";
        return;
      }
      qs("#interest-error").style.display = "none";
      showStep(2);
    });
    qs("#enquiry-back-2").addEventListener("click", function () { showStep(1); });
    qs("#enquiry-next-2").addEventListener("click", function () {
      var budget = qs("#budget");
      var horizon = qs("#horizon");
      var ok = true;
      setInvalid(budget.closest(".form-group"), !budget.value);
      setInvalid(horizon.closest(".form-group"), !horizon.value);
      if (!budget.value || !horizon.value) ok = false;
      if (!ok) return;
      data.budget = budget.value;
      data.horizon = horizon.value;
      showStep(3);
    });
    qs("#enquiry-back-3").addEventListener("click", function () { showStep(2); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = qs("#full-name");
      var email = qs("#email");
      var phone = qs("#phone");
      var contact = qs("#contact-pref");
      var notes = qs("#notes");
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      setInvalid(name.closest(".form-group"), !name.value.trim());
      setInvalid(email.closest(".form-group"), !emailOk);
      if (!name.value.trim() || !emailOk) return;
      data.name = name.value.trim();
      data.email = email.value.trim();
      data.phone = phone.value.trim();
      data.contact = contact.value;
      data.notes = notes.value.trim();

      qs("#sum-name").textContent = data.name;
      qs("#sum-email").textContent = data.email;
      qs("#sum-interest").textContent = data.interest;
      qs("#sum-budget").textContent = data.budget;
      qs("#sum-horizon").textContent = data.horizon;
      qs("#sum-contact").textContent = data.contact;
      qs("#sum-notes").textContent = data.notes || "None provided";

      var body = [
        "Private enquiry from " + data.name,
        "Email: " + data.email,
        "Telephone: " + (data.phone || "Not provided"),
        "Interest: " + data.interest,
        "Budget bracket: " + data.budget,
        "Horizon: " + data.horizon,
        "Preferred contact: " + data.contact,
        "Notes: " + (data.notes || "None provided")
      ].join("\n");
      var mailto = "mailto:info@caskandcharter.com?subject=" +
        encodeURIComponent("Cask and Charter private enquiry") +
        "&body=" + encodeURIComponent(body);
      qs("#mailto-fallback").setAttribute("href", mailto);
      form.style.display = "none";
      qs("#enquiry-confirm").classList.add("on");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initSnapshot();
    initGallery();
    initStages();
    initExplorer();
    initPortfolio();
    initFaq();
    initEnquiry();
    qsa("[data-risk-warning]").forEach(function (el) {
      el.textContent = RISK_WARNING;
    });
  });
})();
