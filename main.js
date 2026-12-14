(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 1. Unified Collapsing Header & Multi-Dropdown Navigation ──────────
  const siteHeader = document.getElementById('site-header');
  function updateHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  updateHeaderState();

  const dropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));
  function closeAllDropdowns(except = null) {
    dropdowns.forEach((drop) => {
      if (drop === except) return;
      drop.classList.remove('is-open');
      const btn = drop.querySelector('button[aria-expanded]');
      btn?.setAttribute('aria-expanded', 'false');
    });
  }

  dropdowns.forEach((drop) => {
    const btn = drop.querySelector('button[aria-expanded]');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !drop.classList.contains('is-open');
      closeAllDropdowns(willOpen ? drop : null);
      drop.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
    drop.querySelectorAll('.nav-dropdown-panel a').forEach((link) => {
      link.addEventListener('click', () => closeAllDropdowns());
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
      closeAllDropdowns();
    }
  });

  // ── 2. Full-Screen Royal Navy Mobile Drawer & Accordions ────────────
  const mobileMenuBtn  = document.getElementById('mobile-menu-btn');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const drawer         = document.getElementById('mobile-drawer');
  const drawerLinks    = document.querySelectorAll('#mobile-drawer a.drawer-link');
  let isDrawerOpen     = false;

  function openMobileDrawer() {
    if (!drawer) return;
    isDrawerOpen = true;
    mobileMenuBtn?.classList.add('active');
    mobileMenuBtn?.setAttribute('aria-expanded', 'true');
    drawer.classList.remove('opacity-0', 'pointer-events-none');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
  }

  function closeMobileDrawer() {
    if (!drawer) return;
    isDrawerOpen = false;
    mobileMenuBtn?.classList.remove('active');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    drawer.classList.add('opacity-0', 'pointer-events-none');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('overflow-hidden');
  }

  mobileMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    isDrawerOpen ? closeMobileDrawer() : openMobileDrawer();
  });
  drawerCloseBtn?.addEventListener('click', closeMobileDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeMobileDrawer));

  document.querySelectorAll('[data-accordion-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      panel.classList.toggle('hidden', expanded);
      btn.querySelector('[data-accordion-caret]')?.classList.toggle('rotate-180', !expanded);
    });
  });

  // ── 3. Sticky Section Sub-Navigation Scroll Highlight ───────────────
  const subnavTabs = Array.from(document.querySelectorAll('.subnav-tab'));
  const subnavAnchorTabs = subnavTabs.filter((tab) => (tab.getAttribute('href') || '').startsWith('#'));

  function updateSubnavActive() {
    if (!subnavAnchorTabs.length) return;
    const offset = window.scrollY + 180;
    let activeTab = subnavAnchorTabs[0];
    subnavAnchorTabs.forEach((tab) => {
      const target = document.querySelector(tab.getAttribute('href'));
      if (target && target.offsetTop <= offset) {
        activeTab = tab;
      }
    });
    subnavAnchorTabs.forEach((tab) => {
      tab.classList.toggle('is-active', tab === activeTab);
    });
  }

  // ── 4. Hero Carousel (Homepage) ─────────────────────────────────────
  const slides       = document.querySelectorAll('.hero-slide');
  const progressBars = document.querySelectorAll('.slide-progress-bar span');
  if (slides.length) {
    let currentSlide     = 0;
    let paused           = prefersReducedMotion;
    let intervalId       = null;
    let progressVal      = 0;
    let progressInterval = null;
    const DURATION       = 6000;
    const TICK           = 50;

    function updateProgressBars() {
      progressBars.forEach((bar, idx) => {
        if (idx < currentSlide) {
          bar.style.width = '100%';
        } else if (idx === currentSlide) {
          bar.style.width = (paused ? 100 : Math.min(progressVal, 100)) + '%';
        } else {
          bar.style.width = '0%';
        }
      });
    }

    function goToSlide(index) {
      slides[currentSlide].classList.remove('active');
      currentSlide = (index + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      resetProgress();
    }

    function resetProgress() {
      progressVal = 0;
      updateProgressBars();
      clearInterval(progressInterval);
      if (!paused) startProgress();
    }

    function startProgress() {
      progressInterval = setInterval(() => {
        progressVal += (TICK / DURATION) * 100;
        updateProgressBars();
      }, TICK);
    }

    function startAutoplay() {
      clearInterval(intervalId);
      if (prefersReducedMotion) return;
      intervalId = setInterval(() => {
        if (!paused) goToSlide(currentSlide + 1);
      }, DURATION);
    }

    const handlePrev = () => { goToSlide(currentSlide - 1); startAutoplay(); };
    const handleNext = () => { goToSlide(currentSlide + 1); startAutoplay(); };

    window.goToSlide = goToSlide;
    document.getElementById('prev-slide')?.addEventListener('click', handlePrev);
    document.getElementById('next-slide')?.addEventListener('click', handleNext);

    const heroEl = document.getElementById('hero-section');
    let touchStartX = 0;
    heroEl?.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    heroEl?.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 40) diff < 0 ? handleNext() : handlePrev();
    }, { passive: true });

    document.getElementById('pause-btn')?.addEventListener('click', () => {
      paused = !paused;
      document.getElementById('pause-icon')?.classList.toggle('hidden', paused);
      document.getElementById('play-icon')?.classList.toggle('hidden', !paused);
      if (paused) clearInterval(progressInterval);
      else startProgress();
      updateProgressBars();
    });

    startAutoplay();
    resetProgress();
  }

  // ── 5. Editorial Scroll Reveal, Plate Reveal, Rule Draw & Counters ──
  let countersAnimated = false;
  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;
    document.querySelectorAll('.stat-counter').forEach((counter) => {
      const target = +counter.getAttribute('data-target');
      if (!target) return;
      if (prefersReducedMotion) {
        counter.textContent = target;
        return;
      }
      const duration = 1400;
      const startTime = performance.now();
      function updateNumber(currentTime) {
        const progress = Math.min((currentTime - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(updateNumber);
        else counter.textContent = target;
      }
      requestAnimationFrame(updateNumber);
    });
  }

  const editorialTargets = Array.from(document.querySelectorAll('.reveal, .plate-reveal, .draw-x, .draw-y'));
  function revealElement(el) {
    if (!el || el.classList.contains('in-view')) return;
    el.classList.add('in-view');
    if (el.id === 'stats-strip' || el.querySelector('.stat-counter')) {
      animateCounters();
    }
  }

  function checkVisibleEditorialTargets() {
    const triggerBottom = window.innerHeight * 0.96;
    editorialTargets.forEach((el) => {
      if (el.classList.contains('in-view')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= triggerBottom && rect.bottom >= 0) {
        revealElement(el);
      }
    });
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    editorialTargets.forEach(revealElement);
    animateCounters();
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealElement(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -24px 0px' });

    editorialTargets.forEach((el) => revealObserver.observe(el));
    window.addEventListener('scroll', checkVisibleEditorialTargets, { passive: true });
    checkVisibleEditorialTargets();
  }

  // ── 6. Right-Edge Scroll-Spy Bookmark Ribbon (Homepage) ─────────────
  const scrollBookmark = document.getElementById('scroll-bookmark');
  const spySections    = ['home', 'about', 'admission', 'leadership', 'gallery', 'contact'];
  const spyTicks       = document.querySelectorAll('.spy-tick');
  const ribbonFill     = document.getElementById('bookmark-ribbon-fill');

  function updateScrollSpy() {
    if (!scrollBookmark) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPct = docHeight > 0 ? Math.min(Math.max((window.scrollY / docHeight) * 100, 12), 100) : 12;
    if (ribbonFill) ribbonFill.style.height = scrollPct.toFixed(1) + '%';

    let activeId = 'home';
    const offset = window.scrollY + window.innerHeight * 0.32;
    spySections.forEach((id) => {
      const targetEl = id === 'home' ? document.getElementById('hero-section') : document.getElementById(id);
      if (targetEl && targetEl.offsetTop <= offset) {
        activeId = id;
      }
    });

    spyTicks.forEach((tick) => {
      const isMatch = tick.getAttribute('data-spy-target') === activeId;
      tick.classList.toggle('text-accent', isMatch);
      tick.classList.toggle('text-ink-faint', !isMatch);
      const labelEl = tick.querySelector('.spy-label');
      const lineEl  = tick.querySelector('.spy-line');
      if (labelEl) {
        labelEl.classList.toggle('text-accent', isMatch);
        labelEl.classList.toggle('border-accent/40', isMatch);
      }
      if (lineEl) {
        lineEl.classList.toggle('w-5', isMatch);
        lineEl.classList.toggle('w-3', !isMatch);
        lineEl.classList.toggle('h-[2px]', isMatch);
        lineEl.classList.toggle('h-[1px]', !isMatch);
      }
    });
  }
  updateScrollSpy();

  window.addEventListener('scroll', () => {
    updateHeaderState();
    updateScrollSpy();
    updateSubnavActive();
  }, { passive: true });

  // ── 7. Bottom-Right Radial Contact Dock ─────────────────────────────
  const radialDock    = document.getElementById('radial-dock');
  const dockToggleBtn = document.getElementById('dock-toggle-btn');
  const dockScrim     = document.getElementById('dock-scrim');
  const dockIconOpen  = document.getElementById('dock-icon-open');
  const dockIconClose = document.getElementById('dock-icon-close');
  let isDockOpen      = false;

  function setDockOpen(open) {
    if (!radialDock) return;
    isDockOpen = open;
    radialDock.classList.toggle('dock-open', open);
    dockToggleBtn?.setAttribute('aria-expanded', String(open));
    dockIconOpen?.classList.toggle('hidden', open);
    dockIconClose?.classList.toggle('hidden', !open);
    dockScrim?.classList.toggle('opacity-0', !open);
    dockScrim?.classList.toggle('pointer-events-none', !open);
    dockScrim?.classList.toggle('opacity-100', open);
    dockScrim?.classList.toggle('pointer-events-auto', open);
  }

  dockToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    setDockOpen(!isDockOpen);
  });
  dockScrim?.addEventListener('click', () => setDockOpen(false));
  document.querySelectorAll('#radial-dock .dock-nav-link').forEach((link) => {
    link.addEventListener('click', () => setDockOpen(false));
  });

  // ── 8. Video Modal (Homepage) ───────────────────────────────────────
  const videoModal = document.getElementById('video-modal');
  const modalTitle = document.getElementById('modal-title');
  function openVideoModal(title) {
    if (!videoModal || !modalTitle) return;
    modalTitle.textContent = title;
    videoModal.classList.remove('hidden');
    videoModal.classList.add('flex');
  }
  function closeVideoModal() {
    if (!videoModal) return;
    videoModal.classList.add('hidden');
    videoModal.classList.remove('flex');
  }
  window.openVideoModal = openVideoModal;
  window.closeVideoModal = closeVideoModal;
  videoModal?.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  // ── 9. News & Events Category Filters (news.html) ───────────────────
  const filterBtns  = Array.from(document.querySelectorAll('[data-news-filter]'));
  const newsCards   = Array.from(document.querySelectorAll('[data-news-category]'));
  const emptyState  = document.getElementById('news-empty-state');

  if (filterBtns.length && newsCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-news-filter');
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('bg-primary', active);
          b.classList.toggle('text-on-primary', active);
          b.classList.toggle('border-primary', active);
          b.classList.toggle('bg-background', !active);
          b.classList.toggle('text-ink-muted', !active);
          b.classList.toggle('border-border', !active);
          b.classList.toggle('hover:text-primary', !active);
        });

        let visibleCount = 0;
        newsCards.forEach((card) => {
          const cat = card.getAttribute('data-news-category');
          const match = selected === 'all' || cat === selected;
          card.classList.toggle('hidden', !match);
          if (match) visibleCount += 1;
        });

        emptyState?.classList.toggle('hidden', visibleCount > 0);
      });
    });
  }

  // ── 10. Admissions Enquiry Form via FormSubmit (admissions.html) ─────
  const FORMSUBMIT_AJAX_URL = 'https://formsubmit.co/ajax/st.josephpublicschoolbegusarai@gmail.com';
  const enquiryForm    = document.getElementById('admissions-enquiry-form');
  const enquirySuccess = document.getElementById('enquiry-confirmation');
  const enquiryError   = document.getElementById('enquiry-error');
  const submitBtn      = document.getElementById('enquiry-submit-btn');
  const submitLabel    = document.getElementById('enquiry-submit-label');

  enquiryForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!enquiryForm.checkValidity()) {
      enquiryForm.reportValidity();
      return;
    }

    const parentName = document.getElementById('parent-name')?.value?.trim() || 'Parent';
    const classLevel = document.getElementById('applying-class')?.value || 'selected class';
    const summaryEl  = document.getElementById('enquiry-confirmation-text');

    enquiryError?.classList.add('hidden');
    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending Enquiry...';

    try {
      const formData = new FormData(enquiryForm);
      const response = await fetch(FORMSUBMIT_AJAX_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const result = await response.json().catch(() => ({}));
      const isSuccess = response.ok && (result.success === true || result.success === 'true');

      if (isSuccess) {
        if (summaryEl) {
          summaryEl.textContent = `Thank you, ${parentName}. Your enquiry for ${classLevel} has been sent to our Admissions Office (st.josephpublicschoolbegusarai@gmail.com). Our team will contact you during office hours (09:00 AM – 04:00 PM, Mon–Sat), or reach us at +91 8404900550.`;
        }
        enquiryForm.classList.add('hidden');
        enquirySuccess?.classList.remove('hidden');
        enquirySuccess?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'nearest' });
      } else {
        const msg = result.message || 'Unable to submit right now. Please try again or call +91 8404900550 / +91 8404900553.';
        if (enquiryError) {
          enquiryError.textContent = msg;
          enquiryError.classList.remove('hidden');
        }
      }
    } catch {
      if (enquiryError) {
        enquiryError.textContent = 'Network error while sending enquiry. Please try again or call our office at +91 8404900550 / +91 8404900553.';
        enquiryError.classList.remove('hidden');
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = 'Submit Admission Enquiry';
    }
  });

  document.getElementById('enquiry-reset-btn')?.addEventListener('click', () => {
    enquiryForm?.reset();
    enquiryError?.classList.add('hidden');
    enquirySuccess?.classList.add('hidden');
    enquiryForm?.classList.remove('hidden');
  });

  // ── 11. Per-Tab Admissions Modal Popup (Delayed 10s) ──────────────────
  const POPUP_STORAGE_KEY = 'sjps_admissions_popup_seen';
  let admissionsPopupEl = null;
  let isAdmissionsPopupOpen = false;

  try {
    window.localStorage.removeItem(POPUP_STORAGE_KEY);
  } catch {
    // Clean up legacy localStorage flag if restricted
  }

  function hasSeenAdmissionsPopup() {
    try {
      return window.sessionStorage.getItem(POPUP_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function markAdmissionsPopupSeen() {
    try {
      window.sessionStorage.setItem(POPUP_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function closeAdmissionsPopup() {
    if (!admissionsPopupEl || !isAdmissionsPopupOpen) return;
    isAdmissionsPopupOpen = false;
    admissionsPopupEl.classList.remove('is-open');
    admissionsPopupEl.setAttribute('aria-hidden', 'true');
    if (!isDrawerOpen) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  function buildAdmissionsPopup() {
    const wrapper = document.createElement('div');
    wrapper.id = 'admissions-popup';
    wrapper.className = 'fixed inset-0 z-[70] bg-scrim/65 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6';
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'true');
    wrapper.setAttribute('aria-labelledby', 'admissions-popup-title');
    wrapper.setAttribute('aria-hidden', 'true');

    wrapper.innerHTML = `
      <div id="admissions-popup-card" class="relative w-full max-w-[34rem] cloth rounded-md border border-white/20 shadow-[0_32px_80px_-24px_var(--color-primary-deep)] overflow-hidden p-7 sm:p-10">
        <img src="assets/images/school/sjps-logo.png" alt="" aria-hidden="true" class="pointer-events-none select-none absolute -right-12 -top-4 w-72 sm:w-80 opacity-[0.06] mix-blend-screen invert grayscale" />

        <div class="relative z-10 flex items-start justify-between gap-4">
          <div class="label text-on-primary-muted tracking-[0.16em] pt-1">Admissions 2027–28</div>
          <button id="admissions-popup-close" type="button" class="w-10 h-10 rounded-sm border border-white/60 text-on-primary flex items-center justify-center hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-accent transition-colors flex-shrink-0" aria-label="Close admissions popup">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.75" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="relative z-10 mt-1">
          <h2 id="admissions-popup-title" class="font-display text-3xl sm:text-[2.25rem] font-extrabold text-on-primary tracking-tight leading-[1.08]">
            Admissions are open.
          </h2>
          <p class="mt-4 text-sm sm:text-[15px] text-on-primary-muted leading-relaxed max-w-md">
            Admissions for the 2027–28 session are open from Pre-Nursery to Class XII. Ask us about classes, seats and streams, or come and see our Begusarai campus for yourself.
          </p>

          <div class="flex flex-wrap items-center gap-3.5 mt-7">
            <a href="admissions.html#enquire" class="admissions-popup-action btn-editorial btn-editorial-paper text-sm">
              <span>Enquire Now</span>
              <span aria-hidden="true">→</span>
            </a>
            <a href="admissions.html#how-to-apply" class="admissions-popup-action btn-editorial btn-editorial-cloth-outline text-sm">
              <span>Book a campus visit</span>
            </a>
          </div>

          <div class="border-t border-white/20 mt-7 pt-6">
            <div class="label text-on-primary-muted text-[11px] tracking-[0.16em] mb-3">Call the Admissions Office</div>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm sm:text-base font-display font-bold text-on-primary">
              <a href="tel:+918404900550" class="admissions-popup-action inline-flex items-center gap-2 hover:text-on-primary-muted transition-colors">
                <svg class="w-4 h-4 text-on-primary-muted flex-shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/></svg>
                <span>+91 8404900550</span>
              </a>
              <a href="tel:+918404900553" class="admissions-popup-action inline-flex items-center gap-2 hover:text-on-primary-muted transition-colors">
                <svg class="w-4 h-4 text-on-primary-muted flex-shrink-0" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/></svg>
                <span>+91 8404900553</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    `;

    wrapper.addEventListener('click', (e) => {
      if (e.target === wrapper) closeAdmissionsPopup();
    });
    wrapper.querySelector('#admissions-popup-close')?.addEventListener('click', closeAdmissionsPopup);
    wrapper.querySelectorAll('.admissions-popup-action').forEach((el) => {
      el.addEventListener('click', closeAdmissionsPopup);
    });

    document.body.appendChild(wrapper);
    return wrapper;
  }

  function showAdmissionsPopup() {
    if (isDrawerOpen || isDockOpen) {
      window.setTimeout(showAdmissionsPopup, 1500);
      return;
    }
    if (!admissionsPopupEl) {
      admissionsPopupEl = buildAdmissionsPopup();
    }
    markAdmissionsPopupSeen();
    isAdmissionsPopupOpen = true;
    admissionsPopupEl.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
    requestAnimationFrame(() => {
      admissionsPopupEl?.classList.add('is-open');
    });
  }

  if (!hasSeenAdmissionsPopup()) {
    window.setTimeout(showAdmissionsPopup, 10000);
  }

  // Global Escape handler
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (isAdmissionsPopupOpen) closeAdmissionsPopup();
    if (isDrawerOpen) closeMobileDrawer();
    if (isDockOpen) setDockOpen(false);
    closeAllDropdowns();
    if (videoModal && !videoModal.classList.contains('hidden')) closeVideoModal();
  });
})();
