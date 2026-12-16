/* Eslam Elfaramawy — portfolio. Content comes from content.json (edited in /admin). */
(async function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  if (reduce) document.documentElement.classList.add('no-motion');

  /* ---------- data ---------- */
  let DATA;
  try {
    const r = await fetch('content.json?v=' + Date.now(), { cache: 'no-store' });
    DATA = await r.json();
  } catch (e) {
    document.body.classList.remove('is-loading');
    $('#loader').innerHTML = '<p style="margin:auto">Could not load content.json</p>';
    return;
  }
  const S = DATA.site || {};
  const C = S.contact || {};
  const projects = (DATA.projects || []).filter((p) => !p.hidden);
  const cats = DATA.categories || [];
  const catName = (id) => (cats.find((c) => c.id === id) || {}).name || id || '';

  if (S.accent) document.documentElement.style.setProperty('--accent', S.accent);
  $$('[data-site]').forEach((el) => { const v = S[el.dataset.site]; if (v) el.textContent = v; });
  document.title = `${S.name} — ${S.role}`;
  const md = $('meta[name="description"]'); if (md && S.seoDescription) md.content = S.seoDescription;
  if (S.available === false) $('#status').style.display = 'none';

  /* ---------- video helpers ---------- */
  function embedUrl(url) {
    if (!url) return null;
    let m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
    if (m) return { src: `https://www.youtube.com/embed/${m[1]}?rel=0&modestbranding=1&playsinline=1`, vertical: /shorts\//.test(url) };
    m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (m) return { src: `https://player.vimeo.com/video/${m[1]}?dnt=1`, vertical: false };
    m = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
    if (m) return { src: `https://drive.google.com/file/d/${m[1]}/preview`, vertical: false };
    m = url.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/);
    if (m) return { src: `https://www.instagram.com/reel/${m[1]}/embed`, vertical: true };
    return null;
  }
  const isFileVideo = (u) => /\.(mp4|webm|mov)(\?|$)/i.test(u || '');

  /* ---------- render: hero ---------- */
  const heroMedia = $('#heroMedia');
  if (S.heroVideo && isFileVideo(S.heroVideo)) {
    heroMedia.innerHTML = `<video src="${esc(S.heroVideo)}" poster="${esc(S.heroImage)}" autoplay muted loop playsinline></video>`;
  } else {
    heroMedia.innerHTML = `<img src="${esc(S.heroImage)}" alt="" fetchpriority="high">`;
  }
  const reelBtn = $('#reelBtn');
  if (S.showreelUrl) {
    reelBtn.href = S.showreelUrl;
    const em = embedUrl(S.showreelUrl);
    if (em || isFileVideo(S.showreelUrl)) {
      reelBtn.addEventListener('click', (e) => { e.preventDefault(); openVideoBox(S.showreelUrl); });
    }
  } else reelBtn.style.display = 'none';

  /* ---------- intro (supports *italic accent* words) ---------- */
  const intro = $('#introText');
  let inEm = false;
  intro.innerHTML = (S.intro || '').split(/\s+/).map((w) => {
    const starts = w.startsWith('*'), ends = /\*[.,!?;:]?$/.test(w);
    const em = inEm || starts; if (starts && !ends) inEm = true; if (ends) inEm = false;
    return `<span class="w${em ? ' em' : ''}">${esc(w.replace(/\*/g, ''))}</span>`;
  }).join(' ');

  /* ---------- featured ---------- */
  const featured = projects.filter((p) => p.featured);
  const fList = featured.length ? featured : projects.slice(0, 4);
  $('#featTotal').textContent = pad2(fList.length);
  $('#featTrack').innerHTML = fList.map((p, i) => `
    <article class="fcard" data-open="${esc(p.id)}" data-cursor="View">
      <span class="fcard__num">${pad2(i + 1)}</span>
      <div class="fcard__img reveal-img"><img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy"></div>
      <div class="fcard__meta">
        <h3 class="fcard__title">${titleHTML(p.title)}</h3>
        <span class="fcard__info">${esc(catName(p.category))} — ${esc(p.year)}</span>
      </div>
    </article>`).join('');
  function titleHTML(t) {
    const parts = String(t || '').trim().split(' ');
    if (parts.length < 2) return esc(t);
    const last = parts.pop();
    return `${esc(parts.join(' '))} <em>${esc(last)}</em>`;
  }

  /* ---------- work grid + filters ---------- */
  const grid = $('#workGrid');
  grid.innerHTML = projects.map((p) => `
    <article class="wcard" data-cat="${esc(p.category)}" data-open="${esc(p.id)}" data-cursor="View">
      <div class="wcard__img reveal-img"><span class="wcard__tag">${esc(catName(p.category))}</span><img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy"></div>
      <div class="wcard__meta">
        <div><h3 class="wcard__title">${esc(p.title)}</h3><p class="wcard__sub">${esc(p.subtitle || '')}</p></div>
        <span class="wcard__year">${esc(p.year)}</span>
      </div>
    </article>`).join('') || '<p class="work__empty">No projects yet.</p>';
  $('#workCount').textContent = pad2(projects.length);
  const usedCats = cats.filter((c) => projects.some((p) => p.category === c.id));
  $('#filters').innerHTML = `<button class="filter is-active" data-filter="all">All<sup>${projects.length}</sup></button>` +
    usedCats.map((c) => `<button class="filter" data-filter="${esc(c.id)}">${esc(c.name)}<sup>${projects.filter((p) => p.category === c.id).length}</sup></button>`).join('');
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('.filter'); if (!b || b.classList.contains('is-active')) return;
    $$('.filter').forEach((x) => x.classList.toggle('is-active', x === b));
    const f = b.dataset.filter;
    const cards = $$('.wcard');
    const apply = () => {
      cards.forEach((c) => c.classList.toggle('is-out', f !== 'all' && c.dataset.cat !== f));
      const vis = cards.filter((c) => !c.classList.contains('is-out'));
      vis.forEach((c) => { const im = c.querySelector('.reveal-img'); if (im) im.style.clipPath = 'inset(0 0 0 0)'; });
      if (hasGsap && !reduce) gsap.fromTo(vis, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .9, stagger: .06, ease: 'expo.out' });
      if (hasGsap) ScrollTrigger.refresh();
    };
    if (hasGsap && !reduce) gsap.to(cards, { opacity: 0, y: 20, duration: .3, ease: 'power2.in', onComplete: apply });
    else apply();
  });

  /* ---------- marquee ---------- */
  const names = [...new Set(projects.map((p) => p.title))];
  const mq = names.map((n) => `<span class="marquee__item">${esc(n)}</span>`).join('');
  $('#marquee').innerHTML = mq + mq + mq + mq;

  /* ---------- services ---------- */
  const services = S.services || [];
  $('#servicesList').innerHTML = services.map((s, i) => `
    <li class="service" data-img="${esc(s.image || '')}">
      <span class="service__n">${pad2(i + 1)}</span>
      <span class="service__t">${esc(s.title)}</span>
      <span class="service__d">${esc(s.text || '')}</span>
      <span class="service__a">→</span>
    </li>`).join('');

  /* ---------- about ---------- */
  $('#aboutImg').src = S.aboutImage || '';
  $('#aboutText').textContent = S.aboutText || '';
  $('#expList').innerHTML = (S.experience || []).map((x) => `<li><b>${esc(x.role)}</b><span>${esc(x.place)}</span><em>${esc(x.years)}</em></li>`).join('');
  $('#stats').innerHTML = (S.stats || []).map((s) => `<div class="stat"><div class="stat__v"><span data-count="${+s.value || 0}">${+s.value || 0}</span><sup>${esc(s.suffix || '')}</sup></div><p class="stat__l">${esc(s.label)}</p></div>`).join('');

  /* ---------- contact ---------- */
  $('#ctaTitle').innerHTML = esc(C.ctaTitle || "Let's work together.").replace(/(\S+)\.?$/, (m) => `<em>${m}</em>`);
  if (C.email) { $('#ctaMail').href = 'mailto:' + C.email; $('#ctaMailText').textContent = C.email; } else $('#ctaMail').style.display = 'none';
  const contactItems = [
    C.whatsapp && ['WhatsApp', `https://wa.me/${C.whatsapp.replace(/\D/g, '')}`, 'Message me'],
    C.instagram && ['Instagram', `https://instagram.com/${C.instagram.replace(/^@/, '')}`, '@' + C.instagram.replace(/^@/, '')],
    C.phone && ['Phone', `tel:${C.phone.replace(/\s/g, '')}`, C.phone],
    S.location && ['Based in', '', S.location],
  ].filter(Boolean);
  $('#contactGrid').innerHTML = contactItems.map(([k, href, v]) => `<div class="contact__item"><small>${k}</small>${href ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(v)}</a>` : `<span>${esc(v)}</span>`}</div>`).join('');
  $('#mobileFoot').innerHTML = contactItems.filter((x) => x[1]).map(([k, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${k} ↗</a>`).join('');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- clock ---------- */
  const tz = S.timezone || 'Africa/Cairo';
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: tz });
  const tick = () => { const t = fmt.format(new Date()); $('#clock').textContent = t; $('#clock2').textContent = t; };
  tick(); setInterval(tick, 10000);

  /* ---------- split hero title ---------- */
  $$('.split').forEach((el) => { el.innerHTML = [...el.textContent].map((c) => `<span class="char">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join(''); });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && window.Lenis && !touch) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
    }
  }
  const scrollToEl = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: 0 });
    else (target === 0 ? window : target).scrollTo ? (target === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' })) : null;
  };
  $$('[data-link]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (!id || !id.startsWith('#')) return;
    e.preventDefault(); document.body.classList.remove('menu-open');
    if (id === '#top') return scrollToEl(0);
    const t = $(id); if (t) setTimeout(() => scrollToEl(t), document.body.classList.contains('menu-open') ? 300 : 0);
  }));
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));

  /* header hide on scroll down */
  let lastY = 0; const header = $('#header');
  const onScrollHeader = () => {
    const y = scrollY;
    header.classList.toggle('is-hidden', y > lastY && y > 200 && !document.body.classList.contains('menu-open'));
    lastY = y;
  };
  addEventListener('scroll', onScrollHeader, { passive: true });

  /* ---------- cursor + magnetic ---------- */
  const cursor = $('#cursor'), cLabel = $('#cursorLabel');
  if (!touch) {
    let mx = -100, my = -100, cx = mx, cy = my;
    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; cursor.style.opacity = 1; });
    (function loop() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', (e) => {
      const lab = e.target.closest('[data-cursor]');
      const link = e.target.closest('a,button,.filter');
      cursor.classList.toggle('is-label', !!lab);
      cLabel.textContent = lab ? lab.dataset.cursor : '';
      cursor.classList.toggle('is-link', !lab && !!link);
    });
    $$('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .3, y = (e.clientY - r.top - r.height / 2) * .3;
        el.style.transform = `translate(${x}px,${y}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transition = 'transform .8s cubic-bezier(.19,1,.22,1)'; el.style.transform = ''; setTimeout(() => (el.style.transition = ''), 800); });
    });
    /* services floating image */
    const fl = $('#servicesFloat'); let fx = 0, fy = 0, tx = 0, ty = 0, on = false;
    addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    (function floop() { fx += (tx - fx) * .12; fy += (ty - fy) * .12; fl.style.left = fx + 'px'; fl.style.top = fy + 'px'; requestAnimationFrame(floop); })();
    $$('.service').forEach((s) => {
      s.addEventListener('mouseenter', () => {
        if (!s.dataset.img) return;
        const im = new Image(); im.src = s.dataset.img; im.style.opacity = 0; fl.appendChild(im);
        requestAnimationFrame(() => { im.style.transition = 'opacity .4s'; im.style.opacity = 1; });
        while (fl.children.length > 3) fl.firstChild.remove();
        fl.classList.add('on');
      });
      s.addEventListener('mouseleave', () => fl.classList.remove('on'));
    });
  }

  /* ---------- project view ---------- */
  const pv = $('#project'), pScroll = $('#projectScroll'), pInner = $('#projectInner');
  pScroll.setAttribute('data-lenis-prevent', '');
  let pOpen = false, currentImgs = [];
  function projectHTML(p) {
    const i = projects.indexOf(p), next = projects[(i + 1) % projects.length];
    const media = (p.media || []).filter((m) => m && m.src);
    let imgIdx = 0;
    const items = media.map((m, k) => {
      if (m.type === 'image') {
        return `<figure class="p-item" data-lb="${imgIdx++}"><img src="${esc(m.src)}" alt="${esc(m.caption || p.title)}" loading="lazy" onload="if(this.naturalWidth>this.naturalHeight*1.15)this.parentNode.classList.add('p-item--wide')"></figure>`;
      }
      if (isFileVideo(m.src)) return `<figure class="p-item p-item--wide p-item--video${m.vertical ? ' vertical' : ''}"><video src="${esc(m.src)}" controls playsinline preload="metadata"></video></figure>`;
      const em = embedUrl(m.src);
      if (em) return `<figure class="p-item p-item--wide p-item--video${em.vertical || m.vertical ? ' vertical' : ''}"><iframe src="${esc(em.src)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></figure>`;
      return `<a class="p-item p-item--wide p-link" href="${esc(m.src)}" target="_blank" rel="noopener">${esc(m.caption || 'Watch the film')} ↗</a>`;
    }).join('');
    currentImgs = media.filter((m) => m.type === 'image').map((m) => m.src);
    return `
      <header class="p-hero"><img src="${esc(p.cover)}" alt="">
        <div class="p-hero__txt"><span class="p-hero__cat">${esc(catName(p.category))} — ${esc(p.year)}</span><h2>${titleHTML(p.title)}</h2></div>
      </header>
      <section class="p-info wrap">
        <ul class="p-meta">
          ${p.client ? `<li><span>Client</span><span>${p.clientUrl ? `<a href="${esc(p.clientUrl)}" target="_blank" rel="noopener">${esc(p.client)}</a>` : esc(p.client)}</span></li>` : ''}
          <li><span>Category</span><span>${esc(catName(p.category))}</span></li>
          <li><span>Year</span><span>${esc(p.year)}</span></li>
          ${p.subtitle ? `<li><span>Series</span><span>${esc(p.subtitle)}</span></li>` : ''}
        </ul>
        <p class="p-desc">${esc(p.description || '')}</p>
      </section>
      <section class="p-gallery wrap">${items}</section>
      ${next && next !== p ? `<a class="p-next" data-open="${esc(next.id)}" data-cursor="Next"><small>Next project</small><h3>${esc(next.title)}</h3></a>` : ''}`;
  }
  function openProject(id, push = true) {
    const p = projects.find((x) => x.id === id); if (!p) return;
    const swap = () => { pInner.innerHTML = projectHTML(p); pScroll.scrollTop = 0; };
    if (push) history.pushState(null, '', '#p-' + id);
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    if (pOpen) {
      if (hasGsap && !reduce) gsap.to(pScroll, { opacity: 0, duration: .35, onComplete: () => { swap(); gsap.to(pScroll, { opacity: 1, duration: .5 }); } });
      else swap();
      return;
    }
    pOpen = true; swap(); pv.classList.add('is-open'); pv.setAttribute('aria-hidden', 'false');
    if (hasGsap && !reduce) {
      gsap.timeline()
        .set(pScroll, { clipPath: 'inset(100% 0 0 0)', opacity: 1 })
        .fromTo('.project__curtain', { scaleY: 0, transformOrigin: 'bottom' }, { scaleY: 1, duration: .6, ease: 'expo.inOut' })
        .to(pScroll, { clipPath: 'inset(0% 0 0 0)', duration: .9, ease: 'expo.inOut' }, '-=.15')
        .from(pInner.querySelectorAll('.p-hero h2, .p-hero__cat'), { yPercent: 60, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out' }, '-=.45')
        .set('.project__curtain', { scaleY: 0 });
    } else { pScroll.style.clipPath = 'none'; }
  }
  function closeProject(push = true) {
    if (!pOpen) return;
    if (push) history.pushState(null, '', location.pathname + location.search);
    const done = () => { pv.classList.remove('is-open'); pv.setAttribute('aria-hidden', 'true'); pInner.innerHTML = ''; pOpen = false; document.body.style.overflow = ''; if (lenis) lenis.start(); };
    if (hasGsap && !reduce) gsap.to(pScroll, { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'expo.inOut', onComplete: done });
    else done();
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openProject(o.dataset.open); return; }
    const f = e.target.closest('[data-lb]'); if (f) openLightbox(+f.dataset.lb);
  });
  $('#projectClose').addEventListener('click', () => closeProject());
  addEventListener('popstate', () => { const m = location.hash.match(/^#p-(.+)$/); if (m) openProject(m[1], false); else closeProject(false); });

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbStage = $('#lbStage'); let lbI = 0, lbMode = 'img';
  function showLb() { lbStage.innerHTML = `<img src="${esc(currentImgs[lbI])}" alt="">`; $('#lbCount').textContent = `${pad2(lbI + 1)} / ${pad2(currentImgs.length)}`; if (hasGsap && !reduce) gsap.fromTo(lbStage.firstChild, { opacity: 0, scale: .96 }, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out' }); }
  function openLightbox(i) { lbMode = 'img'; lbI = i; showLb(); lb.classList.add('is-open'); $('#lbPrev').style.display = $('#lbNext').style.display = ''; }
  function openVideoBox(url) {
    lbMode = 'video'; const em = embedUrl(url);
    lbStage.innerHTML = isFileVideo(url) ? `<video src="${esc(url)}" controls autoplay playsinline style="max-width:92vw;max-height:86svh"></video>`
      : `<iframe src="${esc(em.src)}&autoplay=1" allow="autoplay; fullscreen" allowfullscreen style="width:min(92vw,${em.vertical ? '50svh' : '1400px'});aspect-ratio:${em.vertical ? '9/16' : '16/9'};max-height:86svh;border:0"></iframe>`;
    $('#lbCount').textContent = ''; $('#lbPrev').style.display = $('#lbNext').style.display = 'none';
    lb.classList.add('is-open'); if (lenis) lenis.stop();
  }
  const lbClose = () => { lb.classList.remove('is-open'); setTimeout(() => (lbStage.innerHTML = ''), 400); if (lbMode === 'video' && lenis && !pOpen) lenis.start(); };
  const lbStep = (d) => { if (lbMode !== 'img' || !currentImgs.length) return; lbI = (lbI + d + currentImgs.length) % currentImgs.length; showLb(); };
  $('#lbClose').onclick = lbClose; $('#lbNext').onclick = () => lbStep(1); $('#lbPrev').onclick = () => lbStep(-1);
  lb.addEventListener('click', (e) => { if (e.target === lb || e.target === lbStage) lbClose(); });
  let sx = 0; lb.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) lbStep(d < 0 ? 1 : -1); });
  addEventListener('keydown', (e) => {
    if (lb.classList.contains('is-open')) { if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); return; }
    if (pOpen && e.key === 'Escape') closeProject();
  });

  /* ---------- preloader ---------- */
  const frame = $('#loaderFrame');
  const flicker = [...new Set([...projects.map((p) => p.cover), S.heroImage])].filter(Boolean).slice(-9);
  if (flicker[flicker.length - 1] !== S.heroImage) flicker.push(S.heroImage);
  frame.innerHTML = flicker.map((src) => `<img src="${esc(src)}" alt="">`).join('');
  const preload = [S.heroImage, ...flicker];
  let loaded = 0;
  await new Promise((resolve) => {
    if (reduce) return resolve();
    const count = $('#loaderCount'); const frames = $$('img', frame);
    let shown = 0, fi = 0, start = performance.now();
    preload.forEach((src) => { const i = new Image(); i.onload = i.onerror = () => loaded++; i.src = src; });
    const flick = setInterval(() => { frames.forEach((f, k) => f.classList.toggle('on', k === fi % (frames.length - 1))); fi++; }, 140);
    (function step(now) {
      const el = now - start;
      let goal = Math.min(loaded / preload.length, Math.min(el / 1800, 1)) * 100;
      if (el > 6000) goal = 100;
      shown = Math.min(goal, shown + Math.max((goal - shown) * .12, .4));
      count.textContent = String(Math.floor(shown)).padStart(3, '0');
      if (shown >= 99.9) { count.textContent = '100'; clearInterval(flick); frames.forEach((f, k) => f.classList.toggle('on', k === frames.length - 1)); return setTimeout(resolve, 150); }
      requestAnimationFrame(step);
    })(start);
  });

  /* ---------- intro animation ---------- */
  const heroImgEl = $('#heroMedia img, #heroMedia video');
  if (!hasGsap || reduce) {
    $('#loader').remove(); document.body.classList.remove('is-loading');
    $$('.intro__text .w').forEach((w) => (w.style.opacity = 1));
    $$('.reveal-img').forEach((x) => (x.style.clipPath = 'none'));
    if (location.hash.startsWith('#p-')) openProject(location.hash.slice(3), false);
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const chars = $$('#heroTitle .char');
  gsap.set(chars, { yPercent: 115 });
  gsap.set('.hero__meta, .hero__bottom, .header', { opacity: 0 });
  gsap.set(heroImgEl, { scale: 1.25 });
  const tl = gsap.timeline({ onComplete: () => { $('#loader').remove(); } });
  tl.to('.loader__top, .loader__bottom', { opacity: 0, duration: .4 })
    .to(frame, { width: '100vw', height: '100svh', aspectRatio: 'auto', duration: 1.3, ease: 'expo.inOut' }, '<.1')
    .add(() => { document.body.classList.remove('is-loading'); })
    .to('#loader', { opacity: 0, duration: .35 })
    .to(heroImgEl, { scale: 1.08, duration: 2.2, ease: 'expo.out' }, '<')
    .to(chars, { yPercent: 0, duration: 1.4, stagger: .035, ease: 'expo.out' }, '<.05')
    .to('.hero__meta, .hero__bottom, .header', { opacity: 1, duration: 1, stagger: .1 }, '<.4')
    .add(() => { if (location.hash.startsWith('#p-')) openProject(location.hash.slice(3), false); });

  /* hero scroll */
  gsap.to(heroImgEl, { yPercent: 18, scale: 1.2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#heroTitle', { yPercent: -35, opacity: .2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* intro words */
  gsap.to('.intro__text .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.intro__text', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  /* section titles */
  $$('.section-title, .contact__title, .about__text, .eyebrow').forEach((el) => {
    gsap.from(el, { y: 60, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  /* image reveals */
  ScrollTrigger.batch('.wcard .reveal-img', {
    start: 'top 90%',
    onEnter: (els) => { gsap.to(els, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, stagger: .12, ease: 'expo.inOut' }); gsap.from(els.map((e) => e.querySelector('img')), { scale: 1.4, duration: 1.8, stagger: .12, ease: 'expo.out' }); },
  });
  gsap.from('.about__img img', { scale: 1.3, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: '.about__img', start: 'top 80%' } });
  gsap.fromTo('.about__img img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.service, .exp li, .contact__item').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));

  /* counters */
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count; const o = { v: 0 }; el.textContent = 0;
    gsap.to(o, { v: end, duration: 2, ease: 'expo.out', onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* featured horizontal */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = $('#featTrack');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const cards = $$('.fcard');
    gsap.set('.fcard .reveal-img', { clipPath: 'inset(0% 0 0 0)' });
    const tw = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '#featured', pin: '.featured__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true,
        onUpdate: (st) => { $('#featBar').style.transform = `scaleX(${st.progress})`; $('#featIdx').textContent = pad2(Math.min(cards.length, Math.floor(st.progress * cards.length) + 1)); },
      },
    });
    cards.forEach((c) => {
      gsap.fromTo(c.querySelector('img'), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
    });
    return () => gsap.set(track, { x: 0 });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.to('.fcard .reveal-img', { clipPath: 'inset(0% 0 0 0)', duration: 1.4, stagger: .1, ease: 'expo.inOut', scrollTrigger: { trigger: '#featured', start: 'top 80%' } });
    const track = $('#featTrack'), cards = $$('.fcard');
    track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / (cards[0].offsetWidth + 16)); $('#featIdx').textContent = pad2(Math.min(cards.length, i + 1)); }, { passive: true });
  });

  /* marquee driven by scroll velocity */
  const mqEl = $('#marquee'); let mqX = 0, vel = 0, dir = -1;
  if (lenis) lenis.on('scroll', (e) => { vel = e.velocity; if (e.direction) dir = e.direction > 0 ? -1 : 1; });
  else addEventListener('scroll', () => { const d = scrollY - (window.__ly || 0); window.__ly = scrollY; vel = d; if (d) dir = d > 0 ? -1 : 1; }, { passive: true });
  gsap.ticker.add(() => {
    const half = mqEl.scrollWidth / 2; if (!half) return;
    mqX += (1 + Math.min(Math.abs(vel), 40) * .35) * dir;
    if (mqX <= -half) mqX += half; if (mqX > 0) mqX -= half;
    mqEl.style.transform = `translate3d(${mqX}px,0,0) skewX(${Math.max(-12, Math.min(12, vel * -.4))}deg)`;
    vel *= .92;
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
