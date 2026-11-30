/* Reborn Glam theme — light interactivity for the .rg design sections (vanilla JS).
   Drawer menus, scroll-snap carousels, wishlist hearts, hero video toggle, filters drawer. */
(function () {
  const ICONS = {
    chevronRight: '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M1 1l5 5-5 5"/></svg>',
    chevronLeft: '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M6 1L1 6l5 5"/></svg>',
    chevronDown: '<svg viewBox="0 0 14 8" aria-hidden="true"><path d="M1 1l6 6 6-6"/></svg>',
    chevronDownSm: '<svg viewBox="0 0 8 5" aria-hidden="true"><path d="M1 1l3 3 3-3"/></svg>',
    updown: '<svg viewBox="0 0 7 12" aria-hidden="true"><path d="M1 4l2.5-3L6 4M1 8l2.5 3L6 8"/></svg>',
    heart: '<svg viewBox="0 0 27 24" width="27" height="24" aria-hidden="true"><path d="M13.5 22.5C8.3 18.2 1.5 13.6 1.5 7.6 1.5 4.2 4.2 1.5 7.4 1.5c2.5 0 4.6 1.5 6.1 3.6 1.5-2.1 3.6-3.6 6.1-3.6 3.2 0 5.9 2.7 5.9 6.1 0 6-6.8 10.6-12 14.9z"/></svg>',
    arrow: '<svg viewBox="0 0 24 19" aria-hidden="true"><path d="M1 9.5h21M14 2l8 7.5L14 17"/></svg>',
  };

  function init(root) {
    root = root || document;
    root.querySelectorAll('[data-icon]').forEach((el) => { if (!el.innerHTML.trim()) el.innerHTML = ICONS[el.dataset.icon] || ''; });

    // ---- drawers (menu, filters) ----
    root.querySelectorAll('[data-drawer-open]').forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      b.addEventListener('click', () => setDrawer(document.querySelector(b.dataset.drawerOpen || '[data-drawer]'), true));
    });
    root.querySelectorAll('[data-drawer-close]').forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      b.addEventListener('click', () => setDrawer(b.closest('[data-drawer]'), false));
    });

    // ---- carousels: a .track + .controls; one item per step ----
    root.querySelectorAll('[data-carousel]').forEach((car) => {
      if (car.dataset.bound) return; car.dataset.bound = '1';
      const track = car.querySelector('.track');
      const controls = car.querySelector('.controls');
      if (!track || !controls) return;
      const items = Array.from(track.children);
      const isMobile = () => window.matchMedia('(max-width: 600px)').matches;
      const perViewNow = () => Number((isMobile() && car.dataset.perViewMobile) || car.dataset.perView || 1);
      let perView = perViewNow();
      if (car.dataset.perView) car.style.setProperty('--per-view', perView);
      let pages = Math.max(1, items.length - perView + 1);
      const dotsWrap = controls.querySelector('.controls__dots');
      const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
      const current = () => Math.round(track.scrollLeft / step());
      const goTo = (i, smooth = true) => {
        const idx = Math.max(0, Math.min(pages - 1, i));
        track.scrollTo({ left: idx * step(), behavior: smooth ? 'smooth' : 'auto' });
      };
      let dots = [];
      const buildDots = () => {
        dotsWrap.innerHTML = '';
        for (let i = 0; i < pages; i++) {
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'controls__dot'; b.setAttribute('aria-label', `Go to slide ${i + 1}`);
          b.addEventListener('click', () => goTo(i));
          dotsWrap.appendChild(b);
        }
        dots = Array.from(dotsWrap.children);
        controls.style.display = pages > 1 ? '' : 'none';
      };
      buildDots();
      const sync = () => dots.forEach((d, i) => d.setAttribute('aria-current', String(i === current())));
      const prev = controls.querySelector('[data-prev]'); const next = controls.querySelector('[data-next]');
      if (prev) prev.addEventListener('click', () => goTo(current() - 1));
      if (next) next.addEventListener('click', () => goTo(current() + 1));
      let raf; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); });
      const start = Number(car.dataset.start || 0);
      if (start) { goTo(Math.min(start, pages - 1), false); window.addEventListener('load', () => goTo(Math.min(start, pages - 1), false), { once: true }); }
      sync();
      // continuous marquee (data-marquee = px per second): seamless loop, pauses on hover/touch/focus
      const speed = Number(car.dataset.marquee || 0);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (speed > 0 && !reduced && items.length > 1) {
        const n = items.length;
        items.forEach((el) => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1; track.appendChild(c); });
        track.style.scrollSnapType = 'none';
        const loopWidth = () => items[0] ? track.children[n].offsetLeft - items[0].offsetLeft : track.scrollWidth / 2;
        pages = n;
        buildDots();
        const cur = () => Math.round(track.scrollLeft / step()) % n;
        const syncM = () => dots.forEach((d, i) => d.setAttribute('aria-current', String(i === cur())));
        let paused = false, holdUntil = 0, last = 0, pos = 0;
        const frame = (ts) => {
          if (!last) last = ts;
          const dt = Math.min(64, ts - last); last = ts;
          if (!paused && !document.hidden && ts > holdUntil) {
            if (Math.abs(track.scrollLeft - Math.round(pos)) > 2) pos = track.scrollLeft; // user or arrow moved it
            pos += speed * dt / 1000;
            const lw = loopWidth(); if (pos >= lw) pos -= lw;
            track.scrollLeft = Math.round(pos); // sub-pixel writes are rounded away by browsers, so accumulate here
          }
          syncM();
          requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
        const nudge = (dir) => { holdUntil = performance.now() + 1500; const i = cur() + dir; let x = ((i % n) + n) % n * step(); track.scrollTo({ left: x, behavior: 'smooth' }); };
        if (prev) { prev.replaceWith(prev.cloneNode(true)); controls.querySelector('[data-prev]').addEventListener('click', () => nudge(-1)); }
        if (next) { next.replaceWith(next.cloneNode(true)); controls.querySelector('[data-next]').addEventListener('click', () => nudge(1)); }
        dots.forEach((d, i) => d.addEventListener('click', () => { holdUntil = performance.now() + 1500; track.scrollTo({ left: i * step(), behavior: 'smooth' }); }));
        ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach((ev) => car.addEventListener(ev, () => { paused = true; }, { passive: true }));
        ['mouseleave', 'focusout', 'touchend', 'pointerup'].forEach((ev) => car.addEventListener(ev, () => { paused = false; }, { passive: true }));
        return;
      }
      // per-view can change between phone and desktop: rebuild the dots when it does
      window.addEventListener('resize', () => {
        const pv = perViewNow();
        if (pv === perView) return;
        perView = pv; car.style.setProperty('--per-view', perView);
        pages = Math.max(1, items.length - perView + 1);
        buildDots(); goTo(0, false); sync();
      });
      // auto-slide (data-autoplay = ms); pauses on hover/focus/touch, off for reduced-motion users
      const every = Number(car.dataset.autoplay || 0);
      if (every > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let timer = 0, paused = false;
        const tick = () => { if (!paused && !document.hidden && pages > 1) goTo(current() + 1 >= pages ? 0 : current() + 1); };
        const play = () => { clearInterval(timer); timer = setInterval(tick, every); };
        ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach((ev) => car.addEventListener(ev, () => { paused = true; }, { passive: true }));
        ['mouseleave', 'focusout', 'touchend', 'pointerup'].forEach((ev) => car.addEventListener(ev, () => { paused = false; play(); }, { passive: true }));
        play();
      }
    });

    // ---- video lightbox: [data-video] opens YouTube / Vimeo / MP4 (or a photo) in a pop-up, nothing leaves the page.
    //      Several links in one data-video (separated by spaces, commas or new lines) become a playlist with arrows. ----
    window.rgLightbox = window.rgLightbox || (() => {
      let box, panel, nav, counter, lastFocus, list = [], idx = 0;
      const parse = (str) => String(str || '').split(/[\s,|]+/).map((u) => u.trim()).filter(Boolean);
      const build = () => {
        box = document.createElement('div'); box.className = 'rg-lightbox'; box.setAttribute('aria-hidden', 'true');
        box.innerHTML = '<div class="rg-lightbox__scrim" data-lb-close></div><div class="rg-lightbox__panel" role="dialog" aria-modal="true" aria-label="Video"><button type="button" class="rg-lightbox__close" aria-label="Close" data-lb-close><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M2 2l18 18M20 2L2 20"/></svg></button><div class="rg-lightbox__media"></div><div class="rg-lightbox__nav" hidden><button type="button" class="rg-lightbox__arrow" data-lb-prev aria-label="Previous"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg></button><span class="rg-lightbox__counter"></span><button type="button" class="rg-lightbox__arrow" data-lb-next aria-label="Next"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg></button></div></div>';
        document.body.appendChild(box);
        panel = box.querySelector('.rg-lightbox__media'); nav = box.querySelector('.rg-lightbox__nav'); counter = box.querySelector('.rg-lightbox__counter');
        box.querySelectorAll('[data-lb-close]').forEach((el) => el.addEventListener('click', close));
        box.querySelector('[data-lb-prev]').addEventListener('click', () => show(idx - 1));
        box.querySelector('[data-lb-next]').addEventListener('click', () => show(idx + 1));
        document.addEventListener('keydown', (e) => {
          if (box.getAttribute('aria-hidden') !== 'false') return;
          if (e.key === 'Escape') close();
          if (e.key === 'ArrowLeft' && list.length > 1) show(idx - 1);
          if (e.key === 'ArrowRight' && list.length > 1) show(idx + 1);
        });
        // swipe left / right anywhere on the pop-up (outside the player itself) to change clips
        let sx = 0, sy = 0, swiped = false;
        box.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; swiped = false; }, { passive: true });
        box.addEventListener('pointerup', (e) => {
          const dx = e.clientX - sx, dy = e.clientY - sy;
          if (list.length > 1 && Math.abs(dx) > 40 && Math.abs(dy) < 80) { swiped = true; show(dx < 0 ? idx + 1 : idx - 1); }
        }, { passive: true });
        box.querySelector('.rg-lightbox__scrim').addEventListener('click', (e) => { if (swiped) { e.stopImmediatePropagation(); swiped = false; } }, true);
      };
      const embed = (raw) => {
        const url = raw.replace(/#portrait\b/, '');
        if (/\.(jpe?g|png|webp|gif)(\?|#|$)/i.test(url)) return `<img src="${url}" alt="">`;
        const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
        if (yt) {
          const t = url.match(/[?&#](?:t|start)=(\d+)/);
          return `<iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0&playsinline=1${t ? '&start=' + t[1] : ''}" title="Video" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
        }
        const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
        if (vm) return `<iframe src="https://player.vimeo.com/video/${vm[1]}?autoplay=1" title="Video" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
        return `<video controls autoplay playsinline src="${url}"></video>`;
      };
      const isPortrait = (url) => /\/shorts\/|[?&#]portrait\b/.test(url);
      const show = (i) => {
        idx = ((i % list.length) + list.length) % list.length;
        const url = list[idx];
        box.querySelector('.rg-lightbox__panel').classList.toggle('is-portrait', isPortrait(url));
        panel.innerHTML = embed(url);
        const media = panel.querySelector('video, img');
        if (media) {
          const fit = () => { const w = media.videoWidth || media.naturalWidth, h = media.videoHeight || media.naturalHeight; if (w && h) box.querySelector('.rg-lightbox__panel').classList.toggle('is-portrait', h > w); };
          media.addEventListener(media.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', fit); fit();
        }
        nav.hidden = list.length < 2;
        counter.textContent = `${idx + 1} / ${list.length}`;
      };
      const open = (urls, from) => {
        list = parse(urls); if (!list.length) return;
        if (!box) build();
        lastFocus = from;
        show(0);
        box.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        box.querySelector('.rg-lightbox__close').focus();
      };
      function close() {
        if (!box) return;
        box.setAttribute('aria-hidden', 'true');
        panel.innerHTML = ''; // removes the iframe/video, which stops playback
        document.body.style.overflow = '';
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }
      return { open, close };
    })();
    const lightbox = window.rgLightbox;
    root.querySelectorAll('[data-video]').forEach((el) => {
      if (el.dataset.lbBound) return; el.dataset.lbBound = '1';
      el.addEventListener('click', (e) => { e.preventDefault(); lightbox.open(el.dataset.video, el); });
    });

    // ---- showcase list paging (placeholders): N per page with the dots + arrows under the list ----
    root.querySelectorAll('.sc-list[data-per-page]').forEach((listEl) => {
      if (listEl.dataset.pagerBound) return; listEl.dataset.pagerBound = '1';
      const per = Number(listEl.dataset.perPage || 3);
      const items = Array.from(listEl.querySelectorAll('.case-study'));
      const navEl = listEl.querySelector('.sc-pagination') || listEl.parentElement.querySelector('.sc-pagination');
      if (!navEl || items.length <= per) { if (navEl && items.length <= per && !navEl.querySelector('a[href]:not([href="#"])')) navEl.hidden = true; return; }
      const pages = Math.ceil(items.length / per);
      let cur = 0;
      navEl.innerHTML = '<button type="button" class="controls__arrow" data-prev aria-label="Previous page"><span data-icon="chevronLeft"></span></button><span class="controls__dots"></span><button type="button" class="controls__arrow" data-next aria-label="Next page"><span data-icon="chevronRight"></span></button>';
      const dotsWrap = navEl.querySelector('.controls__dots');
      for (let i = 0; i < pages; i++) { const d = document.createElement('button'); d.type = 'button'; d.className = 'controls__dot'; d.setAttribute('aria-label', `Page ${i + 1}`); d.addEventListener('click', () => go(i)); dotsWrap.appendChild(d); }
      navEl.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = ICONS[el.dataset.icon] || ''; });
      const go = (i, scroll = true) => {
        cur = Math.max(0, Math.min(pages - 1, i));
        items.forEach((it, n) => { it.hidden = Math.floor(n / per) !== cur; });
        dotsWrap.querySelectorAll('.controls__dot').forEach((d, n) => d.setAttribute('aria-current', String(n === cur)));
        navEl.querySelector('[data-prev]').classList.toggle('is-disabled', cur === 0);
        navEl.querySelector('[data-next]').classList.toggle('is-disabled', cur === pages - 1);
        if (scroll) listEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      navEl.querySelector('[data-prev]').addEventListener('click', () => go(cur - 1));
      navEl.querySelector('[data-next]').addEventListener('click', () => go(cur + 1));
      go(0, false);
    });

    // ---- wishlist hearts (stored in this browser only) ----
    root.querySelectorAll('[data-wish]').forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      const key = b.dataset.wish || 'page';
      const list = readWish();
      b.setAttribute('aria-pressed', String(list.includes(key)));
      b.addEventListener('click', (e) => {
        e.preventDefault();
        const l = readWish(); const i = l.indexOf(key);
        if (i >= 0) l.splice(i, 1); else l.push(key);
        try { localStorage.setItem('rg-wishlist', JSON.stringify(l)); } catch (err) { /* private mode */ }
        b.setAttribute('aria-pressed', String(i < 0));
      });
    });

    // ---- hero video: play button toggles sound ----
    root.querySelectorAll('[data-hero-toggle]').forEach((b) => {
      if (b.dataset.bound) return; b.dataset.bound = '1';
      b.addEventListener('click', () => {
        const v = b.parentElement.querySelector('video');
        if (!v) return;
        v.muted = !v.muted; if (v.paused) v.play();
        b.setAttribute('aria-label', v.muted ? 'Play with sound' : 'Mute');
      });
    });
  }

  function readWish() { try { return JSON.parse(localStorage.getItem('rg-wishlist') || '[]'); } catch (e) { return []; } }
  function setDrawer(drawer, open) {
    if (!drawer) return;
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('[data-drawer]').forEach((d) => setDrawer(d, false)); });

  init();
  // Theme editor: re-init when a section is (re)loaded
  document.addEventListener('shopify:section:load', (e) => init(e.target));
  window.RebornGlam = { init, ICONS };
})();
