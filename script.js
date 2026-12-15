/* D'TANIQUE ads landing page: lean controller (vanilla JS) */
(() => {
  'use strict';
  const D = {
    phoneHref: '+910000000000',          // <- replace with clinic number
    whatsappNumber: '910000000000',      // <- replace (country code + number, no +)
    formEndpoint: '',                    // <- optional CRM / webhook URL (POST JSON)
    ga4: 'GA4_MEASUREMENT_ID_PLACEHOLDER',
    adsConversion: 'AW-GOOGLE_ADS_CONVERSION_ID_PLACEHOLDER/CONVERSION_LABEL_PLACEHOLDER',
  };
  const C = Object.assign({}, D, window.PAGE_CONFIG || {});
  const ph = (v) => !v || String(v).includes('PLACEHOLDER');
  document.documentElement.classList.add('js');

  const track = (name, extra) => {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', name, Object.assign({ treatment: C.treatmentName, page: C.pageSlug }, extra));
  };
  const waUrl = (msg) => `https://wa.me/${C.whatsappNumber}?text=${encodeURIComponent(msg || C.whatsappDefaultMessage)}`;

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

  /* form */
  const form = document.getElementById('lead-form'); if (!form) return;
  const nameI = form.fullName, mobI = form.mobileNumber, timeI = form.elements.preferredTime, fb = document.getElementById('fb'), btn = form.querySelector('button');
  const err = (el, m) => { if (m) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); document.getElementById(el.id + '-e').textContent = m || ''; return !m; };
  const norm = (r) => { const d = r.replace(/\D/g, ''); return d.length === 12 && d.startsWith('91') ? d.slice(2) : d.length === 11 && d[0] === '0' ? d.slice(1) : d; };
  const vName = () => err(nameI, !nameI.value.trim() ? 'Please enter your name.' : !/^[a-zA-Z\s.'-]{2,}$/.test(nameI.value.trim()) ? 'Please use letters only.' : '');
  const vMob = () => err(mobI, !/^[6-9]\d{9}$/.test(norm(mobI.value)) ? 'Enter a valid 10-digit mobile number.' : '');
  const vTime = () => err(timeI, !timeI.value ? 'Please select when you would like to visit.' : '');
  nameI.addEventListener('blur', vName); mobI.addEventListener('blur', vMob);
  timeI.addEventListener('change', vTime);
  const show = (msg, bad) => { fb.hidden = false; fb.className = 'fb' + (bad ? ' bad' : ''); fb.textContent = msg; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!(vName() & vMob() & vTime())) return;
    const selectedTime = timeI.value;
    const payload = { fullName: nameI.value.trim(), mobileNumber: norm(mobI.value), preferredTime: selectedTime, treatment: C.treatmentName, sourcePage: C.pageSlug, submittedAt: new Date().toISOString() };
    const done = () => {
      track('generate_lead');
      if (!ph(C.adsConversion) && typeof window.gtag === 'function') window.gtag('event', 'conversion', { send_to: C.adsConversion });
      show('Thank you! Our team will call you shortly to confirm your slot.');
      form.reset();
    };
    if (C.formEndpoint) {
      btn.disabled = true;
      try {
        const r = await fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error(r.status);
        done();
      } catch (_) { show('Could not submit right now. Please call or WhatsApp us.', true); }
      btn.disabled = false;
    } else {
      /* No backend yet: send the enquiry to the clinic on WhatsApp so no lead is lost */
      done();
      window.open(waUrl(`${C.whatsappDefaultMessage}\nName: ${payload.fullName}\nMobile: ${payload.mobileNumber}\nPreferred visit: ${payload.preferredTime}`), '_blank', 'noopener');
    }
  });
})();
