/* D'TANIQUE ads landing page: lean controller (vanilla JS) */
(() => {
  'use strict';

  const D = {
    phoneHref: '+910000000000',
    whatsappNumber: '910000000000',
  };
  const C = Object.assign({}, D, window.PAGE_CONFIG || {});
  document.documentElement.classList.add('js');

  const track = (name, extra) => {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, Object.assign({ treatment: C.treatmentName, page: C.pageSlug }, extra));
  };
  const waUrl = () => `https://wa.me/${C.whatsappNumber}?text=${encodeURIComponent(C.whatsappDefaultMessage)}`;

  document.querySelectorAll('[data-call]').forEach((a) => { a.href = `tel:${C.phoneHref}`; a.addEventListener('click', () => track('call_click')); });
  document.querySelectorAll('[data-wa]').forEach((a) => { a.href = waUrl(); a.target = '_blank'; a.rel = 'noopener'; a.addEventListener('click', () => track('whatsapp_click')); });
  document.querySelectorAll('[data-book]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const f = document.getElementById('book');
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => document.getElementById('fullName').focus({ preventScroll: true }), 500);
    track('book_click');
  }));
  const y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();

  /* scroll reveal + step line */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.15 }) : null;
  /* word-by-word masked heading reveal */
  document.querySelectorAll('[data-words]').forEach((h) => {
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w, k) => `<span class="w" aria-hidden="true"><span class="wi" style="--k:${k}">${w}</span></span>`).join(' ');
  });
  document.querySelectorAll('.rv, [data-words]').forEach((el) => {
    if (!io) { el.classList.add('in'); return; }
    io.observe(el);
  });

  /* self-drawing gold timeline (scroll-linked) */
  const tl = document.getElementById('tl'), fill = document.getElementById('fill');
  if (tl && fill) {
    const steps = [...tl.querySelectorAll('.jstep')];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wide = window.matchMedia('(min-width: 901px)');
    const update = () => {
      const r = tl.getBoundingClientRect(), vh = window.innerHeight;
      const span = wide.matches ? vh * 0.45 + r.height * 0.35 : r.height * 0.72 + vh * 0.15;
      const p = still ? 1 : Math.min(1, Math.max(0, (vh * 0.85 - r.top) / Math.max(1, span)));
      fill.style.transform = wide.matches ? `scaleX(${p.toFixed(4)})` : `scaleY(${p.toFixed(4)})`;
      steps.forEach((s, i) => s.classList.toggle('is-reached', p >= (i / Math.max(1, steps.length - 1)) * 0.92));
    };
    let tick = false;
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } };
    update();
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on, { passive: true });
  }

  /* treatment area tabs */
  const areaTabs = [...document.querySelectorAll('.area-tab')];
  const areaImageWrap = document.querySelector('.area-image');
  const areaImage = document.getElementById('area-image');
  const areaCaption = document.getElementById('area-caption');
  const areaPanel = document.getElementById('area-panel');

  if (areaTabs.length && areaImage && areaCaption && areaPanel) {
    const selectArea = (tab) => {
      areaTabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-selected', String(selected));
        item.tabIndex = selected ? 0 : -1;
      });

      areaPanel.setAttribute('aria-labelledby', tab.id);
      areaImageWrap.classList.add('changing');
      window.setTimeout(() => {
        areaImage.src = tab.dataset.image;
        areaImage.alt = `Laser hair removal treatment for ${tab.dataset.area}`;
        areaCaption.textContent = tab.dataset.area;
        areaImageWrap.classList.remove('changing');
      }, 180);
    };

    const tabsWrap = document.querySelector('.areas-tabs-wrap');
    let areaTimer;
    let areaIndex = 0;

    const startAreaRotation = () => {
      window.clearInterval(areaTimer);
      areaTimer = window.setInterval(() => {
        areaIndex = (areaIndex + 1) % areaTabs.length;
        selectArea(areaTabs[areaIndex]);
      }, 3500);
    };

    const stopAreaRotation = () => window.clearInterval(areaTimer);

    areaTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        areaIndex = index;
        selectArea(tab);
        startAreaRotation();
      });
      tab.addEventListener('keydown', (event) => {
        if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        let next = index;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % areaTabs.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + areaTabs.length) % areaTabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = areaTabs.length - 1;
        areaTabs[next].focus();
        areaIndex = next;
        selectArea(areaTabs[next]);
      });
    });

    if (tabsWrap) {
      tabsWrap.addEventListener('mouseenter', stopAreaRotation);
      tabsWrap.addEventListener('mouseleave', startAreaRotation);
      tabsWrap.addEventListener('focusin', stopAreaRotation);
      tabsWrap.addEventListener('focusout', (event) => {
        if (!tabsWrap.contains(event.relatedTarget)) startAreaRotation();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAreaRotation();
      else startAreaRotation();
    });

    startAreaRotation();
  }

  /* mobile sticky bar appears after hero */
  const bar = document.getElementById('bar'), hero = document.getElementById('hero');
  if (bar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => bar.classList.toggle('show', !e.isIntersecting), { threshold: 0 }).observe(hero);
  }

})();

