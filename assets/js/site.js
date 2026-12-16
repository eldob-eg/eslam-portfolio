/* Eslam Elfaramawy — portfolio. All content comes from content.json (edited in /admin). */
(async function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');
  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
    snd: '<svg viewBox="0 0 24 24"><path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
    mute: '<svg viewBox="0 0 24 24"><path d="M16.5 12A4.5 4.5 0 0 0 14 8v2.2l2.5 2.4V12zM19 12c0 .9-.2 1.8-.5 2.6l1.5 1.5A8.9 8.9 0 0 0 21 12a9 9 0 0 0-7-8.8v2.1A7 7 0 0 1 19 12zM4.3 3 3 4.3 7.7 9H3v6h4l5 5v-6.7l4.3 4.3c-.7.5-1.4.9-2.3 1.1v2.1a9 9 0 0 0 3.7-1.8l2 2L21 19.7 4.3 3zM12 4 9.9 6.1 12 8.2V4z"/></svg>',
  };
  if (reduce) document.documentElement.classList.add('no-motion');

  /* ---------- data ---------- */
  let DATA;
  try { DATA = await (await fetch('content.json?v=' + Date.now(), { cache: 'no-store' })).json(); }
  catch (e) { document.body.classList.remove('is-loading'); $('#loader').innerHTML = '<p style="margin:auto">Could not load content.json</p>'; return; }
  const S = DATA.site || {}, C = S.contact || {};
  const cats = DATA.categories || [];
  const projects = (DATA.projects || []).filter((p) => !p.hidden);
  const reels = (DATA.reels || []).filter((r) => !r.hidden && r.src);
  const catName = (id) => (cats.find((c) => c.id === id) || {}).name || id || '';
  const isFile = (u) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(u || '') || /^assets\//.test(u || '');

  if (S.accent) document.documentElement.style.setProperty('--accent', S.accent);
  $$('[data-site]').forEach((el) => { const v = S[el.dataset.site]; if (v) el.textContent = v; });
  document.title = `${S.name} — ${S.role}`;
  const md = $('meta[name="description"]'); if (md && S.seoDescription) md.content = S.seoDescription;
  const waUrl = C.whatsapp ? `https://wa.me/${String(C.whatsapp).replace(/\D/g, '')}` : '#contact';
  ['#bookBtn', '#heroWa', '#ctaWa'].forEach((s) => { const a = $(s); a.href = waUrl; if (!C.whatsapp) a.removeAttribute('target'); });

  function embedUrl(url) {
    if (!url) return null; let m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/))) return { src: `https://www.youtube.com/embed/${m[1]}?rel=0&playsinline=1`, vertical: /shorts\//.test(url) };
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { src: `https://player.vimeo.com/video/${m[1]}?dnt=1`, vertical: false };
    if ((m = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return { src: `https://drive.google.com/file/d/${m[1]}/preview`, vertical: false };
    if ((m = url.match(/instagram\.com\/(?:reel|p)\/([\w-]+)/))) return { src: `https://www.instagram.com/reel/${m[1]}/embed`, vertical: true };
    return null;
  }

  /* ---------- hero ---------- */
  const words = (S.heroTitle || 'Reels that sell.').trim().split(/\s+/);
  const l2 = words.length > 1 ? words.pop() : '';
  const splitChars = (t) => [...t].map((c) => `<span class="ch">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
  $('#heroL1').innerHTML = `<span>${splitChars(words.join(' '))}</span>`;
  $('#heroL2').innerHTML = `<span>${splitChars(l2)}</span>`;
  $('#heroSub').textContent = S.heroSub || '';
  function fitHero() {
    $$('#heroTitle .row').forEach((row) => {
      const inner = row.firstElementChild; if (!inner) return;
      row.style.fontSize = '100px';
      const w = row.clientWidth || row.parentElement.clientWidth, iw = inner.getBoundingClientRect().width || 1;
      row.style.fontSize = Math.min(100 * (w / iw) * .99, innerWidth < 861 ? 9999 : innerHeight * .34) + 'px';
    });
  }
  fitHero(); addEventListener('resize', fitHero); document.fonts && document.fonts.ready.then(fitHero);
  const feat = [...reels.filter((r) => r.featured), ...reels.filter((r) => !r.featured)].slice(0, 3);
  const order = feat.length === 3 ? [feat[1], feat[0], feat[2]] : feat;
  const pos = feat.length === 3 ? ['l', 'c', 'r'] : feat.length === 2 ? ['l', 'r'] : ['c'];
  $('#phones').innerHTML = order.map((r, i) => `
    <div class="phone phone--${pos[i]}" data-reel="${esc(r.id)}" data-cursor="Play">
      ${isFile(r.src) ? `<video src="${esc(r.src)}" poster="${esc(r.poster || '')}" muted loop playsinline autoplay preload="auto"></video>` : `<img src="${esc(r.poster || '')}" alt="">`}
      <div class="phone__label"><span>${esc(r.title)}</span><i>▶</i></div>
    </div>`).join('');
  if (!feat.length && S.heroImage) $('#phones').innerHTML = `<div class="phone phone--c"><img src="${esc(S.heroImage)}" alt=""></div>`;

  /* ---------- band ---------- */
  const bandWords = ['Real Estate Reels', 'Fitness Films', 'Portraits', 'Events', 'Commercial', 'Motion Graphics'];
  const bw = bandWords.map((w) => `<span class="band__item">${w}</span>`).join('');
  $('#band').innerHTML = bw + bw + bw;

  /* ---------- intro ---------- */
  let inEm = false;
  $('#introText').innerHTML = (S.intro || '').split(/\s+/).map((w) => {
    const st = w.startsWith('*'), en = /\*[.,!?;:]?$/.test(w); const em = inEm || st;
    if (st && !en) inEm = true; if (en) inEm = false;
    return `<span class="w${em ? ' em' : ''}">${esc(w.replace(/\*/g, ''))}</span>`;
  }).join(' ');

  /* ---------- reels grid ---------- */
  const grid = $('#reelGrid');
  grid.innerHTML = reels.map((r, i) => `
    <article class="rcard" data-reel="${esc(r.id)}" data-cat="${esc(r.category)}" data-cursor="Play">
      ${isFile(r.src) ? `<video data-src="${esc(r.src)}" poster="${esc(r.poster || '')}" muted loop playsinline preload="none"></video>` : `<img src="${esc(r.poster || '')}" alt="" loading="lazy">`}
      <div class="rcard__top"><span class="rcard__n">${pad2(i + 1)}</span>${r.sound ? `<span class="rcard__snd" title="With sound">${ICON.snd}</span>` : ''}</div>
      <span class="rcard__play">${ICON.play}</span>
      <div class="rcard__meta"><span class="rcard__cat">${esc(catName(r.category))}</span><h3 class="rcard__t">${esc(r.title)}</h3></div>
    </article>`).join('') || '<p style="opacity:.6">No reels yet.</p>';
  $('#reelCount').textContent = pad2(reels.length);
  const rCats = cats.filter((c) => reels.some((r) => r.category === c.id));
  let reelFilter = 'all';
  $('#reelChips').innerHTML = rCats.length > 1 ? `<button class="chip is-on" data-f="all">All</button>` + rCats.map((c) => `<button class="chip" data-f="${esc(c.id)}">${esc(c.name)}</button>`).join('') : '';
  $('#reelChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    reelFilter = b.dataset.f; $$('#reelChips .chip').forEach((x) => x.classList.toggle('is-on', x === b));
    $$('.rcard').forEach((c) => c.classList.toggle('is-out', reelFilter !== 'all' && c.dataset.cat !== reelFilter));
    if (hasGsap && !reduce) gsap.fromTo($$('.rcard:not(.is-out)'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .8, stagger: .05, ease: 'expo.out' });
    if (hasGsap) ScrollTrigger.refresh();
  });
  // only the cards on screen play
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target.querySelector('video'); if (!v) return;
    if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .35 });
  $$('.rcard').forEach((c) => vio.observe(c));

  /* ---------- stats ---------- */
  $('#stats').innerHTML = (S.stats || []).map((s) => `<div class="stat"><div class="stat__v"><span data-count="${+s.value || 0}">${+s.value || 0}</span><sup>${esc(s.suffix || '')}</sup></div><p class="stat__l">${esc(s.label)}</p></div>`).join('');

  /* ---------- photos ---------- */
  $('#photoGrid').innerHTML = projects.map((p) => `
    <article class="pcard" data-open="${esc(p.id)}" data-cat="${esc(p.category)}" data-cursor="View">
      <div class="pcard__img"><img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy"></div>
      <div class="pcard__meta"><div><h3 class="pcard__t">${esc(p.title)}</h3><p class="pcard__s">${esc(catName(p.category))}${p.subtitle ? ' — ' + esc(p.subtitle) : ''}</p></div><span class="pcard__y">${esc(p.year)}</span></div>
    </article>`).join('');
  $('#photoCount').textContent = pad2(projects.length);
  const pCats = cats.filter((c) => projects.some((p) => p.category === c.id));
  $('#photoChips').innerHTML = pCats.length > 1 ? `<button class="chip is-on" data-f="all">All</button>` + pCats.map((c) => `<button class="chip" data-f="${esc(c.id)}">${esc(c.name)}</button>`).join('') : '';
  $('#photoChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return; const f = b.dataset.f;
    $$('#photoChips .chip').forEach((x) => x.classList.toggle('is-on', x === b));
    $$('.pcard').forEach((c) => c.classList.toggle('is-out', f !== 'all' && c.dataset.cat !== f));
    if (hasGsap && !reduce) gsap.fromTo($$('.pcard:not(.is-out)'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .8, stagger: .05, ease: 'expo.out' });
    if (hasGsap) ScrollTrigger.refresh();
  });

  /* ---------- services / about / contact ---------- */
  $('#svcList').innerHTML = (S.services || []).map((s, i) => `<li data-img="${esc(s.image || '')}"><span class="svc__n">${pad2(i + 1)}</span><span class="svc__t">${esc(s.title)}</span><span class="svc__d">${esc(s.text || '')}</span><span class="svc__a">→</span></li>`).join('');
  $('#aboutImg').src = S.aboutImage || '';
  $('#aboutText').textContent = S.aboutText || '';
  $('#expList').innerHTML = (S.experience || []).map((x) => `<li><b>${esc(x.role)}</b><span>${esc(x.place)}</span><em>${esc(x.years)}</em></li>`).join('');
  $('#ctaTitle').textContent = C.ctaTitle || "Let's work together.";
  if (C.email) { $('#ctaMail').href = 'mailto:' + C.email; $('#ctaMail').textContent = C.email + ' ↗'; } else $('#ctaMail').style.display = 'none';
  if (!C.whatsapp) $('#ctaWa').style.display = 'none';
  const items = [
    C.instagram && ['Instagram', `https://instagram.com/${C.instagram.replace(/^@/, '')}`, '@' + C.instagram.replace(/^@/, '')],
    C.phone && ['Phone', `tel:${C.phone.replace(/\s/g, '')}`, C.phone],
    C.email && ['Email', `mailto:${C.email}`, C.email],
    S.location && ['Based in', '', S.location],
  ].filter(Boolean);
  $('#contactGrid').innerHTML = items.map(([k, h, v]) => `<div><small>${k}</small>${h ? `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(v)}</a>` : `<span>${esc(v)}</span>`}</div>`).join('');
  $('#mobileFoot').innerHTML = [C.whatsapp && ['WhatsApp', waUrl], ...items.filter((x) => x[1])].filter(Boolean).map(([k, h]) => `<a href="${esc(h)}" target="_blank" rel="noopener">${k} ↗</a>`).join('');
  $('#year').textContent = new Date().getFullYear();
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: S.timezone || 'Africa/Cairo' });
  const tick = () => { const t = fmt.format(new Date()); $('#clock').textContent = t; $('#clock2').textContent = t; };
  tick(); setInterval(tick, 10000);

  /* ---------- smooth scroll + nav ---------- */
  let lenis = null;
  if (!reduce && window.Lenis && !touch) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
  }
  const goTo = (t) => { if (lenis) lenis.scrollTo(t, { duration: 1.5 }); else if (t === 0) scrollTo({ top: 0, behavior: 'smooth' }); else t.scrollIntoView({ behavior: 'smooth' }); };
  $$('[data-link]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (!id || !id.startsWith('#')) return; e.preventDefault();
    const was = document.body.classList.contains('menu-open'); document.body.classList.remove('menu-open');
    setTimeout(() => (id === '#top' ? goTo(0) : $(id) && goTo($(id))), was ? 350 : 0);
  }));
  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  let lastY = 0;
  addEventListener('scroll', () => { const y = scrollY; $('#header').classList.toggle('is-hidden', y > lastY && y > 300 && !document.body.classList.contains('menu-open')); lastY = y; }, { passive: true });

  /* ---------- cursor / floating service image ---------- */
  if (!touch) {
    const cur = $('#cursor'), lab = $('#cursorLabel'); let mx = -99, my = -99, cx = mx, cy = my;
    addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; cur.style.opacity = 1; });
    (function loop() { cx += (mx - cx) * .22; cy += (my - cy) * .22; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
    document.addEventListener('mouseover', (e) => {
      const l = e.target.closest('[data-cursor]'), a = e.target.closest('a,button');
      cur.classList.toggle('is-label', !!l); lab.innerHTML = l ? (l.dataset.cursor === 'Play' ? '▶ Play' : esc(l.dataset.cursor)) : '';
      cur.classList.toggle('is-link', !l && !!a);
    });
    const fl = $('#float'); let fx = 0, fy = 0, tx = 0, ty = 0;
    addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
    (function floop() { fx += (tx - fx) * .12; fy += (ty - fy) * .12; fl.style.left = fx + 'px'; fl.style.top = fy + 'px'; requestAnimationFrame(floop); })();
    $$('.svc li').forEach((li) => {
      li.addEventListener('mouseenter', () => { if (!li.dataset.img) return; const im = new Image(); im.src = li.dataset.img; fl.appendChild(im); while (fl.children.length > 2) fl.firstChild.remove(); fl.classList.add('on'); });
      li.addEventListener('mouseleave', () => fl.classList.remove('on'));
    });
  }

  /* ---------- reel viewer (vertical swipe, like Reels/TikTok) ---------- */
  const viewer = $('#viewer'), vList = $('#vList');
  let vReels = [], vIdx = 0, muted = false, vOpen = false;
  const setMuteIcon = () => ($('#vMute').innerHTML = muted ? ICON.mute : ICON.snd);
  const vObs = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.intersectionRatio > .6) activate(+e.target.dataset.i); }), { root: vList, threshold: [.6] });
  function openViewer(id) {
    vReels = reelFilter === 'all' ? reels : reels.filter((r) => r.category === reelFilter);
    if (!vReels.some((r) => r.id === id)) vReels = reels;
    vIdx = Math.max(0, vReels.findIndex((r) => r.id === id));
    vList.innerHTML = vReels.map((r, i) => {
      const em = !isFile(r.src) && embedUrl(r.src);
      return `<section class="vslide${r.sound ? '' : ' no-sound'}" data-i="${i}">
        <div class="vslide__frame">
          ${isFile(r.src) ? `<video data-src="${esc(r.src)}" poster="${esc(r.poster || '')}" playsinline loop preload="none"></video><div class="vslide__tap"></div>`
            : em ? `<iframe data-src="${esc(em.src)}" allow="autoplay; fullscreen" allowfullscreen></iframe>` : `<a href="${esc(r.src)}" target="_blank" rel="noopener" style="display:grid;place-items:center;height:100%">Open ↗</a>`}
          <span class="vslide__paused">${ICON.play}</span>
          <div class="vslide__info"><small>${esc(catName(r.category))}</small><h3>${esc(r.title)}</h3></div>
          <div class="vslide__bar"><i></i></div>
        </div>
        <span class="nosound">No sound on this one</span>
      </section>`;
    }).join('');
    viewer.classList.add('is-open'); viewer.setAttribute('aria-hidden', 'false'); vOpen = true;
    document.body.style.overflow = 'hidden'; if (lenis) lenis.stop();
    $$('.rcard video, .phone video').forEach((v) => v.pause());
    $$('.vslide', vList).forEach((s) => {
      const v = s.querySelector('video'); if (!v) return;
      v.addEventListener('timeupdate', () => { s.querySelector('.vslide__bar i').style.width = (v.currentTime / (v.duration || 1)) * 100 + '%'; });
      s.querySelector('.vslide__tap').addEventListener('click', () => { if (v.paused) { v.play(); s.classList.remove('is-paused'); } else { v.pause(); s.classList.add('is-paused'); } });
    });
    vList.scrollTop = vList.children[vIdx].offsetTop;
    activate(vIdx);
    vObs.disconnect(); $$('.vslide', vList).forEach((s) => vObs.observe(s));
  }
  function activate(i) {
    if (!vOpen) return;
    vIdx = i; $('#vCount').textContent = `${pad2(i + 1)} / ${pad2(vReels.length)}`;
    const slides = $$('.vslide', vList);
    slides.forEach((s, k) => {
      const v = s.querySelector('video'), f = s.querySelector('iframe');
      if (k === i) {
        if (v) {
          if (!v.src) v.src = v.dataset.src;
          v.muted = muted; s.classList.remove('is-paused');
          v.play().catch(() => { v.muted = true; muted = true; setMuteIcon(); v.play().catch(() => {}); });
        }
        if (f && !f.src) f.src = f.dataset.src;
        const nv = slides[k + 1] && slides[k + 1].querySelector('video'); if (nv && !nv.src) { nv.preload = 'auto'; nv.src = nv.dataset.src; }
      } else { if (v && !v.paused) { v.pause(); v.currentTime = 0; } if (f && f.src) f.removeAttribute('src'); }
    });
  }
  function closeViewer() {
    vOpen = false; vObs.disconnect();
    $$('video', vList).forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
    vList.innerHTML = ''; viewer.classList.remove('is-open'); viewer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; if (lenis) lenis.start();
    $$('.phone video').forEach((v) => v.play().catch(() => {}));
  }
  const vStep = (d) => { const t = vList.children[Math.min(vReels.length - 1, Math.max(0, vIdx + d))]; if (t) vList.scrollTo({ top: t.offsetTop, behavior: 'smooth' }); };
  $('#vClose').onclick = closeViewer; $('#vUp').onclick = () => vStep(-1); $('#vDown').onclick = () => vStep(1);
  $('#vMute').onclick = () => { muted = !muted; setMuteIcon(); const v = vList.children[vIdx] && vList.children[vIdx].querySelector('video'); if (v) v.muted = muted; };
  setMuteIcon();
  document.addEventListener('click', (e) => { const r = e.target.closest('[data-reel]'); if (r) { e.preventDefault(); openViewer(r.dataset.reel); } });

  /* ---------- project view ---------- */
  const pv = $('#project'), pScroll = $('#projectScroll'), pInner = $('#projectInner');
  pScroll.setAttribute('data-lenis-prevent', '');
  let pOpen = false, currentImgs = [];
  function projectHTML(p) {
    const i = projects.indexOf(p), next = projects[(i + 1) % projects.length];
    const media = (p.media || []).filter((m) => m && m.src); let li = 0;
    const html = media.map((m) => {
      if (m.type === 'image') return `<figure class="p-item" data-lb="${li++}"><img src="${esc(m.src)}" alt="" loading="lazy" onload="if(this.naturalWidth>this.naturalHeight*1.15)this.parentNode.classList.add('p-item--wide')"></figure>`;
      if (isFile(m.src)) return `<figure class="p-item p-item--wide p-item--video${m.vertical ? ' vertical' : ''}"><video src="${esc(m.src)}" controls playsinline preload="metadata"></video></figure>`;
      const em = embedUrl(m.src);
      if (em) return `<figure class="p-item p-item--wide p-item--video${em.vertical || m.vertical ? ' vertical' : ''}"><iframe src="${esc(em.src)}" allow="autoplay; fullscreen" allowfullscreen loading="lazy"></iframe></figure>`;
      return `<a class="p-item p-item--wide p-link" href="${esc(m.src)}" target="_blank" rel="noopener">${esc(m.caption || 'Watch the film')} ↗</a>`;
    }).join('');
    currentImgs = media.filter((m) => m.type === 'image').map((m) => m.src);
    return `<header class="p-hero"><img src="${esc(p.cover)}" alt=""><div class="p-hero__txt"><span class="p-hero__cat">${esc(catName(p.category))} — ${esc(p.year)}</span><h2 class="wide">${esc(p.title)}</h2></div></header>
      <section class="p-info wrap"><ul class="p-meta">
        ${p.client ? `<li><span>Client</span><span>${p.clientUrl ? `<a href="${esc(p.clientUrl)}" target="_blank" rel="noopener">${esc(p.client)}</a>` : esc(p.client)}</span></li>` : ''}
        <li><span>Category</span><span>${esc(catName(p.category))}</span></li><li><span>Year</span><span>${esc(p.year)}</span></li>
        ${p.subtitle ? `<li><span>Series</span><span>${esc(p.subtitle)}</span></li>` : ''}</ul>
        <p class="p-desc">${esc(p.description || '')}</p></section>
      <section class="p-gallery wrap">${html}</section>
      ${next && next !== p ? `<a class="p-next" data-open="${esc(next.id)}" data-cursor="Next"><small>Next project</small><h3 class="wide">${esc(next.title)}</h3></a>` : ''}`;
  }
  function openProject(id, push = true) {
    const p = projects.find((x) => x.id === id); if (!p) return;
    if (push) history.pushState(null, '', '#p-' + id);
    if (lenis) lenis.stop(); document.body.style.overflow = 'hidden';
    pInner.innerHTML = projectHTML(p); pScroll.scrollTop = 0;
    if (pOpen) return; pOpen = true; pv.classList.add('is-open');
    if (hasGsap && !reduce) gsap.fromTo(pScroll, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'expo.inOut' });
    else pScroll.style.clipPath = 'none';
  }
  function closeProject(push = true) {
    if (!pOpen) return; if (push) history.pushState(null, '', location.pathname + location.search);
    const done = () => { pv.classList.remove('is-open'); pInner.innerHTML = ''; pOpen = false; document.body.style.overflow = ''; if (lenis) lenis.start(); };
    if (hasGsap && !reduce) gsap.to(pScroll, { clipPath: 'inset(0 0 100% 0)', duration: .8, ease: 'expo.inOut', onComplete: done }); else done();
  }
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openProject(o.dataset.open); return; }
    const f = e.target.closest('[data-lb]'); if (f) openLb(+f.dataset.lb);
  });
  $('#projectClose').onclick = () => closeProject();
  addEventListener('popstate', () => { const m = location.hash.match(/^#p-(.+)$/); if (m) openProject(m[1], false); else closeProject(false); });

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'); let lbI = 0;
  const showLb = () => { $('#lbStage').innerHTML = `<img src="${esc(currentImgs[lbI])}" alt="">`; $('#lbCount').textContent = `${pad2(lbI + 1)} / ${pad2(currentImgs.length)}`; };
  function openLb(i) { lbI = i; showLb(); lb.classList.add('is-open'); }
  const lbStep = (d) => { lbI = (lbI + d + currentImgs.length) % currentImgs.length; showLb(); };
  $('#lbClose').onclick = () => lb.classList.remove('is-open'); $('#lbNext').onclick = () => lbStep(1); $('#lbPrev').onclick = () => lbStep(-1);
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('is-open'); });
  let sx = 0; lb.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) lbStep(d < 0 ? 1 : -1); });
  addEventListener('keydown', (e) => {
    if (lb.classList.contains('is-open')) { if (e.key === 'Escape') lb.classList.remove('is-open'); if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); return; }
    if (vOpen) { if (e.key === 'Escape') closeViewer(); if (e.key === 'ArrowDown') { e.preventDefault(); vStep(1); } if (e.key === 'ArrowUp') { e.preventDefault(); vStep(-1); } if (e.key === 'm') $('#vMute').click(); return; }
    if (pOpen && e.key === 'Escape') closeProject();
  });

  /* ---------- loader ---------- */
  await new Promise((resolve) => {
    if (reduce) return resolve();
    const need = feat.map((r) => r.poster).filter(Boolean); let done = 0;
    need.forEach((s) => { const i = new Image(); i.onload = i.onerror = () => done++; i.src = s; });
    const start = performance.now(); let shown = 0;
    (function step(now) {
      const el = now - start;
      let goal = Math.min(need.length ? done / need.length : 1, el / 1400) * 100; if (el > 5000) goal = 100;
      shown = Math.min(goal, shown + Math.max((goal - shown) * .14, .5));
      $('#loaderCount').textContent = Math.floor(shown); $('#loaderBar').style.transform = `scaleX(${shown / 100})`;
      if (shown >= 99.9) { $('#loaderCount').textContent = '100'; return setTimeout(resolve, 120); }
      requestAnimationFrame(step);
    })(start);
  });

  if (!hasGsap || reduce) {
    $('#loader').remove(); document.body.classList.remove('is-loading');
    $$('.intro__text .w').forEach((w) => (w.style.opacity = 1));
    if (location.hash.startsWith('#p-')) openProject(location.hash.slice(3), false);
    return;
  }

  /* ---------- animations ---------- */
  gsap.registerPlugin(ScrollTrigger);
  const chars = $$('#heroTitle .ch');
  const phoneEls = $$('.phone');
  gsap.set(chars, { yPercent: 110 });
  gsap.set(phoneEls, { y: '70vh', opacity: 0 });
  gsap.set('.hero__meta, .hero__bottom, .header', { opacity: 0, y: 20 });
  gsap.timeline()
    .to('#loader', { yPercent: -100, duration: 1, ease: 'expo.inOut' })
    .add(() => document.body.classList.remove('is-loading'), '<.2')
    .to(chars, { yPercent: 0, duration: 1.2, stagger: .03, ease: 'expo.out' }, '-=.45')
    .to(phoneEls, { y: 0, opacity: 1, duration: 1.4, stagger: .09, ease: 'expo.out' }, '<.1')
    .to('.hero__meta, .hero__bottom, .header', { opacity: 1, y: 0, duration: .9, stagger: .08, ease: 'expo.out' }, '<.3')
    .add(() => { $('#loader').remove(); if (location.hash.startsWith('#p-')) openProject(location.hash.slice(3), false); });

  // phones fan out while scrolling past the hero (desktop)
  gsap.matchMedia().add('(min-width: 861px)', () => {
    const st = { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.phone--l', { x: '-=16vw', y: -40, ease: 'none', scrollTrigger: st });
    gsap.to('.phone--r', { x: '+=16vw', y: -40, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('.phone--c', { y: -80, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('#heroL1', { xPercent: -10, ease: 'none', scrollTrigger: { ...st } });
    gsap.to('#heroL2', { xPercent: 10, ease: 'none', scrollTrigger: { ...st } });
  });

  gsap.to('.intro__text .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.intro__text', start: 'top 80%', end: 'bottom 50%', scrub: true } });
  $$('.sec-title, .contact__title, .about__name, .about__text').forEach((el) => gsap.from(el, { y: 70, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  ScrollTrigger.batch('.rcard, .pcard, .svc li, .exp li, .stat', { start: 'top 94%', once: true, onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1.1, stagger: .07, ease: 'expo.out' }) });
  gsap.fromTo('.about__img img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.giant', { yPercent: 50, ease: 'none', scrollTrigger: { trigger: '.giant', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  $$('[data-count]').forEach((el) => { const o = { v: 0 }, end = +el.dataset.count; el.textContent = 0; gsap.to(o, { v: end, duration: 2, ease: 'expo.out', onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: 'top 94%' } }); });

  // red band marquee, speeds up with scroll
  const band = $('#band'); let bx = 0, vel = 0, dir = -1;
  if (lenis) lenis.on('scroll', (e) => { vel = e.velocity; if (e.direction) dir = e.direction > 0 ? -1 : 1; });
  else addEventListener('scroll', () => { const d = scrollY - (window.__ly || 0); window.__ly = scrollY; vel = d; if (d) dir = d > 0 ? -1 : 1; }, { passive: true });
  gsap.ticker.add(() => {
    const third = band.scrollWidth / 3; if (!third) return;
    bx += (1.2 + Math.min(Math.abs(vel), 40) * .35) * dir;
    if (bx <= -third) bx += third; if (bx > 0) bx -= third;
    band.style.transform = `translate3d(${bx}px,0,0)`; vel *= .92;
  });
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
