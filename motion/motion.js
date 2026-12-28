/* AN Motion : système d'animation réutilisable, piloté par des attributs HTML.
   Dépend de gsap, ScrollTrigger, SplitText et lenis (dossier vendor/).
   Sans eux, ou si l'appareil demande moins de mouvement, tout le contenu reste visible et utilisable. */
window.Motion = (() => {
  const T = { out: 'power3.out', long: 'expo.out', soft: 'power2.inOut', d: .9, y: 44, step: .08 };   // réglages communs
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const souris = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const G = window.gsap, ST = window.ScrollTrigger, anime = !!(G && ST) && !calme;
  if (G && ST) G.registerPlugin(ST, ...(window.SplitText ? [SplitText] : []));
  if (anime) G.ticker.lagSmoothing(0);              // un onglet ralenti saute des images au lieu de rester figé au départ
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let lenis = null;

  /* ---------- Défilement ---------- */
  function defilement() {
    if (anime && souris && window.Lenis) {            // au doigt, le défilement natif reste le meilleur
      lenis = new Lenis({ lerp: .11, prevent: n => !!n.closest?.('[data-lenis-prevent]') });
      lenis.on('scroll', ST.update);
      G.ticker.add(t => lenis.raf(t * 1000));
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return;
      const c = document.getElementById(a.hash.slice(1)); if (!c) return;
      e.preventDefault(); aller(c);
    });
  }
  function aller(c) {
    const h = -(document.querySelector('header')?.offsetHeight || 0) + 1;
    if (lenis) lenis.scrollTo(c, { offset: h, duration: 1.2 });
    else scrollTo({ top: c.getBoundingClientRect().top + scrollY + h, behavior: calme ? 'auto' : 'smooth' });
    if (!c.hasAttribute('tabindex')) c.tabIndex = -1;
    c.focus({ preventScroll: true });
  }
  function progression() {
    const p = document.createElement('div'); p.className = 'm-progress'; document.body.append(p);
    const h = document.querySelector('header'); let prevu = false;
    const maj = () => { prevu = false; p.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; h?.classList.toggle('compact', scrollY > 60); };
    addEventListener('scroll', () => { if (!prevu) { prevu = true; requestAnimationFrame(maj); } }, { passive: true }); maj();
  }

  /* ---------- Apparitions : seulement ce qui est encore sous l'écran ---------- */
  const dessous = e => e.getBoundingClientRect().top > innerHeight * .95;
  function apparitions(r) {
    $$('[data-reveal]', r).filter(dessous).forEach(e => G.from(e, { y: T.y, autoAlpha: 0, duration: T.d, ease: T.out, clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: e, start: 'top 88%', once: true } }));
    $$('[data-stagger]', r).filter(dessous).forEach(e => G.from(e.children, { y: T.y, autoAlpha: 0, duration: T.d, ease: T.out, stagger: T.step, clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: e, start: 'top 85%', once: true } }));
    $$('[data-mask]', r).filter(dessous).forEach(e => G.fromTo(e, { clipPath: 'inset(100% 0 0 0 round 28px)' }, { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.2, ease: T.long, clearProps: 'clipPath', scrollTrigger: { trigger: e.parentElement, start: 'top 85%', once: true } }));
    $$('[data-count]', r).filter(dessous).forEach(e => {
      const fin = +e.dataset.count, o = { v: fin * .4 }, dit = v => e.textContent = Math.round(v).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
      G.to(o, { v: fin, duration: 1.4, ease: T.long, onUpdate: () => dit(o.v), onComplete: () => dit(fin), scrollTrigger: { trigger: e, start: 'top 90%', once: true } });
    });
    $$('[data-parallax]', r).forEach(e => { const v = +e.dataset.parallax || 10; G.fromTo(e, { yPercent: -v }, { yPercent: v, ease: 'none', scrollTrigger: { trigger: e.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); });
  }

  /* ---------- Titres découpés : mots (intro) ou lettres, derrière un masque ---------- */
  function titres(r) {
    if (!window.SplitText) return;
    $$('[data-split]', r).forEach(e => {
      const intro = e.dataset.split === 'intro', lettres = e.dataset.split === 'chars';
      if (!intro && !dessous(e)) return;
      const s = SplitText.create(e, { type: lettres ? 'words,chars' : 'words', mask: lettres ? 'chars' : 'words' });
      G.from(lettres ? s.chars : s.words, {
        yPercent: 110, rotation: lettres ? 8 : 0, duration: 1.1, ease: T.long, stagger: lettres ? .022 : .06,
        onComplete: () => s.revert(), scrollTrigger: intro ? null : { trigger: e, start: 'top 88%', once: true }
      });
    });
  }

  /* ---------- Souris : aimant, inclinaison 3D, lumière, curseur ---------- */
  function sourisFx(r) {
    $$('[data-glow]', r).forEach(e => e.addEventListener('pointermove', v => { const b = e.getBoundingClientRect(); e.style.setProperty('--mx', v.clientX - b.left + 'px'); e.style.setProperty('--my', v.clientY - b.top + 'px'); }));
    if (!anime || !souris) return;
    $$('[data-magnetic]', r).forEach(e => {
      const x = G.quickTo(e, 'x', { duration: .5, ease: T.out }), y = G.quickTo(e, 'y', { duration: .5, ease: T.out });
      e.addEventListener('pointermove', v => { const b = e.getBoundingClientRect(); x((v.clientX - b.left - b.width / 2) * .28); y((v.clientY - b.top - b.height / 2) * .35); });
      e.addEventListener('pointerleave', () => G.to(e, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.45)', overwrite: true, onComplete: () => { x(0); y(0); } }));
    });
    $$('[data-tilt]', r).forEach(e => {
      const m = +e.dataset.tilt || 7; G.set(e, { transformPerspective: 900 });
      const rx = G.quickTo(e, 'rotationX', { duration: .6, ease: T.out }), ry = G.quickTo(e, 'rotationY', { duration: .6, ease: T.out }), z = e.closest('[data-tilt-zone]') || e;
      z.addEventListener('pointermove', v => { const b = z.getBoundingClientRect(); ry(((v.clientX - b.left) / b.width - .5) * 2 * m); rx((.5 - (v.clientY - b.top) / b.height) * 2 * m); });
      z.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }
  function curseur() {
    if (!anime || !souris) return;
    const c = document.createElement('div'); c.className = 'm-cursor'; c.ariaHidden = 'true'; document.body.append(c);
    const x = G.quickTo(c, 'x', { duration: .35, ease: T.out }), y = G.quickTo(c, 'y', { duration: .35, ease: T.out });
    addEventListener('pointermove', v => {
      const t = v.target.closest?.('[data-cursor]'), b = v.target.closest?.('a,button,summary,label');
      const aimant = v.target.closest?.('[data-magnetic]')?.getBoundingClientRect();
      x(aimant ? (v.clientX + aimant.left + aimant.width / 2) / 2 : v.clientX); y(aimant ? (v.clientY + aimant.top + aimant.height / 2) / 2 : v.clientY);
      c.classList.add('on'); c.classList.toggle('txt', !!t && !b); c.classList.toggle('big', !!b); c.textContent = t && !b ? t.dataset.cursor : '';
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => c.classList.remove('on'));
  }
  function ondes() {
    document.addEventListener('pointerdown', v => {
      const e = v.target.closest?.('[data-ripple]'); if (!e || calme) return;
      const b = e.getBoundingClientRect(), o = document.createElement('span'), d = Math.hypot(b.width, b.height) * 2;
      o.className = 'm-ripple'; o.style.cssText = `width:${d}px;height:${d}px;left:${v.clientX - b.left}px;top:${v.clientY - b.top}px`;
      e.append(o); o.addEventListener('animationend', () => o.remove());
    });
  }

  /* ---------- Ruban infini : accélère avec le défilement, se tire au doigt ---------- */
  function rubans(r) {
    $$('[data-marquee]', r).forEach(e => {
      const set = document.createElement('div'); set.className = 'm-set'; set.append(...e.childNodes);
      const piste = document.createElement('div'); piste.className = 'm-track'; piste.append(set); e.append(piste);
      if (!anime) return;
      const base = +e.dataset.marquee || 60, sens = Math.sign(base); let x = 0, l = 0, vit = Math.abs(base), prise = null, vu = false;
      const remplir = () => { while (piste.children.length > 1) piste.lastChild.remove(); l = set.offsetWidth; if (!l) return; for (let n = Math.ceil(e.offsetWidth / l); n > 0; n--) { const c = set.cloneNode(true); c.ariaHidden = 'true'; piste.append(c); } };
      remplir(); new ResizeObserver(remplir).observe(set); new ResizeObserver(remplir).observe(e);
      new IntersectionObserver(([i]) => vu = i.isIntersecting).observe(e);
      e.addEventListener('pointerdown', v => { prise = v.clientX; });
      addEventListener('pointermove', v => { if (prise !== null) { x += v.clientX - prise; prise = v.clientX; } }, { passive: true });
      for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => prise = null);
      let y0 = scrollY;
      G.ticker.add((t, ms) => {
        const dy = scrollY - y0; y0 = scrollY; if (!vu || !l) return;
        vit += (Math.abs(base) + Math.min(900, Math.abs(dy) / Math.max(ms, 1) * 400) - vit) * .08;
        if (prise === null) x -= sens * vit * Math.min(ms, 50) / 1000;
        x = ((x % l) - l) % l; piste.style.transform = `translate3d(${x}px,0,0) skewX(${-sens * Math.min(8, (vit - Math.abs(base)) / 70)}deg)`;
      });
    });
  }

  /* ---------- Défileur : doigt, souris, clavier, boutons ; options coverflow et data-auto ---------- */
  function defileurs(r) {
    $$('[data-slider]', r).forEach(e => {
      const cartes = [...e.children], flow = e.dataset.slider === 'coverflow'; e.tabIndex = 0;
      const milieu = () => e.scrollLeft + e.clientWidth / 2, centre = c => c.offsetLeft - e.offsetLeft * (c.offsetParent !== e) + c.offsetWidth / 2;
      const actif = () => cartes.reduce((a, c, i) => Math.abs(centre(c) - milieu()) < Math.abs(centre(cartes[a]) - milieu()) ? i : a, 0);
      const va = i => { const c = cartes[(i + cartes.length) % cartes.length]; e.scrollTo({ left: centre(c) - e.clientWidth / 2, behavior: calme ? 'auto' : 'smooth' }); };
      let prevu = false;
      const maj = () => {
        prevu = false; const a = actif(); cartes.forEach((c, i) => c.classList.toggle('actif', i === a));
        if (flow && !calme) cartes.forEach(c => { const d = (centre(c) - milieu()) / c.offsetWidth, k = Math.max(-1, Math.min(1, d)); c.firstElementChild.style.transform = `translateX(${-d * 24}%) perspective(1100px) translateZ(${-Math.min(2, Math.abs(d)) * 110}px) rotateY(${-k * 34}deg)`; c.style.zIndex = 10 - Math.round(Math.abs(d) * 4); });
        e.dispatchEvent(new CustomEvent('m:actif', { detail: a }));
      };
      const demande = () => { if (!prevu) { prevu = true; requestAnimationFrame(maj); } };
      e.addEventListener('scroll', demande, { passive: true }); new ResizeObserver(demande).observe(e); maj();
      e.addEventListener('keydown', v => { const d = { ArrowRight: 1, ArrowLeft: -1 }[v.key]; if (d) { v.preventDefault(); va(Math.max(0, Math.min(cartes.length - 1, actif() + d))); } });
      $$(`[data-for="${e.id}"]`).forEach(b => b.addEventListener('click', () => va(actif() + +b.dataset.dir)));
      let x0 = null, s0, der, v = 0;                                  // tirer à la souris, avec élan
      e.addEventListener('pointerdown', p => { if (p.pointerType === 'mouse' && p.button === 0) { x0 = der = p.clientX; s0 = e.scrollLeft; v = 0; } });
      addEventListener('pointermove', p => { if (x0 === null) return; if (Math.abs(p.clientX - x0) > 5) e.classList.add('m-drag'); v = v * .6 + (p.clientX - der) * .4; der = p.clientX; e.scrollLeft = s0 - (p.clientX - x0); }, { passive: true });
      addEventListener('pointerup', () => { if (x0 === null) return; x0 = null; if (!e.classList.contains('m-drag')) return; const but = milieu() - v * 14; const i = cartes.reduce((a, c, k) => Math.abs(centre(c) - but) < Math.abs(centre(cartes[a]) - but) ? k : a, 0); va(i); setTimeout(() => e.classList.remove('m-drag'), 500); });
      e.addEventListener('dragstart', d => d.preventDefault());
      if (e.dataset.auto && !calme) {                                  // défile seul, s'arrête dès qu'on y touche
        let stop = false, vu = false; new IntersectionObserver(([i]) => vu = i.isIntersecting).observe(e);
        for (const n of ['pointerenter', 'pointerdown', 'focusin']) e.addEventListener(n, () => stop = true); e.addEventListener('pointerleave', () => stop = false);
        setInterval(() => { if (!stop && vu && !document.hidden) va(actif() + 1); }, +e.dataset.auto);
      }
    });
  }

  /* ---------- Section épinglée qui défile de côté (ordinateur) ; défileur natif au doigt ---------- */
  function lateral(r) {
    $$('[data-pin-x]', r).forEach(e => {
      const piste = e.querySelector('[data-track]');
      G.matchMedia().add('(min-width:901px) and (hover:hover) and (min-height:560px)', () => {
        e.classList.add('epingle'); const reste = () => Math.max(0, piste.scrollWidth - document.documentElement.clientWidth);
        const t = G.to(piste, { x: () => -reste(), ease: 'none', scrollTrigger: { trigger: e, start: 'top top', end: () => '+=' + reste(), pin: true, scrub: true, invalidateOnRefresh: true, anticipatePin: 1 } });
        const f = v => { const s = t.scrollTrigger, c = v.target.closest('[data-track]>*'); if (!c || !v.target.matches(':focus-visible')) return; e.scrollLeft = 0; const y = s.start + Math.min(reste(), Math.max(0, c.offsetLeft - 80)); lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); };
        piste.addEventListener('focusin', f);
        return () => { e.classList.remove('epingle'); piste.removeEventListener('focusin', f); };
      });
    });
  }

  /* ---------- Film : la carte grandit jusqu'au plein écran, puis chaque image balaie la précédente ---------- */
  function films(r) {
    $$('[data-film]', r).forEach(e => {
      const cadre = e.querySelector('[data-frame]'), im = $$('[data-frame] img', e), tx = $$('[data-step]', e);
      e.classList.add('anime');
      const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: e, start: 'top top', end: () => '+=' + innerHeight * 2.6, pin: true, scrub: .4, anticipatePin: 1 } });
      tl.fromTo(cadre, { clipPath: 'inset(14% 24% 14% 24% round 32px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1, ease: 'power1.inOut' }).fromTo(im[0], { scale: 1.25 }, { scale: 1, duration: 1 }, 0);
      G.set(tx.slice(1), { autoAlpha: 0, y: 30 });
      im.slice(1).forEach((m, i) => {
        const p = 1.15 + i * 1.15;
        tl.fromTo(m, { clipPath: 'inset(0% 0% 0% 100%)', scale: 1.15 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1 }, p)
          .to(tx[i], { autoAlpha: 0, y: -30, duration: .25 }, p + .25).to(tx[i + 1], { autoAlpha: 1, y: 0, duration: .3 }, p + .5);
      });
      tl.to({}, { duration: .35 });
    });
  }

  /* ---------- Transition liquide : recouvre, change la page, découvre ---------- */
  let nappe;
  function liquide(changer) {
    if (!anime) { changer(); return Promise.resolve(); }
    if (!nappe) { document.body.insertAdjacentHTML('beforeend', '<svg class="m-liquid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--m-accent)"/><path fill="var(--m-cover,#1b2735)"/></svg>'); nappe = document.querySelector('.m-liquid'); }
    const [a, b] = nappe.children, monte = (p, v) => p.setAttribute('d', `M0 100V${100 - v.h}Q50 ${100 - v.h - v.c} 100 ${100 - v.h}V100Z`), vide = (p, v) => p.setAttribute('d', `M0 0V${100 - v.h}Q50 ${100 - v.h - v.c} 100 ${100 - v.h}V0Z`);
    const lance = (p, f, at, tl) => { const v = { h: 0, c: 0 }; f(p, v); tl.to(v, { h: 100, duration: .7, ease: 'power3.inOut', onUpdate: () => f(p, v) }, at).to(v, { c: 32, duration: .35, ease: 'sine.out' }, at).to(v, { c: 0, duration: .35, ease: 'sine.in' }, at + .35); };
    return new Promise(fini => {
      G.set(nappe, { visibility: 'visible' }); a.setAttribute('d', ''); b.setAttribute('d', '');
      const tl = G.timeline({ onComplete: () => { G.set(nappe, { visibility: 'hidden' }); fini(); } });
      lance(a, monte, 0, tl); lance(b, monte, .12, tl);
      tl.add(() => { changer(); a.setAttribute('d', ''); }, .84); lance(b, vide, .9, tl);
    });
  }

  /* ---------- Barre d'onglets à creux liquide (mobile) : 800 ms, ressort doux ---------- */
  function onglets() {
    const n = document.querySelector('[data-tabbar]'); if (!n) return;
    const p = n.querySelector('path'), o = n.querySelector('.bulle'), a = $$('a', n), v = { x: 0 }; let ici = -1;
    const trace = () => { const w = n.offsetWidth, h = n.offsetHeight, x = v.x; p.setAttribute('d', `M0 0H${x - 52}C${x - 30} 0 ${x - 34} 34 ${x} 34C${x + 34} 34 ${x + 30} 0 ${x + 52} 0H${w}V${h}H0Z`); o.style.transform = `translate3d(${x}px,0,0)`; };
    const pose = (i, net) => { const x = a[i].offsetLeft + a[i].offsetWidth / 2; a.forEach((l, k) => { l.classList.toggle('actif', k === i); k === i ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'); }); if (net || !anime) { v.x = x; trace(); } else G.to(v, { x, duration: .8, ease: 'back.out(1.3)', onUpdate: trace, overwrite: true }); ici = i; };
    const cibles = a.map(l => document.getElementById(l.hash.slice(1)));
    const lire = () => { let i = 0; cibles.forEach((c, k) => { if (c && c.getBoundingClientRect().top < innerHeight * .5) i = k; }); if (i !== ici) pose(i); };
    let prevu = false; addEventListener('scroll', () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; lire(); }); } }, { passive: true });
    pose(0, true); new ResizeObserver(() => n.offsetWidth && pose(Math.max(0, ici), true)).observe(n); lire();
  }

  function dans(r = document) { sourisFx(r); rubans(r); defileurs(r); }
  async function init() {
    ondes(); progression(); defilement(); onglets(); dans();
    if (anime) {
      await Promise.race([document.fonts?.ready, new Promise(f => setTimeout(f, 1200))]);
      curseur(); films(document); lateral(document);                 // les épingles d'abord : elles changent la hauteur de la page
      apparitions(document); titres(document); ST.sort(); ST.refresh();
      addEventListener('load', () => ST.refresh());
    }
    document.documentElement.classList.remove('m-wait');
  }
  return { init, dans, liquide, aller, T, anime, calme, souris, get lenis() { return lenis; } };
})();