/* D'TANIQUE – Multi-page enhancements */
(() => {
  'use strict';

  /* 1. Mobile navigation drawer toggle */
  const toggle = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mob-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
    });
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    });
  }

  /* 2. Interactive Treatments Atelier Showcase & Category Filter */
  const filterBtns = [...document.querySelectorAll('.filter-btn')];
  const rows = [...document.querySelectorAll('.atelier-row')];
  const countLabel = document.getElementById('treatment-count');
  const stage = document.getElementById('atelier-stage');

  if (rows.length) {
    const stageFrame = document.getElementById('stage-media-frame');
    const stageImg = document.getElementById('stage-img');
    const stageFallback = document.getElementById('stage-fallback-title');
    const stageIndex = document.getElementById('stage-index');
    const stageMeta = document.getElementById('stage-meta');
    const stageTitle = document.getElementById('stage-title');
    const stageDesc = document.getElementById('stage-desc');
    const stagePoints = document.getElementById('stage-points');
    const stageCta = document.getElementById('stage-cta');
    const stageCtaLabel = document.getElementById('stage-cta-label');
    const stageCounter = document.getElementById('stage-counter');
    const prevBtn = document.getElementById('stage-prev');
    const nextBtn = document.getElementById('stage-next');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let switchTimer;

    const getVisibleRows = () => rows.filter((r) => !r.hidden);

    const updateStageContent = (row, visibleRows) => {
      if (!stage) return;
      const d = row.dataset;
      if (stageImg) {
        if (stageFrame) stageFrame.classList.remove('is-fallback');
        stageImg.src = d.img || '';
        stageImg.alt = d.alt || d.title || 'Treatment at D\'TANIQUE';
      }
      if (stageFallback) stageFallback.textContent = d.title || '';
      if (stageIndex) stageIndex.textContent = d.index || '';
      if (stageMeta) stageMeta.textContent = d.meta || '';
      if (stageTitle) stageTitle.textContent = d.title || '';
      if (stageDesc) stageDesc.textContent = d.desc || '';
      if (stageCta) stageCta.href = d.href || '#';
      if (stageCtaLabel) stageCtaLabel.textContent = d.cta || 'Explore Treatment';
      if (stagePoints) {
        const items = (d.focus || '')
          .split('·')
          .map((item) => item.trim())
          .filter(Boolean);
        stagePoints.innerHTML = '';
        items.forEach((txt) => {
          const li = document.createElement('li');
          li.textContent = txt;
          stagePoints.appendChild(li);
        });
      }
      if (stageCounter) {
        const pos = Math.max(1, visibleRows.indexOf(row) + 1);
        const total = visibleRows.length;
        stageCounter.textContent = `Treatment ${String(pos).padStart(2, '0')} of ${String(total).padStart(2, '0')}`;
      }
    };

    const selectRow = (targetRow, animate = true) => {
      if (!targetRow) return;
      const visibleRows = getVisibleRows();
      rows.forEach((r) => {
        const active = r === targetRow;
        r.classList.toggle('is-active', active);
        const btn = r.querySelector('.atelier-trigger');
        if (btn) btn.setAttribute('aria-selected', String(active));
      });

      if (!stage) return;
      window.clearTimeout(switchTimer);
      if (animate && !reducedMotion) {
        stage.classList.add('is-switching');
        switchTimer = window.setTimeout(() => {
          updateStageContent(targetRow, visibleRows);
          stage.classList.remove('is-switching');
        }, 150);
      } else {
        stage.classList.remove('is-switching');
        updateStageContent(targetRow, visibleRows);
      }
    };

    rows.forEach((row) => {
      const trigger = row.querySelector('.atelier-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        if (!row.classList.contains('is-active')) {
          selectRow(row, true);
        }
      });

      trigger.addEventListener('keydown', (event) => {
        const visible = getVisibleRows();
        const idx = visible.indexOf(row);
        if (idx === -1) return;
        let nextIdx = -1;
        if (event.key === 'ArrowDown') nextIdx = (idx + 1) % visible.length;
        else if (event.key === 'ArrowUp') nextIdx = (idx - 1 + visible.length) % visible.length;
        else if (event.key === 'Home') nextIdx = 0;
        else if (event.key === 'End') nextIdx = visible.length - 1;
        if (nextIdx !== -1) {
          event.preventDefault();
          const nextRow = visible[nextIdx];
          selectRow(nextRow, true);
          nextRow.querySelector('.atelier-trigger')?.focus();
        }
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const visible = getVisibleRows();
        if (!visible.length) return;
        const curr = visible.findIndex((r) => r.classList.contains('is-active'));
        const prevIdx = curr <= 0 ? visible.length - 1 : curr - 1;
        selectRow(visible[prevIdx], true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const visible = getVisibleRows();
        if (!visible.length) return;
        const curr = visible.findIndex((r) => r.classList.contains('is-active'));
        const nextIdx = curr === -1 ? 0 : (curr + 1) % visible.length;
        selectRow(visible[nextIdx], true);
      });
    }

    if (filterBtns.length) {
      const applyFilter = (cat) => {
        let firstVisible = null;
        let visibleCount = 0;
        rows.forEach((row) => {
          const cats = (row.dataset.category || '').split(/\s+/);
          const match = cat === 'all' || cats.includes(cat);
          row.hidden = !match;
          if (match) {
            visibleCount += 1;
            if (!firstVisible) firstVisible = row;
          }
        });

        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
        if (countLabel) {
          countLabel.textContent = `${visibleCount} treatment${visibleCount === 1 ? '' : 's'} shown`;
        }

        const currentActive = rows.find((r) => r.classList.contains('is-active') && !r.hidden);
        if (currentActive) {
          selectRow(currentActive, false);
        } else if (firstVisible) {
          selectRow(firstVisible, true);
        }
      };

      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'));
      });
    }
  }

  /* 3. Image fallback handler */
  document.querySelectorAll('.media-frame img').forEach((img) => {
    const markFallback = () => {
      const frame = img.closest('.media-frame');
      if (frame) frame.classList.add('is-fallback');
    };
    if (img.complete && img.naturalWidth === 0) markFallback();
    img.addEventListener('error', markFallback);
  });
})();
