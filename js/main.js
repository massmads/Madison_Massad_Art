/**
 * CLARA MERCER — CORE JAVASCRIPT SYSTEM
 * ==============================================================================
 * Pure Vanilla ES6+ — Zero external dependencies.
 * Handles:
 * - Ephemeral "Memory" blur-to-sharp IntersectionObserver
 * - Dynamic atmospheric background & sidebar contrast transitions
 * - Book Cover latent sidebar fade-in
 * - Asymmetrical masonry layout engine (Zero lib)
 * - Dual filtering (Thematic Series + Chronological Year)
 * - Multi-image lightbox modal with marginalia panel & keyboard/touch navigation
 * - Clipboard "Copied to memory" interaction
 * - BFA 1920px rubric image modal
 * ==============================================================================
 */

(function () {
  'use strict';

  // --- STATE SYSTEM ---
  const state = {
    currentFilterSeries: 'all',
    currentFilterYear: 'all',
    lightboxCurrentWorkIndex: 0,
    lightboxCurrentImageIndex: 0,
    filteredWorks: [],
    touchStartX: 0,
    touchEndX: 0
  };

  // --- DOM READY BOOTSTRAP ---
  document.addEventListener('DOMContentLoaded', () => {
    initMemoryObserver();
    initMobileNav();

    const isIndexPage = document.querySelector('.book-cover') !== null;
    const isGalleryPage = document.getElementById('masonryGallery') !== null;
    const isContactPage = document.getElementById('copyEmailBtn') !== null;
    const isBfaPage = document.body.classList.contains('bfa-isolated-body');

    if (isIndexPage) {
      initIndexBookCover();
      initIndexCuratedScroll();
    }

    if (isGalleryPage) {
      initGallery();
    }

    if (isContactPage) {
      initContactClipboard();
    }

    if (isBfaPage) {
      initBfaPage();
    }

    initLightbox();
  });

  // ============================================================================
  // 1. EPHEMERAL "MEMORY" INTERSECTION OBSERVER
  // ============================================================================
  function initMemoryObserver() {
    const memoryElements = document.querySelectorAll('.memory-surface');
    if (!('IntersectionObserver' in window)) {
      memoryElements.forEach(el => el.classList.add('is-surfaced'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-surfaced');
          obs.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    memoryElements.forEach(el => observer.observe(el));
    window.refreshMemoryObserver = () => {
      document.querySelectorAll('.memory-surface:not(.is-surfaced)').forEach(el => observer.observe(el));
    };
  }

  // ============================================================================
  // 2. MOBILE NAVIGATION DRAWER
  // ============================================================================
  function initMobileNav() {
    const toggleBtn = document.querySelector('.mobile-nav-toggle');
    const drawer = document.querySelector('.mobile-nav-drawer');
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('is-open');
      toggleBtn.setAttribute('aria-expanded', isOpen);
    });

    // Close when clicking nav links inside drawer
    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        drawer.classList.remove('is-open');
        toggleBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ============================================================================
  // 3. LANDING PAGE: BOOK COVER & LATENT SIDEBAR
  // ============================================================================
  function initIndexBookCover() {
    const sidebar = document.querySelector('.site-sidebar');
    const cueBtn = document.getElementById('enterArchiveCue');
    const firstScrollSection = document.getElementById('curatedScrollSection');

    // Smooth scroll down to curated works on cue click
    if (cueBtn && firstScrollSection) {
      cueBtn.addEventListener('click', (e) => {
        e.preventDefault();
        firstScrollSection.scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Latent sidebar visibility check
    if (sidebar && sidebar.classList.contains('sidebar-latent')) {
      const checkSidebar = () => {
        const scrollPosition = window.scrollY || window.pageYOffset;
        const threshold = window.innerHeight * 0.45;
        if (scrollPosition > threshold) {
          sidebar.classList.add('is-visible');
        } else {
          sidebar.classList.remove('is-visible');
        }
      };
      window.addEventListener('scroll', checkSidebar, { passive: true });
      checkSidebar();
    }
  }

  // ============================================================================
  // 4. LANDING PAGE: DYNAMIC ATMOSPHERIC GRADIENT CONTRAST ON SCROLL
  // ============================================================================
  let currentActiveGradientLayer = 'a';
  let lastAppliedGradient = '';
  let lastAppliedTheme = '';
  const defaultPageGradient = 'radial-gradient(ellipse at 50% 30%, #F5EFE8 0%, #EAE0D5 55%, #D7C8B7 100%)';
  const defaultBg = '#EAE0D5';

  function initIndexCuratedScroll() {
    const workItems = document.querySelectorAll('.curated-work-item');
    if (!workItems.length || !window.ARTWORKS) return;

    // Initialize layer A as the base visible layer and layer B ready on top
    const layerA = document.querySelector('.gradient-layer-a');
    const layerB = document.querySelector('.gradient-layer-b');
    if (layerA) {
      layerA.style.background = defaultPageGradient;
      layerA.style.opacity = '1';
      layerA.style.zIndex = '1';
    }
    if (layerB) {
      layerB.style.opacity = '0';
      layerB.style.zIndex = '2';
    }
    lastAppliedGradient = defaultPageGradient;
    lastAppliedTheme = 'dark';

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const workId = entry.target.dataset.workId;
          const work = window.ARTWORKS.find(w => w.id === workId);
          if (work) {
            applyAtmosphere(work.bgColor, work.bgGradient, work.textColor);
          }
        }
      });
    }, {
      root: null,
      threshold: 0.15,
      rootMargin: '-25% 0px -25% 0px'
    });

    workItems.forEach(item => observer.observe(item));

    // Reset to default archival paper gradient when back up at the Book Cover
    const bookCover = document.querySelector('.book-cover');
    if (bookCover) {
      const coverObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.35) {
            applyAtmosphere(defaultBg, defaultPageGradient, 'dark');
          }
        });
      }, { threshold: 0.35 });
      coverObserver.observe(bookCover);
    }
  }

  function applyAtmosphere(bgColor, bgGradient, textColor) {
    const layerA = document.querySelector('.gradient-layer-a');
    const layerB = document.querySelector('.gradient-layer-b');
    const targetGradient = bgGradient || defaultPageGradient;

    if (targetGradient === lastAppliedGradient && textColor === lastAppliedTheme) {
      return;
    }
    lastAppliedGradient = targetGradient;
    lastAppliedTheme = textColor;

    // Pure top-layer dissolve: keep outgoing layer at opacity 1 underneath (z-index: 1)
    // and fade incoming layer from opacity 0 -> 1 on top (z-index: 2) so no base color bleeds through.
    if (layerA && layerB) {
      const activeLayer = currentActiveGradientLayer === 'a' ? layerA : layerB;
      const incomingLayer = currentActiveGradientLayer === 'a' ? layerB : layerA;

      activeLayer.style.zIndex = '1';
      activeLayer.style.opacity = '1';

      incomingLayer.style.transition = 'none';
      incomingLayer.style.zIndex = '2';
      incomingLayer.style.opacity = '0';
      incomingLayer.style.background = targetGradient;

      // Force reflow so the browser commits opacity: 0 before starting the slow dissolve
      void incomingLayer.offsetWidth;

      incomingLayer.style.transition = '';
      incomingLayer.style.opacity = '1';

      currentActiveGradientLayer = currentActiveGradientLayer === 'a' ? 'b' : 'a';
    }

    document.body.style.backgroundColor = bgColor;
    document.body.style.setProperty('--bg-current', bgColor);
    if (textColor === 'light') {
      document.body.classList.add('theme-dark');
      document.body.classList.remove('theme-light');
    } else {
      document.body.classList.add('theme-light');
      document.body.classList.remove('theme-dark');
    }
  }

  // ============================================================================
  // 5. GALLERY: ASYMMETRICAL MASONRY & DUAL FILTERING (ZERO LIBS)
  // ============================================================================
  function initGallery() {
    if (!window.ARTWORKS || !window.ARTWORKS.length) return;
    state.filteredWorks = [...window.ARTWORKS];

    buildFilterPills();
    renderMasonryGrid();
  }

  function buildFilterPills() {
    const yearContainer = document.getElementById('yearFilterPills');
    if (!yearContainer) return;

    // Collect unique years
    const uniqueYears = Array.from(new Set(window.ARTWORKS.map(w => w.year))).sort((a, b) => b - a);

    // Build Year Pills
    let yearHTML = `<button class="filter-pill is-active" data-filter-type="year" data-value="all">All Years</button>`;
    uniqueYears.forEach(year => {
      yearHTML += `<button class="filter-pill" data-filter-type="year" data-value="${year}">${year}</button>`;
    });
    yearContainer.innerHTML = yearHTML;

    // Event Delegation for Filter clicks
    document.querySelector('.filter-bar').addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;

      const type = pill.dataset.filterType;
      const value = pill.dataset.value;

      if (type === 'year') {
        yearContainer.querySelectorAll('.filter-pill').forEach(btn => btn.classList.remove('is-active'));
        pill.classList.add('is-active');
        state.currentFilterYear = value;
      }

      applyFilters();
    });
  }

  function applyFilters() {
    state.filteredWorks = window.ARTWORKS.filter(work => {
      const matchYear = state.currentFilterYear === 'all' || String(work.year) === String(state.currentFilterYear);
      return matchYear;
    });

    renderMasonryGrid();
  }

  // Bespoke Pure Vanilla Masonry Layout Engine (Calculated Multi-Column)
  function renderMasonryGrid() {
    const container = document.getElementById('masonryGallery');
    if (!container) return;

    if (state.filteredWorks.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px; font-family: var(--font-serif); font-style: italic; font-size: 1.3rem; color: var(--text-muted-dark); width: 100%;">
          No archival plates match the selected criteria.
        </div>
      `;
      return;
    }

    // Determine column count based on screen width
    const isMobile = window.innerWidth <= 768;
    const numColumns = isMobile ? 1 : 2;

    // Distribute works between columns preserving rhythm
    const columnBuckets = Array.from({ length: numColumns }, () => []);
    state.filteredWorks.forEach((work, index) => {
      const colIndex = index % numColumns;
      columnBuckets[colIndex].push(work);
    });

    // Render columns
    container.innerHTML = `
      <div class="masonry-columns-container">
        ${columnBuckets.map(bucket => `
          <div class="masonry-column">
            ${bucket.map(work => createMasonryCardHTML(work)).join('')}
          </div>
        `).join('')}
      </div>
    `;

    // Re-bind Lightbox Triggers
    container.querySelectorAll('.masonry-card').forEach(card => {
      card.addEventListener('click', () => {
        const workId = card.dataset.workId;
        const workIndex = state.filteredWorks.findIndex(w => w.id === workId);
        if (workIndex !== -1) {
          openLightbox(workIndex, 0, state.filteredWorks);
        }
      });
    });

    // Re-trigger ephemeral memory observation
    if (window.refreshMemoryObserver) {
      window.refreshMemoryObserver();
    }
  }

  function createMasonryCardHTML(work) {
    const mainImg = work.images[0] || { src: '', alt: work.title };
    return `
      <article class="masonry-card memory-surface" data-work-id="${work.id}" tabindex="0" role="button" aria-label="View ${work.title}">
        <div class="masonry-card-image-wrap">
          <img src="${mainImg.src}" alt="${escapeAttr(mainImg.alt)}" loading="lazy" />
        </div>
        <div class="masonry-card-meta">
          <div class="masonry-card-header">
            <h3 class="masonry-card-title">${work.title}</h3>
            <span class="masonry-card-year">${work.year}</span>
          </div>
          <p class="masonry-card-medium">${work.medium}</p>
          <span class="masonry-card-dims">${work.dimensions}</span>
          ${work.marginalia ? `<p class="masonry-card-marginalia-snippet">"${work.marginalia}"</p>` : ''}
        </div>
      </article>
    `;
  }

  // Re-layout masonry on window resize (debounce)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (document.getElementById('masonryGallery')) {
        renderMasonryGrid();
      }
    }, 200);
  });

  // ============================================================================
  // 6. MULTI-IMAGE LIGHTBOX & MARGINALIA MODAL
  // ============================================================================
  function initLightbox() {
    const modal = document.getElementById('artworkLightbox');
    if (!modal) return;

    // Attach click listeners to index curated scroll items
    document.querySelectorAll('.curated-work-figure, .curated-work-item .view-detail-btn').forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        const item = e.target.closest('.curated-work-item');
        if (!item) return;
        const workId = item.dataset.workId;
        const workIndex = window.ARTWORKS.findIndex(w => w.id === workId);
        if (workIndex !== -1) {
          openLightbox(workIndex, 0, window.ARTWORKS);
        }
      });
    });

    // Close buttons & backdrop
    const closeBtn = document.getElementById('lightboxCloseBtn');
    const backdrop = document.querySelector('.lightbox-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);

    // Prev / Next buttons
    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stepLightboxWork(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stepLightboxWork(1);
      });
    }

    // Keyboard Navigation
    window.addEventListener('keydown', (e) => {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightboxWork(-1);
      if (e.key === 'ArrowRight') stepLightboxWork(1);
      if (['1', '2', '3', '4'].includes(e.key)) {
        const viewIdx = parseInt(e.key, 10) - 1;
        switchLightboxImageView(viewIdx);
      }
    });

    // Touch Swipe Navigation for Mobile
    modal.addEventListener('touchstart', (e) => {
      state.touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    modal.addEventListener('touchend', (e) => {
      state.touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    }, { passive: true });
  }

  function handleSwipe() {
    const swipeThreshold = 50;
    if (state.touchEndX < state.touchStartX - swipeThreshold) {
      stepLightboxWork(1); // Swipe Left -> Next
    }
    if (state.touchEndX > state.touchStartX + swipeThreshold) {
      stepLightboxWork(-1); // Swipe Right -> Prev
    }
  }

  function openLightbox(workIndex, imageIndex = 0, currentWorkList = window.ARTWORKS) {
    const modal = document.getElementById('artworkLightbox');
    if (!modal) return;

    state.currentActiveList = currentWorkList;
    state.lightboxCurrentWorkIndex = workIndex;
    state.lightboxCurrentImageIndex = imageIndex;

    renderLightboxContent();
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  }

  function closeLightbox() {
    const modal = document.getElementById('artworkLightbox');
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function stepLightboxWork(step) {
    const list = state.currentActiveList || window.ARTWORKS;
    if (!list.length) return;
    let nextIndex = state.lightboxCurrentWorkIndex + step;
    if (nextIndex < 0) nextIndex = list.length - 1;
    if (nextIndex >= list.length) nextIndex = 0;
    state.lightboxCurrentWorkIndex = nextIndex;
    state.lightboxCurrentImageIndex = 0;
    renderLightboxContent();
  }

  function switchLightboxImageView(imageIndex) {
    const list = state.currentActiveList || window.ARTWORKS;
    const work = list[state.lightboxCurrentWorkIndex];
    if (!work || !work.images || !work.images[imageIndex]) return;
    state.lightboxCurrentImageIndex = imageIndex;
    renderLightboxContent();
  }

  function renderLightboxContent() {
    const list = state.currentActiveList || window.ARTWORKS;
    const work = list[state.lightboxCurrentWorkIndex];
    if (!work) return;

    const modal = document.getElementById('artworkLightbox');
    const imgEl = document.getElementById('lightboxActiveImg');
    const catalogEl = document.getElementById('lightboxCatalogNo');
    const titleEl = document.getElementById('lightboxTitle');
    const yearEl = document.getElementById('lightboxYear');
    const mediumEl = document.getElementById('lightboxMedium');
    const dimsEl = document.getElementById('lightboxDims');
    const marginaliaEl = document.getElementById('lightboxMarginalia');
    const switcherEl = document.getElementById('lightboxViewsSwitcher');

    // Adapt modal theme & atmospheric colors
    modal.style.setProperty('--bg-current', work.bgColor || '#1C1A17');
    if (work.bgGradient) {
      modal.style.setProperty('--bg-gradient', work.bgGradient);
    }
    if (work.textColor === 'light') {
      modal.classList.add('theme-dark');
      modal.classList.remove('theme-light');
    } else {
      modal.classList.add('theme-light');
      modal.classList.remove('theme-dark');
    }

    // Active image
    const images = work.images || [];
    const currentImg = images[state.lightboxCurrentImageIndex] || images[0];
    if (imgEl && currentImg) {
      imgEl.src = currentImg.src;
      imgEl.alt = currentImg.alt || work.title;
    }

    // Metadata & Marginalia
    if (catalogEl) catalogEl.textContent = work.catalogNumber || `PL-${work.year}`;
    if (titleEl) titleEl.textContent = work.title;
    if (yearEl) yearEl.textContent = work.year;
    if (mediumEl) mediumEl.textContent = work.medium;
    if (dimsEl) dimsEl.textContent = work.dimensions;
    if (marginaliaEl) marginaliaEl.textContent = `"${work.marginalia || ''}"`;

    // Multi-Image Views Switcher buttons
    if (switcherEl) {
      if (images.length > 1) {
        switcherEl.style.display = 'flex';
        switcherEl.innerHTML = images.map((img, idx) => `
          <button class="view-thumb-btn ${idx === state.lightboxCurrentImageIndex ? 'is-active' : ''}" data-view-idx="${idx}">
            ${img.label || `View ${idx + 1}`}
          </button>
        `).join('');

        switcherEl.querySelectorAll('.view-thumb-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const idx = parseInt(e.currentTarget.dataset.viewIdx, 10);
            switchLightboxImageView(idx);
          });
        });
      } else {
        switcherEl.style.display = 'none';
        switcherEl.innerHTML = '';
      }
    }
  }

  // ============================================================================
  // 7. CONTACT: "COPIED TO MEMORY" CLIPBOARD SYSTEM
  // ============================================================================
  function initContactClipboard() {
    const copyBtn = document.getElementById('copyEmailBtn');
    const emailText = document.getElementById('contactEmailText');
    const feedback = document.getElementById('clipboardFeedback');
    if (!copyBtn || !emailText) return;

    copyBtn.addEventListener('click', async () => {
      const email = emailText.textContent.trim();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          // Fallback for older environments
          const textArea = document.createElement('textarea');
          textArea.value = email;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }

        if (feedback) {
          feedback.textContent = 'Copied to memory';
          feedback.classList.add('is-visible');
          setTimeout(() => {
            feedback.classList.remove('is-visible');
          }, 2400);
        }
      } catch (err) {
        if (feedback) {
          feedback.textContent = 'Email address ready';
          feedback.classList.add('is-visible');
        }
      }
    });
  }

  // ============================================================================
  // 8. BFA REVIEW PAGE (ISOLATED RUBRIC & 1920PX MODAL)
  // ============================================================================
  function initBfaPage() {
    if (!window.BFA_DATA) return;

    const fndContainer = document.getElementById('bfaFoundationWorks');
    const advContainer = document.getElementById('bfaAdvancedWorks');
    const modal = document.getElementById('bfaCaptureModal');
    const modalImg = document.getElementById('bfaModalImg');
    const modalCap = document.getElementById('bfaModalCaption');
    const fullImgBtn = document.getElementById('bfaModalFullImgBtn');
    const closeBtn = document.getElementById('bfaModalCloseBtn');

    // Populate Foundation Works (Up to 6)
    if (fndContainer && window.BFA_DATA.foundationWorks) {
      fndContainer.innerHTML = window.BFA_DATA.foundationWorks.map(work => createBfaRowHTML(work)).join('');
    }

    // Populate Advanced Works (10 to 15)
    if (advContainer && window.BFA_DATA.advancedWorks) {
      advContainer.innerHTML = window.BFA_DATA.advancedWorks.map(work => createBfaRowHTML(work)).join('');
    }

    // Bind 1920px click modal
    document.querySelectorAll('.bfa-image-column').forEach(col => {
      col.addEventListener('click', () => {
        const fullSrc = col.dataset.fullSrc;
        const caption = col.dataset.caption;
        if (modal && modalImg) {
          modalImg.src = fullSrc;
          if (fullImgBtn) fullImgBtn.href = fullSrc;
          if (modalCap) modalCap.textContent = caption;
          modal.classList.add('is-open');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
      });
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          modal.classList.remove('is-open');
          document.body.style.overflow = '';
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if (modal && modal.classList.contains('is-open') && e.key === 'Escape') {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
      }
    });
  }

  function createBfaRowHTML(work) {
    return `
      <div class="bfa-work-row">
        <!-- Left Column: Uncropped Image with Click-to-View Modal -->
        <div class="bfa-image-column" data-full-src="${work.image}" data-caption="${escapeAttr(work.title)} (${work.dimensions}) — ${escapeAttr(work.materials)}" tabindex="0" role="button" aria-label="Inspect full image of ${work.title}">
          <img src="${work.image}" alt="${escapeAttr(work.alt || work.title)}" loading="lazy" />
        </div>

        <!-- Right Column: The 6 Rubric Fields -->
        <div class="bfa-meta-column">
          <div class="bfa-meta-field">
            <span class="bfa-field-label">Student Name:</span>
            <span class="bfa-field-value">${work.studentName}</span>
          </div>
          <div class="bfa-meta-field">
            <span class="bfa-field-label">Title of Work:</span>
            <span class="bfa-field-value italic">${work.title}</span>
          </div>
          <div class="bfa-meta-field">
            <span class="bfa-field-label">Title of Class:</span>
            <span class="bfa-field-value">${work.courseTitle}</span>
          </div>
          <div class="bfa-meta-field">
            <span class="bfa-field-label">Semester / Year:</span>
            <span class="bfa-field-value">${work.semester}</span>
          </div>
          <div class="bfa-meta-field">
            <span class="bfa-field-label">Materials:</span>
            <span class="bfa-field-value">${work.materials}</span>
          </div>
          <div class="bfa-meta-field">
            <span class="bfa-field-label">Dimensions:</span>
            <span class="bfa-field-value">${work.dimensions}</span>
          </div>
        </div>
      </div>
    `;
  }

  // --- ESCAPE HELPER ---
  function escapeAttr(str) {
    if (!str) return '';
    return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

})();
