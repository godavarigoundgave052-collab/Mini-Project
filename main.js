/**
 * Godavari Goundgave — Interactive Engineering Portfolio Script
 * Handles filtering, search, lightbox modal, scroll progress, reveal, and contact form.
 */
(function () {
  "use strict";

  const items = Array.isArray(window.PORTFOLIO_ITEMS) ? window.PORTFOLIO_ITEMS : [];

  const state = {
    activeFilter: "all",
    searchQuery: "",
    filteredItems: [...items],
    currentIndex: 0,
    lastFocusedElement: null
  };

  // DOM Elements
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  const galleryGrid = document.getElementById("galleryGrid");
  const galleryCount = document.getElementById("galleryCount");
  const filterPills = document.getElementById("filterPills");
  const gallerySearch = document.getElementById("gallerySearch");
  const emptyState = document.getElementById("emptyState");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const heroPreviewBtn = document.getElementById("heroPreviewBtn");

  // Lightbox Elements
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxCategory = document.getElementById("lightboxCategory");
  const lightboxYear = document.getElementById("lightboxYear");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxSpecs = document.getElementById("lightboxSpecs");
  const lightboxTags = document.getElementById("lightboxTags");
  const lightboxActions = document.getElementById("lightboxActions");

  // Contact & Toast Elements
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const contactEmailText = document.getElementById("contactEmailText");
  const currentYearEl = document.getElementById("currentYear");
  const toastEl = document.getElementById("toast");

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Header, Scroll Progress & Mobile Menu
     ------------------------------------------------------------------------ */
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress.toFixed(1)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 20);
    }
  }

  function closeMobileMenu() {
    if (!navLinks || !menuToggle) return;
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMobileMenu);
    });
  }

  /* ------------------------------------------------------------------------
     Gallery Rendering & Filtering
     ------------------------------------------------------------------------ */
  function createWorkCard(item, index) {
    const card = document.createElement("article");
    card.className = "work-card glass-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Open ${item.title} (${item.categoryLabel}) in lightbox`);

    const thumb = document.createElement("div");
    thumb.className = "work-thumb";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.alt || item.title;
    img.loading = "lazy";
    img.width = 800;
    img.height = 600;

    const overlay = document.createElement("div");
    overlay.className = "work-overlay";

    const topBadges = document.createElement("div");
    topBadges.className = "work-top-badges";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "category-badge";
    categoryBadge.textContent = item.categoryLabel;

    const yearBadge = document.createElement("span");
    yearBadge.className = "year-badge";
    yearBadge.textContent = item.year;

    topBadges.append(categoryBadge, yearBadge);

    const inspectPill = document.createElement("span");
    inspectPill.className = "inspect-pill";
    inspectPill.textContent = "Quick View →";

    overlay.append(topBadges, inspectPill);
    thumb.append(img, overlay);

    const body = document.createElement("div");
    body.className = "work-body";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const summary = document.createElement("p");
    summary.textContent = item.summary;

    const tagRow = document.createElement("div");
    tagRow.className = "tag-row";
    (item.tags || []).forEach((tag) => {
      const tagSpan = document.createElement("span");
      tagSpan.textContent = tag;
      tagRow.appendChild(tagSpan);
    });

    body.append(title, summary, tagRow);
    card.append(thumb, body);

    const openHandler = () => openLightbox(index);
    card.addEventListener("click", openHandler);
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openHandler();
      }
    });

    return card;
  }

  function applyFilters() {
    const query = state.searchQuery.trim().toLowerCase();

    state.filteredItems = items.filter((item) => {
      const matchesCategory =
        state.activeFilter === "all" || item.category === state.activeFilter;

      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        item.title,
        item.categoryLabel,
        item.summary,
        item.description,
        ...(item.tags || [])
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });

    renderGallery();
  }

  function renderGallery() {
    if (!galleryGrid) return;
    galleryGrid.replaceChildren();

    const count = state.filteredItems.length;
    if (galleryCount) {
      galleryCount.textContent = `Showing ${count} ${count === 1 ? "work" : "works"}`;
    }

    if (emptyState) {
      emptyState.hidden = count > 0;
    }

    const fragment = document.createDocumentFragment();
    state.filteredItems.forEach((item, index) => {
      fragment.appendChild(createWorkCard(item, index));
    });
    galleryGrid.appendChild(fragment);
  }

  if (filterPills) {
    filterPills.addEventListener("click", (event) => {
      const button = event.target.closest(".filter-btn");
      if (!button) return;

      const selected = button.dataset.filter || "all";
      state.activeFilter = selected;

      filterPills.querySelectorAll(".filter-btn").forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });

      applyFilters();
    });
  }

  if (gallerySearch) {
    gallerySearch.addEventListener("input", (event) => {
      state.searchQuery = event.target.value;
      applyFilters();
    });
  }

  function resetAllFilters() {
    state.activeFilter = "all";
    state.searchQuery = "";
    if (gallerySearch) gallerySearch.value = "";

    if (filterPills) {
      filterPills.querySelectorAll(".filter-btn").forEach((btn) => {
        const isAll = btn.dataset.filter === "all";
        btn.classList.toggle("active", isAll);
        btn.setAttribute("aria-pressed", String(isAll));
      });
    }
    applyFilters();
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", resetAllFilters);
  }

  /* ------------------------------------------------------------------------
     Lightbox Modal
     ------------------------------------------------------------------------ */
  function renderLightboxItem() {
    const item = state.filteredItems[state.currentIndex];
    if (!item) return;

    lightboxImg.src = item.image;
    lightboxImg.alt = item.alt || item.title;
    lightboxCategory.textContent = item.categoryLabel;
    lightboxYear.textContent = item.year;
    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.description || item.summary;
    lightboxCounter.textContent = `${state.currentIndex + 1} / ${state.filteredItems.length}`;

    // Specs
    lightboxSpecs.replaceChildren();
    (item.specs || []).forEach((spec) => {
      const row = document.createElement("div");
      row.className = "spec-row";
      const label = document.createElement("span");
      label.textContent = spec.label;
      const val = document.createElement("strong");
      val.textContent = spec.value;
      row.append(label, val);
      lightboxSpecs.appendChild(row);
    });

    // Tags
    lightboxTags.replaceChildren();
    (item.tags || []).forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      lightboxTags.appendChild(span);
    });

    // External Actions
    lightboxActions.replaceChildren();
    if (item.liveUrl) {
      const liveLink = document.createElement("a");
      liveLink.href = item.liveUrl;
      liveLink.target = "_blank";
      liveLink.rel = "noopener noreferrer";
      liveLink.className = "btn btn-primary btn-sm";
      liveLink.textContent = item.liveUrl.toLowerCase().endsWith(".pdf")
        ? "View Certificate PDF ↗"
        : "Live Preview ↗";
      lightboxActions.appendChild(liveLink);
    }
    if (item.repoUrl) {
      const repoLink = document.createElement("a");
      repoLink.href = item.repoUrl;
      repoLink.target = "_blank";
      repoLink.rel = "noopener noreferrer";
      repoLink.className = "btn btn-glass btn-sm";
      repoLink.textContent = "GitHub Source";
      lightboxActions.appendChild(repoLink);
    }
  }

  function openLightbox(index) {
    if (!lightboxModal || state.filteredItems.length === 0) return;
    state.lastFocusedElement = document.activeElement;
    state.currentIndex = Math.max(0, Math.min(index, state.filteredItems.length - 1));
    renderLightboxItem();
    lightboxModal.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightboxModal || lightboxModal.hidden) return;
    lightboxModal.hidden = true;
    document.body.style.overflow = "";
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  function stepLightbox(direction) {
    if (state.filteredItems.length === 0) return;
    const total = state.filteredItems.length;
    state.currentIndex = (state.currentIndex + direction + total) % total;
    renderLightboxItem();
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));

  if (heroPreviewBtn) {
    heroPreviewBtn.addEventListener("click", () => {
      resetAllFilters();
      const idx = state.filteredItems.findIndex((item) => item.id === "campusconnect-lost-and-found");
      openLightbox(idx >= 0 ? idx : 0);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightboxModal || lightboxModal.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  /* ------------------------------------------------------------------------
     Contact Interactions & Reveal Animations
     ------------------------------------------------------------------------ */
  if (copyEmailBtn && contactEmailText) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = contactEmailText.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard.`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  function initScrollReveal() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function initScrollSpy() {
    if (!navLinks || !("IntersectionObserver" in window)) return;
    const links = Array.from(navLinks.querySelectorAll("a[href^='#']"));
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if (sections.length === 0) return;

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          links.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === activeId);
          });
        });
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: 0 }
    );

    sections.forEach((section) => spy.observe(section));
  }

  // Initialize
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();
  renderGallery();
  initScrollReveal();
  initScrollSpy();
})();
