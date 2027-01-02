/* Carte, panier, réservation et accueil tournant. Le contenu est dans contenu.js, les animations communes dans motion/ */
{
const R = window.RESTO, $ = i => document.getElementById(i), q = (s, r = document) => [...r.querySelectorAll(s)];
const net = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const F = n => n.toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0'), prix = n => F(n) + '\u00a0FCFA';
const plat = id => R.plats.find(p => p.id === id), JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const wa = m => `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(m)}`;
const garde = { lire(k) { try { return JSON.parse(localStorage.getItem('resto-' + k)); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem('resto-' + k, JSON.stringify(v)); } catch { } } };
/* l'heure du restaurant, même si le client est à l'étranger */
const ici = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Douala', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { d: `${p.year}-${p.month}-${p.day}`, h: `${p.hour}:${p.minute}` }; };
const jour = d => { const [a, m, j] = d.split('-').map(Number); return new Date(a, m - 1, j).getDay(); };
const heure = h => h.replace(':00', ' h').replace(':', ' h ');

q('[data-nom]').forEach(e => e.textContent = R.nom); document.title = R.nom; q('[data-accroche]').forEach(e => e.textContent = R.accroche);
if (R.mention) q('[data-demo]').forEach(e => e.textContent = R.mention);
if (!R.demo) q('[data-demo]').forEach(e => e.remove());

/* ---------- Carte ---------- */
$('ruban').innerHTML = R.plats.filter(p => p.i).map(p => `<span>${p.n}</span>`).join('');
$('filtres').innerHTML = [['', 'Tout'], ...R.categories].map(([k, n], i) => `<button type="button" data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('');
$('grille').innerHTML = R.plats.filter(p => p.i).map(p => `<div data-c="${p.c}"><button type="button" class="plat${p.verre ? ' verre' : ''}" style="--f:${p.f}" data-lift data-plat="${p.id}" aria-label="${p.n}, ${prix(p.p)}, choisir"><span class="rond"><img src="${p.i}" alt="" loading="lazy" width="720" height="720"></span><b>${p.n}</b><span class="d">${p.d}</span><span class="bas"><span class="prix">${F(p.p)} <i>FCFA</i></span><span class="plus" aria-hidden="true">+</span></span></button></div>`).join('');
$('listes').innerHTML = R.categories.map(([k, n]) => { const l = R.plats.filter(p => p.c === k && !p.i); return l.length ? `<div data-c="${k}"><h3>${n}</h3>${l.map(p => `<div class="ligne"><span>${p.n}</span><span class="prix">${F(p.p)} <i>FCFA</i></span><button type="button" data-ajoute="${p.id}" data-ripple aria-label="Ajouter ${p.n}">+</button></div>`).join('')}</div>` : ''; }).join('');
$('filtres').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  q('button', $('filtres')).forEach(x => x.setAttribute('aria-pressed', x === b));
  const montre = q('#grille>*,#listes>*').filter(x => !(x.hidden = !!b.dataset.k && x.dataset.c !== b.dataset.k));
  $('grille').hidden = !montre.some(x => x.parentElement === $('grille'));
  if (Motion.anime) { gsap.fromTo(montre, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .04, ease: 'power3.out', clearProps: 'all' }); ScrollTrigger.refresh(); }
});

/* ---------- Panier ---------- */
const MODES = ['Sur place', 'À emporter', 'Livraison'];
let panier = (garde.lire('panier') || []).filter(l => l && plat(l.id) && l.q > 0 && l.q < 100).map(l => ({ id: l.id, o: String(l.o || ''), q: Math.floor(l.q) }));
let infos = { mode: 1, nom: '', table: '', zone: '', repere: '', ...garde.lire('client') };
const total = () => panier.reduce((s, l) => s + plat(l.id).p * l.q, 0), nombre = () => panier.reduce((s, l) => s + l.q, 0);
const ajoute = (id, n = 1, o = '') => { const l = panier.find(l => l.id === id && l.o === o); l ? l.q = Math.min(99, l.q + n) : panier.push({ id, o, q: n }); dessine(); };
const vole = (src, x, y) => {
  if (!Motion.anime) return; const c = $('nb').getBoundingClientRect(), v = src ? document.createElement('img') : document.createElement('i');
  v.className = 'vol'; if (src) { v.src = src; v.alt = ''; } else v.style.background = 'var(--feu)'; document.body.append(v);
  gsap.set(v, { x: x - 45, y: y - 45, scale: src ? 1.6 : .4 });
  gsap.timeline({ onComplete: () => v.remove() }).to(v, { x: c.x - 29, duration: .75, ease: 'power1.in' }, 0).to(v, { y: c.y - 29, duration: .75, ease: 'back.in(1.4)' }, 0).to(v, { scale: .2, rotation: 260, duration: .75, ease: 'power2.in' }, 0).fromTo('#nb', { scale: 1.6 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)' }, .72);
};
$('modes').innerHTML = MODES.map((m, i) => `<label><input type="radio" name="mode" id="m${i}" value="${i}"><span>${m}</span></label>`).join('');
$('cz').innerHTML = '<option value="">Choisir</option>' + R.livraison.map((z, i) => `<option value="${i}">${z.z} (${prix(z.p)})</option>`).join('') + '<option value="x">Autre quartier</option>';
function dessine() {
  garde.ecrire('panier', panier); garde.ecrire('client', infos);
  $('nb').textContent = nombre(); $('ouvrepan').setAttribute('aria-label', `Panier, ${nombre()} article${nombre() > 1 ? 's' : ''}`);
  $('suite').hidden = !panier.length;
  $('lignes').innerHTML = panier.length ? panier.map((l, i) => { const p = plat(l.id); return `<div class="art">${p.i ? `<img src="${p.i}" alt=""${p.verre ? ' class="verre"' : ''}>` : ''}<div><b>${p.n}</b><small>${l.o ? net(l.o) + '<br>' : ''}${prix(p.p * l.q)}</small></div><div class="pas"><button type="button" data-q="${i},-1" aria-label="Retirer un ${p.n}">−</button><output>${l.q}</output><button type="button" data-q="${i},1" aria-label="Ajouter un ${p.n}">+</button></div></div>`; }).join('') : '<div class="vide">Votre panier est vide.<br><button class="btn" type="button" data-ferme>Choisir un plat</button></div>';
  const m = +infos.mode, z = R.livraison[infos.zone], port = m === 2 && z ? z.p : 0;
  $('ctw').hidden = m !== 0; $('czw').hidden = $('caw').hidden = m !== 2;
  $('det').textContent = m === 2 ? z ? `Plats ${prix(total())}, livraison ${prix(port)}` : 'Livraison en plus, selon le quartier' : 'Total'; $('total').textContent = prix(total() + port);
  const n = ici(), h = R.horaires[jour(n.d)], ouvert = h && n.h >= h[0] && n.h < h[1];
  $('pferme').hidden = ouvert; $('pferme').textContent = 'Le restaurant est fermé en ce moment. Il vous répondra à l\'ouverture.';
  const manque = m === 0 && !infos.table.trim() ? 'Indiquez votre numéro de table.' : m === 2 && infos.zone === '' ? 'Choisissez votre quartier de livraison.' : m === 2 && !infos.repere.trim() ? 'Donnez un repère pour le livreur.' : '';
  const msg = [`Bonjour ${R.nom}, je voudrais commander :`, ...panier.map(l => `• ${l.q} × ${plat(l.id).n}${l.o ? ` (${l.o})` : ''} : ${prix(plat(l.id).p * l.q)}`), '', m === 0 ? `Sur place, table ${infos.table.trim()}` : m === 1 ? 'À emporter' : `Livraison : ${z ? `${z.z} (${prix(port)})` : 'autre quartier, prix à confirmer'}, ${infos.repere.trim()}`, `Total : ${prix(total() + port)}${m === 2 && !z ? ' + livraison' : ''}`, infos.nom.trim() && `Nom : ${infos.nom.trim()}`].filter((x, i) => x || x === '').join('\n').trim();
  pret($('cenv'), $('caide'), manque, msg, 'Rien n\'est commandé avant votre envoi dans WhatsApp.');
}
/* bouton d'envoi : inactif tant qu'il manque une information, et il dit laquelle */
function pret(a, aide, manque, msg, dit) { a.setAttribute('aria-disabled', !!manque); manque ? a.removeAttribute('href') : a.href = wa(msg); aide.textContent = manque || dit; }
$('lignes').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const [i, d] = b.dataset.q.split(',').map(Number), l = panier[i]; l.q = Math.min(99, l.q + d); if (l.q < 1) panier.splice(i, 1); dessine(); (q(`[data-q="${i},${d}"]`)[0] || q('[data-ferme]', $('panier'))[0]).focus(); });
const CH = { cnom: 'nom', ct: 'table', cz: 'zone', ca: 'repere' };
const remplit = () => { for (const k in CH) $(k).value = infos[CH[k]]; ($('m' + infos.mode) || $('m1')).checked = true; };
$('suite').addEventListener('input', e => { if (e.target.name === 'mode') infos.mode = +e.target.value; else infos[CH[e.target.id]] = e.target.value; dessine(); });

/* ---------- Fenêtres ---------- */
const ouvre = d => { d.showModal(); d.scrollTop = 0; Motion.lenis?.stop(); document.documentElement.style.overflow = 'hidden'; };
for (const d of [$('fiche'), $('panier')]) {
  d.addEventListener('close', () => { Motion.lenis?.start(); document.documentElement.style.overflow = ''; });
  d.addEventListener('click', e => { if (e.target === d) { const b = d.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close(); } if (e.target.closest('[data-ferme]')) d.close(); });
}
$('ouvrepan').addEventListener('click', () => { dessine(); ouvre($('panier')); });
let cours = null, combien = 1;
const choisir = id => {
  const p = cours = plat(id), D = $('fiche'), puces = (n, l) => l.map((x, i) => `<label><input type="radio" name="${n}" value="${x}" ${i ? '' : 'checked'}><span>${x}</span></label>`).join(''); combien = 1;
  D.innerHTML = `<button class="x" type="button" data-ferme aria-label="Fermer">×</button><div class="vue${p.verre ? ' verre' : ''}" style="--fond:${p.f}"><img src="${p.i}" alt=""></div><h2 id="ft">${p.n}</h2><p>${p.d}</p>${p.acc ? `<fieldset><legend>Accompagnement compris</legend><div class="chips">${puces('fa', R.accompagnements)}</div></fieldset>` : ''}${(p.opts || [['Piment', R.piment]]).map(([n, l], i) => `<fieldset><legend>${n}</legend><div class="chips">${puces('fp' + i, l)}</div></fieldset>`).join('')}<div class="pied"><div class="pas"><button type="button" data-n="-1" aria-label="Moins">−</button><output>1</output><button type="button" data-n="1" aria-label="Plus">+</button></div><button class="btn" type="button" data-ok data-ripple>Ajouter, ${prix(p.p)}</button></div>`;
  ouvre(D);
};
$('fiche').addEventListener('click', e => {
  const n = e.target.closest('[data-n]'), D = $('fiche');
  if (n) { combien = Math.max(1, Math.min(20, combien + +n.dataset.n)); D.querySelector('output').textContent = combien; D.querySelector('[data-ok]').textContent = `Ajouter, ${prix(cours.p * combien)}`; }
  if (e.target.closest('[data-ok]')) { const o = q('input:checked', D).map(i => i.value).join(', '), b = D.querySelector('.vue img').getBoundingClientRect(); D.close(); ajoute(cours.id, combien, o); vole(cours.i, b.x + b.width / 2, b.y + b.height / 2); }
});
document.addEventListener('click', e => {
  const p = e.target.closest('[data-plat]'), a = e.target.closest('[data-ajoute]');
  if (p) choisir(p.dataset.plat);
  if (a) { ajoute(a.dataset.ajoute); const b = a.getBoundingClientRect(); vole(null, b.x + 22, b.y + 22); }
});

/* ---------- Logo redessiné ---------- */
const LX = (r, a = 0) => Array.from({ length: 6 }, (_, i) => { const t = (i * 60 + a) * Math.PI / 180; return `${(r * Math.cos(t)).toFixed(2)},${(r * Math.sin(t)).toFixed(2)}`; }).join(' ');
const embleme = `<g class="e1"><polygon points="${LX(100)}"/></g><g class="e2"><polygon points="${LX(69.200, 15)}"/></g><g class="e3"><polygon points="${LX(39.500)}"/></g><path class="e4" d="M-21.900-9.800H-9L0 2.700 8.800-9.800H21.700L3.100 18.400H-2.900Z"/>`;
const lettres = ['M6 12H29L50.5 66 72 12H94.500L61 92.500H39.500Z', 'M104 12H168V30.500H104ZM104 43H164.500V60.500H126V73H169V92H104Z', 'M253 25.500A42 42 0 1 0 253.500 75L237.500 63.500A21.500 21.500 0 1 1 236.500 38.500Z', 'M259 11H328.500V30.500H305V91.500H282.500V30.500H259Z', 'M360 12H381L415 92.500H391L386 79H355L349 92.500H326.500L339 61H379Z'];
const marque = `<svg class="marque" viewBox="0 0 640 200" aria-hidden="true"><g transform="translate(100 100)">${embleme}</g><g class="mot" transform="translate(222 38)">${lettres.map(d => `<path d="${d}"/>`).join('')}</g><text x="430" y="172" text-anchor="middle">LOUNGE</text><path class="tr" d="M228 160H335M525 160H637"/></svg>`;
/* logo complet, aux mesures exactes de l'original */
const complet = (mot = 'LOUNGE') => { const d = mot.length * 8.7 + 11; return `<svg class="complet" viewBox="150 203 386 272" aria-hidden="true"><g transform="translate(342.700 279.700) scale(.782)">${embleme}</g><g class="mot" transform="translate(174 359) scale(.799)">${lettres.map(d => `<path d="${d}"/>`).join('')}</g><text x="342.700" y="467" text-anchor="middle">${mot}</text><path class="tr t1" d="M${342.7 - d} 459H158"/><path class="tr t2" d="M${342.7 + d} 459H527.500"/></svg>`; };
q('.logo,footer h2').forEach(e => { e.setAttribute('aria-label', R.nom); if (e.tagName === 'H2') e.setAttribute('role', 'heading'); e.innerHTML = e.tagName === 'H2' ? complet() : marque; });
{ const l = document.createElement('link'); l.rel = 'icon'; l.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208"><polygon points="${LX(100)}"/><polygon fill="#fec009" points="${LX(69.200, 15)}"/><polygon points="${LX(39.500)}"/><path fill="#fec009" d="M-21.900-9.800H-9L0 2.700 8.800-9.800H21.700L3.100 18.400H-2.900Z"/></svg>`); document.head.append(l); }

/* ---------- Accueil : la table hexagonale tourne, le plat choisi vient devant, les suivants attendent derrière ---------- */
const NB = 6, JEU = { manger: R.plats.filter(p => p.i && !p.verre).slice(0, NB), boire: R.plats.filter(p => p.i && p.verre).slice(0, NB) }, H = $('accueil');
let mode = 'manger', k = 0, auto = true, ass = [];
const item = () => JEU[mode][k], tour = { p: 0 }, large = () => innerWidth > 760;
const niveau = (img, n, ph) => { const a = 1.6 * Math.sin(Math.min(1, n) * Math.PI), P = []; for (let x = 0; x <= 100; x += 5) P.push(`${x}% ${(100 - n * 100 + a * Math.sin(x * .11 + ph)).toFixed(2)}%`); img.style.clipPath = n >= 1 ? 'none' : `polygon(${P.join(',')},100% 100%,0 100%)`; const v = img.previousElementSibling; v.style.visibility = n >= 1 ? 'hidden' : ''; v.style.clipPath = `polygon(${P.join(',')},100% 0,0 0)`; };
const pose = () => {
  const s = $('scene'), N = ass.length, nuit = mode === 'boire', D = ass[0].offsetHeight, W = s.offsetWidth, rx = Math.min(W * (large() ? .37 : .44), 600), ry = D * (large() ? .27 : .3);
  ass.forEach((e, i) => { const a = (i - tour.p) / N * Math.PI * 2, d = Math.cos(a), g = (d + 1) / 2, z = .34 + .66 * g ** 1.7;
    e.style.transform = `translate3d(${Math.sin(a) * rx}px,${(d - 1) * ry}px,0) scale(${z})${nuit ? '' : ` rotate(${Math.sin(a) * -50}deg)`}`; e.style.filter = g > .98 ? 'none' : `brightness(${((nuit ? .4 : .62) + (nuit ? .6 : .38) * g).toFixed(3)})`; e.style.zIndex = Math.round(g * 100); });
  /* la table : un hexagone vu de biais, avec son épaisseur, qui tourne avec les plats */
  const t = $('tab'), cx = W / 2, cy = $('ronde').offsetTop - ry + D * .33, X = rx * 1.2, Y = (ry + D * .17) * 1.2, ep = D * .075, hx = (k, dy = 0) => Array.from({ length: 6 }, (_, i) => { const a = (i - tour.p) * Math.PI / 3; return [cx + Math.sin(a) * X * k, cy + Math.cos(a) * Y * k + dy]; }), tr = P => 'M' + P.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z';
  const h = hx(1), b = hx(1, ep), q4 = h.map((p, i) => { const j = (i + 1) % 6; return tr([p, h[j], b[j], b[i]]); }).join('');
  t.querySelector('.tc').setAttribute('d', q4 + tr(b)); t.querySelector('.td').setAttribute('d', tr(h)); t.querySelector('.ti').setAttribute('d', tr(hx(.93)) + tr(hx(.46)));
  const o = t.querySelector('.to'); o.setAttribute('cx', cx); o.setAttribute('cy', cy + ep * 3); o.setAttribute('rx', X * 1.02); o.setAttribute('ry', Y * 1.02);
};
/* le nom tient toujours dans l'écran */
const ajuste = () => { const g = $('geant'); g.style.fontSize = ''; const l = q('b', g).map(b => b.getBoundingClientRect()); if (!l.length) return; const w = Math.max(...l.map(b => b.right)) - Math.min(...l.map(b => b.left)), m = innerWidth * .9; if (w > m) g.style.fontSize = parseFloat(getComputedStyle(g).fontSize) * m / w + 'px'; };
const dire = () => {
  const p = item(); document.documentElement.style.setProperty('--fond', mode === 'manger' ? '#f6b21c' : '#0d0b09'); H.style.setProperty('--lueur', p.f);
  $('hn').textContent = p.n; $('hd').textContent = p.d; $('ha').textContent = `Ajouter, ${prix(p.p)}`;
  $('mini').innerHTML = JEU[mode].map((x, i) => `<button type="button" data-i="${i}" aria-label="${x.n}" aria-current="${i === k}"><i></i></button>`).join('');
  $('geant').innerHTML = p.n.split(' ').map(m => `<b>${[...m].map(c => `<span>${c}</span>`).join('')}</b>`).join(' '); ajuste();
};
const va = (n, sec) => {
  const N = JEU[mode].length; k = (n % N + N) % N; dire(); let but = k; while (but - tour.p > N / 2) but -= N; while (tour.p - but > N / 2) but += N;
  if (sec === true || !Motion.anime) { tour.p = k; pose(); return; }
  gsap.to(tour, { p: but, duration: 1.25, ease: 'expo.out', overwrite: true, onUpdate: pose, onComplete: () => { tour.p = k; pose(); } });
  gsap.fromTo('#geant span', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .9, stagger: .022, ease: 'expo.out' }); gsap.fromTo('#hd', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, delay: .12, ease: 'power3.out', overwrite: true });
};
const monte = sec => {
  const bouge = Motion.anime && !sec, r = $('ronde');
  if (bouge && r.children.length) { const v = r.cloneNode(true); v.id = ''; v.className = 'vieux'; $('scene').append(v); gsap.to(v, { y: 90, opacity: 0, duration: .4, ease: 'power2.in', onComplete: () => v.remove() }); }
  r.innerHTML = JEU[mode].map((p, i) => `<div class="ass${p.verre ? ' verre' : ''}" data-i="${i}"><i class="om"></i>${p.verre ? `<img src="img/${p.vide}.webp" alt="" draggable="false"><img class="plein" src="${p.i}" alt="" draggable="false">` : `<img src="${p.i}" alt="" width="720" height="720" draggable="false">`}</div>`).join('');
  ass = q('.ass', r); k = 0; tour.p = 0; pose();
  if (!bouge) { va(0, true); return; }
  tour.p = -1.9; va(0); gsap.fromTo(r, { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: .9, delay: .1, ease: 'expo.out' });
  if (mode === 'boire') ass.forEach((e, i) => { const im = e.querySelector('.plein'), o = { n: .05 }; niveau(im, .05, 0); gsap.to(o, { n: 1, duration: 1.7, delay: .55 + Math.min(i, NB - i) * .14, ease: 'power2.inOut', onUpdate: () => niveau(im, o.n, o.n * 16) }); });
};

/* changement manger / boire : un hexagone grandit depuis la scène et recouvre tout */
const hexa = (el, r, a) => { const s = $('scene').getBoundingClientRect(), b = H.getBoundingClientRect(), x = s.x - b.x + s.width / 2, y = s.y - b.y + s.height / 2; el.style.clipPath = `polygon(${Array.from({ length: 6 }, (_, i) => { const t = (i * 60 + a) * Math.PI / 180; return `${(x + r * Math.cos(t)).toFixed(1)}px ${(y + r * Math.sin(t)).toFixed(1)}px`; }).join(',')})`; };
const passe = (m, sec) => {
  if (m === mode) return; mode = m; q('.bascule button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  const dessus = H.querySelector(m === 'boire' ? '.fb' : '.fm'), dessous = H.querySelector(m === 'boire' ? '.fm' : '.fb'); dessus.style.zIndex = 1; dessous.style.zIndex = 0; dessous.style.clipPath = 'none';
  H.dataset.mode = document.documentElement.dataset.mode = m;
  if (Motion.anime && !sec) { const o = { r: 0 }, max = Math.hypot(H.offsetWidth, H.offsetHeight) * 1.2; gsap.killTweensOf(dessus); hexa(dessus, 0, 0); gsap.to(o, { r: max, duration: 1.15, ease: 'power3.inOut', onUpdate: () => hexa(dessus, o.r, o.r / max * 45), onComplete: () => { if (mode === m) dessus.style.clipPath = 'none'; } }); }
  else dessus.style.clipPath = 'none';
  monte(sec);
};
const stop = () => auto = false;
q('.bascule button').forEach(b => b.addEventListener('click', () => { stop(); passe(b.dataset.m); }));
$('hs').addEventListener('click', () => { stop(); va(k + 1); }); $('hp').addEventListener('click', () => { stop(); va(k - 1, -1); });
$('mini').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { stop(); va(+b.dataset.i); } });
$('ha').addEventListener('click', () => { stop(); choisir(item().id); });
let x0 = null, p0 = 0, tire = 0;
$('scene').addEventListener('pointerdown', e => { x0 = e.clientX; p0 = tour.p; tire = 0; stop(); if (window.gsap) gsap.killTweensOf(tour); });
addEventListener('pointermove', e => { if (x0 === null) return; tire = e.clientX - x0; if (Math.abs(tire) > 4) { tour.p = p0 - tire / (innerWidth * (large() ? .3 : .42)); pose(); } }, { passive: true });
const lache = () => { if (x0 === null) return; x0 = null; Math.abs(tire) > 4 ? va(Math.round(tour.p - Math.sign(tire) * .22)) : va(k); };
addEventListener('pointerup', e => { const a = x0 !== null && Math.abs(tire) < 5 && e.target.closest?.('.ass'); lache(); if (a) +a.dataset.i === k ? choisir(item().id) : va(+a.dataset.i); }); addEventListener('pointercancel', lache);
monte(true); new ResizeObserver(() => { pose(); ajuste(); }).observe($('scene')); document.fonts?.ready.then(ajuste);

/* ---------- Alvéoles ---------- */
const AL = R.plats.filter(p => p.i);
$('alveoles').innerHTML = AL.map(p => `<button type="button" class="alv${p.verre ? ' verre' : ''}" data-plat="${p.id}" style="--f:${p.f}" aria-label="${p.n}, ${prix(p.p)}, choisir"><span><img src="${p.i}" alt="" loading="lazy"><b>${p.n}</b></span></button>`).join('') + `<div class="alv signe" aria-hidden="true"><span><svg viewBox="-104 -104 208 208">${embleme}</svg></span></div>`;
const range = () => { const c = $('alveoles'), W = c.offsetWidth, col = W > 760 ? 7 : 3, w = W / (.75 * (col - 1) + 1), h = w * .866; let max = 0; [...c.children].forEach((e, i) => { const x = i % col, y = Math.floor(i / col) * h + (x % 2 ? h / 2 : 0); if (e.classList.contains('signe') && col === 7) { e.hidden = true; return; } e.hidden = false; e.style.cssText += `;left:${x * .75 * w}px;top:${y}px;width:${w}px;height:${h}px`; max = Math.max(max, y + h); }); c.style.height = max + 'px'; };
range(); new ResizeObserver(range).observe($('alveoles'));

/* ---------- Grains : petits hexagones le jour, bulles la nuit ---------- */
const grains = () => {
  const c = $('grains'), x = c.getContext('2d'); let W, HT, vu = true, bul = 0; const P = Array.from({ length: innerWidth > 760 ? 46 : 24 }, (_, i) => ({ x: i * .618 % 1, y: i * .377 % 1, r: 3 + i % 6 * 2.2, v: .02 + i % 7 * .009, f: i }));
  new ResizeObserver(() => { W = c.width = c.offsetWidth; HT = c.height = c.offsetHeight; }).observe(c); new IntersectionObserver(([i]) => vu = i.isIntersecting).observe(H);
  gsap.ticker.add((t, ms) => { if (!vu || !W) return; bul += ((mode === 'boire') - bul) * .06; x.clearRect(0, 0, W, HT); const col = item().f;
    for (const p of P) { p.y -= p.v * (1 + bul * 1.6) * Math.min(ms, 50) / 1000; if (p.y < -.05) p.y = 1.05; const X = (p.x + Math.sin(t * .6 + p.f) * .012) * W, Y = p.y * HT;
      if (bul < .5) { x.globalAlpha = .16 * (1 - bul * 2); x.fillStyle = p.f % 3 ? '#8a5a00' : '#fff3c4'; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + t * .4 + p.f; x.lineTo(X + p.r * 1.3 * Math.cos(a), Y + p.r * 1.3 * Math.sin(a)); } x.closePath(); x.fill(); }
      else { x.globalAlpha = .6 * (bul * 2 - 1); x.strokeStyle = col; x.lineWidth = 1.4; x.beginPath(); x.arc(X, Y, p.r * .7, 0, 7); x.stroke(); x.globalAlpha *= .8; x.fillStyle = '#fff'; x.beginPath(); x.arc(X - p.r * .25, Y - p.r * .25, p.r * .14, 0, 7); x.fill(); } } });
};

/* ---------- Ouverture : le logo se construit, puis son hexagone s'ouvre sur le restaurant ---------- */
const ouverture = () => {
  let deja; try { deja = sessionStorage.getItem('vecta-vu'); sessionStorage.setItem('vecta-vu', 1); } catch { }
  if (deja || location.hash) return 0;
  const o = document.createElement('div'); o.className = 'ouvre'; o.setAttribute('aria-hidden', 'true'); o.innerHTML = complet(); document.body.append(o);
  const fin = () => o.remove(), t = gsap.timeline({ onComplete: fin }); o.addEventListener('pointerdown', () => t.timeScale(4));
  const O = '50% 50%'; t.from('.ouvre .e1', { scale: 0, rotation: -120, duration: .8, ease: 'expo.out', transformOrigin: O }).from('.ouvre .e2', { scale: 0, rotation: -300, duration: 1, ease: 'back.out(1.5)', transformOrigin: O }, .18).from('.ouvre .e3', { scale: 0, duration: .5, ease: 'back.out(2)', transformOrigin: O }, .5).from('.ouvre .e4', { y: -60, opacity: 0, duration: .5, ease: 'bounce.out' }, .7)
    .from('.ouvre .mot path', { y: 70, opacity: 0, duration: .6, stagger: .06, ease: 'expo.out' }, .62).from('.ouvre text', { opacity: 0, y: 14, duration: .5, ease: 'power3.out' }, .95).from('.ouvre .tr', { scaleX: 0, transformOrigin: i => i ? '0% 50%' : '100% 50%', duration: .6, ease: 'expo.out' }, 1.05)
    .to('.ouvre .mot,.ouvre text,.ouvre .tr', { opacity: 0, duration: .25 }, 2.3);
  const z = { r: 0 }; t.to(z, { r: 1, duration: .85, ease: 'power3.in', onUpdate: () => { const R0 = z.r * Math.hypot(innerWidth, innerHeight) * 1.1, g = o.querySelector('.e1').getBoundingClientRect(), x = g.x + g.width / 2, y = g.y + g.height / 2, s = Array.from({ length: 7 }, (_, i) => { const a = -(i * 60 + z.r * 60) * Math.PI / 180; return `${x + R0 * Math.cos(a)}px ${y + R0 * Math.sin(a)}px`; }).join(','); o.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${s},0 0)`; } }, 2.35);
  return 2.55;
};
const entree = () => {
  const d = ouverture(); document.body.classList.add('ouvert'); grains();
  gsap.from(tour, { p: -2.6, duration: 2.1, delay: d - .1, ease: 'expo.out', onUpdate: pose }); gsap.from('#scene', { opacity: 0, duration: .5, delay: d - .1 }); gsap.fromTo('#geant span', { yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.1, stagger: .035, delay: d + .2, ease: 'expo.out' });
  gsap.from('.hexa .txt>*', { y: 40, opacity: 0, duration: .9, stagger: .08, delay: d + .15, ease: 'expo.out', clearProps: 'all' });
  const mx = gsap.quickTo('#scene', 'x', { duration: .9, ease: 'power3' }), my = gsap.quickTo('#scene', 'y', { duration: .9, ease: 'power3' }); if (Motion.souris !== false) H.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx((e.clientX / innerWidth - .5) * -22); my((e.clientY / innerHeight - .5) * -12); });
  gsap.to('#ronde,#tab', { y: 70, ease: 'none', scrollTrigger: { trigger: H, start: 'top top', end: 'bottom top', scrub: .5 } });
  let vu = true; new IntersectionObserver(([i]) => vu = i.isIntersecting, { threshold: .4 }).observe(H);
  const suite = () => { if (!auto) return; if (vu && !document.hidden && !document.querySelector('dialog[open]')) k === 3 ? passe(mode === 'manger' ? 'boire' : 'manger') : va(k + 1); gsap.delayedCall(4.6, suite); }; gsap.delayedCall(d + 4.6, suite);
  q('.alv:not([hidden])').forEach((e, i) => { const a = i * 2.4; gsap.from(e.firstElementChild, { x: Math.cos(a) * (innerWidth > 760 ? 420 : 150), y: 180 + Math.sin(a) * 160, rotation: Math.cos(a) * 120, scale: .3, opacity: 0, ease: 'power2.out', scrollTrigger: { trigger: '#alveoles', start: 'top 96%', end: innerWidth > 760 ? 'top 34%' : 'top 25%', scrub: .7 } }); });
};

/* ---------- La carte : la terrasse en 3D du modèle 3. Plats au soleil, verres le soir, la nappe prend la couleur ---------- */
{
  const CB = new Set(R.plats.filter(p => p.verre).map(p => p.c)), estB = p => CB.has(p.c), RJ = { manger: R.plats.filter(p => p.i && !estB(p)), boire: R.plats.filter(p => p.i && estB(p)) };
  const Z = document.createElement('div'); Z.id = 'terrasse'; Z.innerHTML = `<div class="sol" role="group" aria-label="Glisser pour choisir, flèches gauche et droite" tabindex="0" data-cursor="Glisser"><img class="secours" alt=""><canvas aria-hidden="true"></canvas></div>
<div class="bascule" role="group" aria-label="Plats ou boissons"><i aria-hidden="true"></i><button type="button" data-r="manger" aria-pressed="true">Plats</button><button type="button" data-r="boire" aria-pressed="false">Boissons</button></div>
<div class="infos"><div aria-live="polite"><p class="mn"></p><p class="md"></p></div><div class="ma"><button type="button" class="btn" id="mb" data-ripple></button></div><div class="defile"><button type="button" class="fl" data-s="-1" aria-label="Précédent">←</button><div class="choix"></div><button type="button" class="fl" data-s="1" aria-label="Suivant">→</button></div></div>`;
  $('filtres').before(Z); $('filtres').remove(); $('grille').hidden = true;
  const G = Z.querySelector('.sol'), C = $('carte'), N = Z.querySelector('.mn'), D = Z.querySelector('.md'), H = Z.querySelector('.choix'), tr = { p: 0 }; let m = 'manger', L = RJ.manger, k = 0, vise = 0, S3 = null, x0 = null, p0 = 0, tire = 0;
  const mod = (x, n) => (x % n + n) % n, pose = () => S3?.pose(), nappe = p => p.nappe || p.f;
  const dire = anim => {
    const p = L[k]; C.style.setProperty('--teinte', nappe(p)); D.textContent = p.d; $('mb').textContent = `Ajouter, ${prix(p.p)}`; Z.querySelector('.secours').src = p.i;
    N.innerHTML = p.n.split(' ').map(x => `<span class="mq"><span>${x}</span></span>`).join(' ');
    [...H.children].forEach((b, i) => b.setAttribute('aria-current', i === k)); const b = H.children[k]; if (b) H.scrollTo({ left: b.offsetLeft - H.clientWidth / 2 + b.offsetWidth / 2, behavior: Motion.anime ? 'smooth' : 'auto' });
    if (anim && Motion.anime) { gsap.fromTo(q('.mq>span', N), { yPercent: 115, rotation: 6 }, { yPercent: 0, rotation: 0, duration: .9, delay: .2, stagger: .07, ease: 'expo.out' }); gsap.fromTo(D, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, delay: .35, ease: 'power3.out', overwrite: true }); }
  };
  const va = n => { const NB = L.length, avant = k; k = mod(n, NB); vise = n; if (avant !== k) dire(true); S3?.nappe(nappe(L[k])); if (!Motion.anime) { tr.p = vise = k; pose(); return; } gsap.to(tr, { p: n, duration: 1.35, ease: x0 === null && !tire ? 'power3.inOut' : 'power3.out', overwrite: true, onUpdate: pose, onComplete: () => { tr.p = vise = k; pose(); } }); };
  const vers = i => { const NB = L.length; let b = i; while (b - tr.p > NB / 2) b -= NB; while (tr.p - b > NB / 2) b += NB; tire = 0; va(b); };
  const charge = (kk, sec) => {
    m = kk; L = RJ[kk]; k = vise = 0; gsap.killTweensOf(tr); tr.p = 0; C.dataset.r = kk; Z.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === kk));
    H.innerHTML = L.map((p, i) => `<button type="button" data-i="${i}" class="${p.verre ? 'verre' : ''}" style="--f:${p.f}" aria-label="${p.n}, ${prix(p.p)}"><img src="${p.i}" alt="" draggable="false"></button>`).join('');
    q('#listes>*').forEach(x => x.hidden = CB.has(x.dataset.c) !== (kk === 'boire')); dire(!sec); S3?.mode(sec);
  };
  G.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; p0 = tr.p; tire = 0; gsap.killTweensOf(tr); G.setPointerCapture(e.pointerId); });
  G.addEventListener('pointermove', e => { if (x0 === null) return; tire = e.clientX - x0; if (Math.abs(tire) > 4) { tr.p = p0 - tire / Math.max(260, innerWidth * .4); pose(); } });
  const lacher = e => { if (x0 === null) return; x0 = null; if (Math.abs(tire) > 4) va(Math.round(tr.p - Math.sign(tire) * .3)); else { va(vise); if (e.type === 'pointerup') { const i = S3 ? S3.touche(e) : k; if (i === k) choisir(L[k].id); else if (i >= 0) vers(i); } } tire = 0; };
  G.addEventListener('pointerup', lacher); G.addEventListener('pointercancel', lacher);
  G.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); va(vise + s); } if (e.key === 'Enter') choisir(L[k].id); });
  Z.addEventListener('click', e => { const b = e.target.closest('[data-r]'), s = e.target.closest('[data-s]'), i = e.target.closest('[data-i]'); if (b && b.dataset.r !== m) charge(b.dataset.r); if (s) va(vise + +s.dataset.s); if (i) vers(+i.dataset.i); if (e.target.closest('#mb')) choisir(L[k].id); });

  const scene3d = async () => {
    const T = await import(new URL('vendor/three.min.js', document.baseURI).href), c = Z.querySelector('canvas'), tel = innerWidth <= 760, PI = Math.PI;
    const r = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio, tel ? 1.8 : 1.6)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 90), g2 = f => { const a = document.createElement('canvas'); f(a, a.getContext('2d')); const t = new T.CanvasTexture(a); t.anisotropy = 8; return t; }, V = a => a.map(v => new T.Vector2(...v)), std = o => new T.MeshStandardMaterial(o), phy = o => new T.MeshPhysicalMaterial(o), maille = (g, mt, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, mt); o.position.set(x, y, z); return o; };
    { const e = new T.Scene(), b = (w, h, x, y, z, v) => { const o = new T.Mesh(new T.BoxGeometry(w, h, .1), new T.MeshBasicMaterial({ color: new T.Color(v, v, v * .94) })); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); }; e.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), new T.MeshBasicMaterial({ color: 0x8a847a, side: T.BackSide }))); b(9, 6, -8, 9, -7, 9); b(5, 8, 10, 6, 3, 3); b(1.6, 9, -9, 3, 5, 8); s.environment = new T.PMREMGenerator(r).fromScene(e, .03).texture; }
    const ciel = new T.HemisphereLight(0xffffff, 0xd9b98c, .75), sol = new T.DirectionalLight(0xfff0d4, 3.1), lueur = new T.DirectionalLight(0xffffff, 0); sol.position.set(-7, 12, -6); sol.castShadow = true; const om = sol.shadow; om.mapSize.set(tel ? 1024 : 2048, tel ? 1024 : 2048); Object.assign(om.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 }); om.radius = tel ? 2.5 : 4; om.bias = -.0006; om.normalBias = .03; lueur.position.set(3.5, 2.6, -7); s.add(ciel, sol, lueur);
    const trame = g2((a, x) => { a.width = a.height = 256; x.fillStyle = '#f1f1f1'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) { x.fillStyle = (i + j) % 2 ? `rgba(255,255,255,${.35 + (i * 7 + j * 3) % 5 * .06})` : `rgba(90,60,30,${.07 + (i * 5 + j * 11) % 7 * .012})`; x.fillRect(i * 4, j * 4, 4, 4); } }); trame.wrapS = trame.wrapT = T.RepeatWrapping; trame.repeat.set(48, 48);
    const tissu = std({ map: trame, bumpMap: trame, bumpScale: .6, roughness: .95, envMapIntensity: .5 }), table = new T.Mesh(new T.PlaneGeometry(110, 110), tissu); table.rotation.x = -PI / 2; table.receiveShadow = true; s.add(table);
    const teinte = new T.Color(), soir = { v: 0 }, nuit = f => { const n = new T.Color(f); return m === 'boire' ? n.lerp(new T.Color('#0d0b09'), .86) : n; };
    /* assiettes : celles du modèle 3 */
    const gres = std({ color: 0x2b2c2e, roughness: .42 }), formeA = new T.LatheGeometry(V([[0, .05], [1.25, .05], [1.35, 0], [1.5, .02], [1.62, .12], [2.05, .3], [2.14, .36], [2.15, .41], [2.09, .43], [1.98, .39], [1.86, .3], [1.82, .27], [0, .24]]), 96), plein = new T.BufferGeometry();
    { const n = 26, M = 72, v = [], u = [], f = []; for (let a = 0; a <= n; a++) for (let b = 0; b <= M; b++) { const w = a / n, t = b / M * PI * 2; v.push(Math.cos(t) * w * 1.9, .3 + .17 * (1 - w ** 2.6), Math.sin(t) * w * 1.9); u.push(.5 + Math.cos(t) * w * .49, .5 - Math.sin(t) * w * .49); if (a < n && b < M) { const i = a * (M + 1) + b; f.push(i, i + 1, i + M + 1, i + 1, i + M + 2, i + M + 1); } } plein.setAttribute('position', new T.Float32BufferAttribute(v, 3)); plein.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); plein.setIndex(f); plein.computeVertexNormals(); }
    const ld = new T.TextureLoader(), images = await Promise.all(RJ.manger.map(p => ld.loadAsync(p.i)));
    const plats = RJ.manger.map((p, i) => { const t = images[i]; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.Group(), a = new T.Mesh(formeA, gres), b = new T.Mesh(plein, std({ map: t, bumpMap: t, bumpScale: 5, roughness: .55, envMapIntensity: .7 })); a.castShadow = a.receiveShadow = b.receiveShadow = true; g.add(a, b); g.userData.i = i; s.add(g); return g; });
    /* verres : paroi, fond épais, boisson, glaçons, agrume, paille, menthe */
    const reflet = o => phy({ color: 0x000000, transparent: true, blending: 2, depthWrite: false, roughness: .03, clearcoat: 1, ...o }), paroi = reflet({ side: T.DoubleSide, envMapIntensity: .3, clearcoat: 0, emissive: 0xffffff, emissiveIntensity: .003 }), epais = reflet({ envMapIntensity: .8, clearcoat: 0, emissive: 0xffffff, emissiveIntensity: .02 }), glace = phy({ color: 0xffffff, transparent: true, opacity: .5, roughness: .06, envMapIntensity: 2.2, emissive: 0xffffff, emissiveIntensity: .12 }), dore = std({ color: 0xd9a520, metalness: 1, roughness: .25 }), vert = std({ color: 0x3d8a2c, roughness: .55 });
    const agrume = (peau, chair) => { const t = g2((a, x) => { a.width = a.height = 256; x.translate(128, 128); x.fillStyle = peau; x.beginPath(); x.arc(0, 0, 128, 0, 7); x.fill(); x.fillStyle = '#fff6df'; x.beginPath(); x.arc(0, 0, 113, 0, 7); x.fill(); x.fillStyle = chair; for (let i = 0; i < 9; i++) { const u = i / 9 * PI * 2 + .06, w = u + PI * 2 / 9 - .12; x.beginPath(); x.moveTo(Math.cos((u + w) / 2) * 12, Math.sin((u + w) / 2) * 12); x.arc(0, 0, 102, u, w); x.fill(); } }); t.colorSpace = T.SRGBColorSpace; const f = std({ map: t, roughness: .4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .42 }), o = new T.Mesh(new T.CylinderGeometry(.46, .46, .07, 48), [std({ color: peau, roughness: .5 }), f, f]); o.rotation.x = PI / 2; const g = new T.Group(); g.add(o); return g; };
    const boisson = (coul, op) => phy({ color: coul, transparent: op < .9, opacity: op, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, emissive: coul, emissiveIntensity: .3, envMapIntensity: .3 });
    const dansLeJus = (coul, op) => { const t = g2((a, x) => { a.width = 1024; a.height = 512; const c = new T.Color(coul), h = (k, w = 0) => { const n = c.clone().multiplyScalar(k).lerp(new T.Color(0xffffff), w); return `#${n.getHexString()}`; }, d = x.createLinearGradient(0, 0, 0, 512); d.addColorStop(0, h(1, .1)); d.addColorStop(.35, h(.95)); d.addColorStop(1, h(.42)); x.fillStyle = d; x.fillRect(0, 0, 1024, 512);
      for (let i = 0; i < 22; i++) { x.save(); x.translate(i * 47 % 1024, 60 + i * 83 % 300); x.rotate(i * 1.3); const w = 74 + i % 3 * 14; x.beginPath(); x.roundRect(-w / 2, -w / 2, w, w, 14); x.fillStyle = i % 2 ? '#ffffff2e' : '#0000001c'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#ffffff55'; x.stroke(); x.beginPath(); x.moveTo(-w / 3, -w / 3); x.lineTo(w / 5, -w / 3); x.lineWidth = 6; x.strokeStyle = '#ffffff70'; x.stroke(); x.restore(); }
      for (let i = 0; i < 260; i++) { const y = 512 * ((i * .377) % 1), e = 1.5 + i % 4; x.fillStyle = '#ffffff8c'; x.beginPath(); x.arc(1024 * ((i * .618) % 1), y, e, 0, 7); x.fill(); } }); t.colorSpace = T.SRGBColorSpace;
      const o = { transparent: op < .9, opacity: op, roughness: .14, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: .4 }, cote = phy({ ...o, map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .3 }), bout = boisson(coul, op); return [cote, bout, bout]; };
    const lisse = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < 9; j++) { const t = j / 9; o.push([0, 1].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3))); } } o.push(p[p.length - 1]); return o; };
    const cubes = (g, n, y, ray, t = .34) => { for (let i = 0; i < n; i++) { const o = maille(new T.BoxGeometry(t, t, t), glace, Math.cos(i * 2.2) * ray, y + (i % 2) * .08, Math.sin(i * 2.2) * ray); o.rotation.set(i * 1.1, i * 1.7, .4 + i); g.add(o); } };
    const feuilles = (g, x, y, z) => { for (let i = 0; i < 6; i++) { const f = maille(new T.SphereGeometry(.2, 14, 10), vert, x + Math.cos(i * 1.05) * .15, y + .06 + (i % 3) * .05, z + Math.sin(i * 1.05) * .15); f.scale.set(1, .16, .55); f.rotation.set(0, -i * 1.05, .5); g.add(f); } };
    const long = (coul, op, plus) => { const g = new T.Group(), h = 3; g.add(maille(new T.CylinderGeometry(.62, .6, .22, 48), epais, 0, .12)); const j = maille(new T.CylinderGeometry(.735, .62, h * .77, 56), dansLeJus(coul, op), 0, .24 + h * .385); j.renderOrder = 1; g.add(j); const w = maille(new T.CylinderGeometry(.83, .66, h, 56, 1, true), paroi, 0, h / 2); w.renderOrder = 3; const b = maille(new T.TorusGeometry(.83, .022, 8, 64), epais, 0, h); b.rotation.x = PI / 2; g.add(w, b); cubes(g, 5, .24 + h * .77, .36); plus?.(g, h); return g; };
    const pied = (prof, liq, coul, y) => { const g = new T.Group(); g.add(new T.Mesh(new T.LatheGeometry(V([[0, .05], [.72, .03], [.74, .05], [.2, .11], [.06, .2], [.05, y], [.12, y + .06], [0, y + .08]]), 56), epais)); const w = new T.Mesh(new T.LatheGeometry(V(lisse(prof)), 72), paroi); w.renderOrder = 3; const j = new T.Mesh(new T.LatheGeometry(V([...lisse(liq.slice(0, -1)), liq[liq.length - 1]]), 72), boisson(coul, 1)); j.renderOrder = 1; const [rx, ry] = prof[prof.length - 1], b = maille(new T.TorusGeometry(rx, .02, 8, 64), epais, 0, ry); b.rotation.x = PI / 2; g.add(j, w, b); return g; };
    const paille = (g, h, x = .3) => { const o = maille(new T.CylinderGeometry(.045, .045, 3.5, 14), dore, x, h * .66, -.12); o.rotation.z = -.17; g.add(o); }, tranche = (g, a, x, y, ry = .5) => { a.position.set(x, y, .1); a.rotation.y = ry; g.add(a); };
    const recettes = {
      folere: () => long('#c4061c', 1, (g, h) => { paille(g, h); feuilles(g, -.25, h * .88, .2); }),
      mojito: () => long('#c9ea86', .42, (g, h) => { paille(g, h, .25); tranche(g, agrume('#5f9e2a', '#b9d95c'), -.72, h + .05); feuilles(g, .1, h * .88, .3); for (let i = 0; i < 3; i++) { const a = agrume('#5f9e2a', '#b9d95c'); a.scale.setScalar(.8); a.position.set(Math.cos(i * 2.1) * .3, .75 + i * .62, Math.sin(i * 2.1) * .3 + .1); a.rotation.set(.3 * i, i * 1.3, .2); g.add(a); } }),
      gingembre: () => long('#e0a11c', .95, (g, h) => { paille(g, h); tranche(g, agrume('#e8c21f', '#f6e27a'), -.72, h + .05); }),
      ananas: () => long('#ff9500', .97, (g, h) => { paille(g, h); tranche(g, agrume('#e87a12', '#f9a83a'), -.72, h + .05); }),
      cocktail: () => { const g = pied([[.08, 1.72], [.5, 1.82], [.95, 2.12], [1.12, 2.5]], [[0, 1.76], [.48, 1.86], [.9, 2.14], [1.02, 2.34], [0, 2.34]], '#f08010', 1.62); tranche(g, agrume('#e87a12', '#f9a83a'), .98, 2.62, -.4); return g; },
      vin: () => { const g = pied([[.08, 1.5], [.5, 1.6], [.85, 1.95], [.92, 2.4], [.8, 2.95], [.7, 3.2]], [[0, 1.54], [.47, 1.63], [.81, 1.96], [.88, 2.3], [0, 2.3]], '#9a0722', 1.42); return g; } };
    const verres = RJ.boire.map((p, i) => { const g = (recettes[p.id] || (() => long(p.f, .9, (g, h) => paille(g, h))))(); g.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== paroi && o.material !== epais; } }); g.userData.i = i; s.add(g); return g; });
    /* autour : couverts et piment avec les plats, sous-verre du logo et cacahuètes avec les boissons */
    const inox = std({ color: 0xd8d2c6, metalness: 1, roughness: .24 }), ombres = o => { o.traverse(x => { x.castShadow = x.receiveShadow = true; }); s.add(o); return o; };
    const f = new T.Shape(); f.moveTo(-.07, -1.7); f.quadraticCurveTo(0, -1.8, .07, -1.7); f.lineTo(.05, .55); f.quadraticCurveTo(.2, .7, .2, .95); [[.2, 1.65], [.13, 1.65], [.12, 1.08], [.07, 1.08], [.065, 1.65], [-.005, 1.65], [-.01, 1.08], [-.06, 1.08], [-.065, 1.65], [-.13, 1.65], [-.14, 1.08], [-.18, 1.08], [-.2, 1.65], [-.24, 1.65], [-.22, .95]].forEach(v => f.lineTo(...v)); f.quadraticCurveTo(-.2, .7, -.05, .55); f.closePath();
    const fourchette = new T.Group(), fo = new T.Mesh(new T.ExtrudeGeometry(f, { depth: .035, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), inox); fo.rotation.x = -PI / 2; fourchette.add(fo); ombres(fourchette);
    const bolG = new T.LatheGeometry(V([[0, 0], [.4, 0], [.62, .2], [.74, .5], [.7, .52], [.58, .28], [0, .24]]), 48), bol = new T.Group(); bol.add(new T.Mesh(bolG, gres), maille(new T.CylinderGeometry(.66, .6, .1, 40), std({ color: 0xa81c0c, roughness: .22, bumpMap: trame, bumpScale: 3 }), 0, .37)); for (let i = 0; i < 17; i++) { const a = i * 2.4 + i * i % 5 * .3, d = .13 * Math.sqrt(i) + i % 3 * .02, o = maille(new T.SphereGeometry(.035, 7, 5), i % 3 ? std({ color: 0xf0c25c }) : vert, Math.cos(a) * d, .43, Math.sin(a) * d); o.scale.y = .5; bol.add(o); } ombres(bol);
    const noix = new T.Group(); noix.add(new T.Mesh(bolG, gres)); for (let i = 0; i < 46; i++) { const a = i * 2.4, d = .09 * Math.sqrt(i), o = maille(new T.SphereGeometry(.09, 12, 9), std({ color: i % 4 ? 0xc98a4a : 0xb06f33, roughness: .6 }), Math.cos(a) * d, .5 - d * .16 + i % 3 * .03, Math.sin(a) * d); o.scale.y = 1.5; o.rotation.set(i, i * 1.7, i * .6); noix.add(o); } ombres(noix);
    const rond = new T.Shape(); LX(1).split(' ').forEach((v, i) => { const [x, y] = v.split(',').map(Number); i ? rond.lineTo(x, y) : rond.moveTo(x, y); }); rond.closePath();
    const hexa = (t, mt, y, e, a = 0) => { const o = new T.Mesh(new T.ExtrudeGeometry(rond, { depth: e, bevelEnabled: false }), mt); o.scale.set(t, t, 1); o.rotation.set(-PI / 2, 0, -a); o.position.y = y; return o; }, noirM = std({ color: 0x0d0b09, roughness: .5 }), orM = std({ color: 0xfec009, roughness: .45 });
    const dessous = Array.from({ length: verres.length }, () => { const g = new T.Group(); g.add(hexa(1.5, noirM, .005, .07), hexa(1.34, orM, .076, .006), hexa(1.24, noirM, .083, .006)); ombres(g); return g; });
    /* palmes hors champ : seule leur ombre bouge */
    const inv = new T.MeshBasicMaterial({ side: T.DoubleSide, colorWrite: false, depthWrite: false }), fe = new T.Shape(); fe.moveTo(0, 0); fe.quadraticCurveTo(.14, 1, 0, 2.5); fe.quadraticCurveTo(-.14, 1, 0, 0); const fg = new T.ExtrudeGeometry(fe, { depth: .01, bevelEnabled: false, curveSegments: 5 });
    const palmes = [[-5.2, -3.4, .5], [.8, -5.6, 1.9], [-6, 3.4, -.5]].map(([x, z, ry], n) => { const g = new T.Group(); for (let i = 0; i < 13; i++) for (const e of [-1, 1]) { const o = new T.Mesh(fg, inv); o.position.set(i * .42, 0, 0); o.rotation.set(-PI / 2, 0, e * 1.02 - PI / 2); o.scale.setScalar(Math.sin((i + 2.2) / 15.5 * PI) * .9 + .12); o.castShadow = true; g.add(o); } g.position.set(x - 2.94, 5.04, z - 2.52); g.rotation.y = -ry; g.userData = { ry: -ry, n }; s.add(g); return g; });
    const nuage = g2((a, x) => { a.width = a.height = 128; const d = x.createRadialGradient(64, 64, 4, 64, 64, 62); d.addColorStop(0, '#fff8'); d.addColorStop(.5, '#fff3'); d.addColorStop(1, '#fff0'); x.fillStyle = d; x.fillRect(0, 0, 128, 128); }), vapeur = Array.from({ length: 9 }, (_, i) => { const o = new T.Sprite(new T.SpriteMaterial({ map: nuage, transparent: true, opacity: 0, depthWrite: false })); s.add(o); o.userData.f = i / 9; return o; });
    let W = 0, Ht = 0, vu = true, haut = 0; const A1 = new T.Vector3(), A2 = new T.Vector3(), B1 = new T.Vector3(), B2 = new T.Vector3(), cv = new T.Vector3(), pt = new T.Vector2(), ray = new T.Raycaster();
    const cadre = () => { W = c.clientWidth; Ht = c.clientHeight; if (!W) return; r.setSize(W, Ht, false); cam.aspect = W / Ht; const l = W <= 760 || W / Ht < 1.05;
      if (l) { const d = Math.max(1, .56 / (W / Ht)); A1.set(0, 12.6 * d, 8.9 * d); A2.set(0, 0, 1.75 * d); B1.set(0, 7.6 * d, 17.4 * d); B2.set(0, -.55, 0); fourchette.position.set(-2.5, .04, .1); bol.position.set(2.45, 0, 1.45); noix.position.set(2.2, 0, .9); }
      else { const d = Math.max(1, 1.6 / (W / Ht)); A1.set(-1.7 * d, 9.6 * d, 7.9 * d); A2.set(-2.05 * d, 0, .1); B1.set(-1.6 * d, 4.7 * d, 10.3 * d); B2.set(-2.05 * d, 1.3, 0); fourchette.position.set(-2.75, .04, .75); bol.position.set(2.95, 0, 1.75); noix.position.set(2.7, 0, 1.3); }
      fourchette.userData.ok = l || W / Ht > 1.62; cam.updateProjectionMatrix(); rendu(performance.now() / 1000); };
    const poseA = () => { const b = m === 'boire', E = b ? verres : plats, NB = E.length, el = innerWidth <= 760 ? .8 : 1; (b ? plats : verres).forEach(g => g.visible = false); dessous.forEach(g => g.visible = false); fourchette.visible = !b && fourchette.userData.ok; bol.visible = !b; noix.visible = b;
      E.forEach((g, i) => { const d = mod(i - tr.p + 1, NB) - 1, a = Math.abs(d), v = d < 0 ? a : 0; g.visible = d < 2.7 && d > -1; const chute = haut * (a < .01 ? 1 : 0);
        if (b) { g.position.set(d >= 0 ? d * 3.3 : v * -9, .09 + chute, d >= 0 ? d * -4 : v * 2.2); g.rotation.set(0, d * 1.4, Math.sin(a % 1 * PI) * (d < 0 ? .1 : -.05)); const u = dessous[i]; u.visible = g.visible; u.position.set(g.position.x, 0, g.position.z); u.rotation.y = d * .8; }
        else { g.position.set(d >= 0 ? d * 3.9 : v * .5, Math.sin(Math.min(1, a % 1) * PI) * .7 * (d < 1 ? 1 : .3) + chute, d >= 0 ? d * -4.1 : v * 9); g.rotation.set(Math.sin(a % 1 * PI) * (d < 0 ? .25 : -.12), d * 1.9, 0); } }); };
    function rendu(t) { const n = soir.v; palmes.forEach(g => { const o = g.userData; g.rotation.y = o.ry + Math.sin(t * .55 + o.n * 2) * .07; g.rotation.z = Math.sin(t * .8 + o.n) * .05; });
      vapeur.forEach((o, i) => { const e = (o.userData.f + t * .11) % 1, w = Math.abs(tr.p - Math.round(tr.p)); o.position.set(Math.sin(i * 2.4 + t * .4) * .7, .7 + e * 3, Math.cos(i * 2.4) * .6 - e * .8); o.scale.setScalar(.8 + e * 2.2); o.material.opacity = m === 'boire' ? 0 : Math.sin(e * PI) * .34 * Math.max(0, 1 - w * 5) * (haut < .1 ? 1 : 0); });
      sol.intensity = 3.1 - 1.3 * n; ciel.intensity = .75 - .35 * n; lueur.intensity = 2.6 * n; s.environmentIntensity = .42 + .12 * n; sol.color.setHSL(.1 - .02 * n, 1, .915 - .12 * n);
      cam.position.lerpVectors(A1, B1, n); cam.position.x += Math.sin(t * .4) * .12; cv.lerpVectors(A2, B2, n); cam.lookAt(cv); tissu.color.copy(teinte); r.render(s, cam); }
    const teint = (f, sec) => { const n = nuit(f), l = new T.Color(f); if (sec || !Motion.anime) { teinte.copy(n); lueur.color.copy(l); poseA(); rendu(1); } else { gsap.to(teinte, { r: n.r, g: n.g, b: n.b, duration: 1, ease: 'power2.inOut', overwrite: true }); gsap.to(lueur.color, { r: l.r, g: l.g, b: l.b, duration: .8, overwrite: true }); } };
    const tombe = () => { if (!Motion.anime) return; const o = { h: 7 }; haut = 7; poseA(); gsap.to(o, { h: 0, duration: 1.15, ease: 'bounce.out', onUpdate() { haut = o.h; poseA(); } }); };
    S3 = { pose() { poseA(); if (!Motion.anime) rendu(1); }, nappe: teint, mode(sec) { const v = m === 'boire' ? 1 : 0; if (sec || !Motion.anime) soir.v = v; else gsap.to(soir, { v, duration: 1.3, ease: 'power3.inOut', overwrite: true }); poseA(); teint(nappe(L[k]), sec); if (!sec) tombe(); },
      touche(e) { const b = c.getBoundingClientRect(); pt.set((e.clientX - b.x) / b.width * 2 - 1, 1 - (e.clientY - b.y) / b.height * 2); ray.setFromCamera(pt, cam); let o = ray.intersectObjects((m === 'boire' ? verres : plats).filter(a => a.visible), true)[0]?.object; while (o && o.userData.i === undefined) o = o.parent; return o ? o.userData.i : -1; } };
    S3.mode(true); cadre(); new ResizeObserver(cadre).observe(c); Z.classList.add('pret');
    if (Motion.anime) { new IntersectionObserver(([i]) => vu = i.isIntersecting).observe(c); gsap.ticker.add(t => { if (vu && W && !document.hidden) rendu(t); }); tombe(); }
  };
  charge('manger', true);
  new IntersectionObserver(([i], o) => { if (i.isIntersecting) { o.disconnect(); scene3d().catch(e => { console.warn('3D indisponible', e); S3 = null; Z.classList.add('sans3d'); }); } }, { rootMargin: '500px' }).observe(Z);
}

if (!Motion.anime) document.body.classList.add('ouvert');


/* ---------- Réservation ---------- */
let pers = 2;
const t0 = ici().d; $('rdate').min = t0; { const [a, m, j] = t0.split('-').map(Number); for (let i = 0; i < 8; i++) { const d = new Date(a, m - 1, j + i); if (!R.horaires[d.getDay()] || (!i && ici().h > R.creneaux.at(-1))) continue; $('rdate').value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; break; } }
$('rh').innerHTML = R.creneaux.map((h, i) => `<label><input type="radio" name="h" id="h${i}" value="${h}"><span>${heure(h)}</span></label>`).join('');
function reserve() {
  const d = $('rdate').value, n = ici(), passe = d && d < n.d, H = d && R.horaires[jour(d)];
  q('#rh input').forEach(i => { i.disabled = !H || passe || i.value < H[0] || i.value >= H[1] || (d === n.d && i.value <= n.h); if (i.disabled) i.checked = false; });
  const h = q('#rh input:checked')[0]?.value, libre = q('#rh input').some(i => !i.disabled), nom = $('rnom').value.trim(), note = $('rnote').value.trim();
  const ferme = !d ? '' : passe ? 'Cette date est passée.' : !H ? `Le restaurant est fermé le ${JOURS[jour(d)].toLowerCase()}.` : libre ? '' : 'Plus d\'heure disponible ce jour-là.'; $('rferme').hidden = !ferme; $('rferme').textContent = ferme;
  const quand = d ? new Date(...d.split('-').map((x, i) => i === 1 ? x - 1 : +x)).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : '…';
  const m = [`Bonjour ${R.nom}, je voudrais réserver une table.`, `Jour : ${quand}`, `Heure : ${h ? heure(h) : '…'}`, `Personnes : ${pers}`, nom && `Nom : ${nom}`, note && `Précision : ${note}`].filter(Boolean).join('\n');
  $('rmsg').textContent = m; $('rp').textContent = pers;
  pret($('renv'), $('raide'), ferme || (!d ? 'Choisissez un jour.' : !h ? 'Choisissez une heure.' : !nom ? 'Indiquez votre nom.' : ''), m, 'La table est réservée quand le restaurant vous répond sur WhatsApp.');
}
$('res').addEventListener('input', reserve); $('res').addEventListener('submit', e => e.preventDefault());
$('pm').addEventListener('click', () => { pers = Math.max(1, pers - 1); reserve(); }); $('pp').addEventListener('click', () => { pers = Math.min(R.tablesMax, pers + 1); reserve(); });

/* ---------- Infos ---------- */
const etat = () => {
  const n = ici(), j = jour(n.d), h = R.horaires[j]; let t;
  if (h && n.h >= h[0] && n.h < h[1]) t = `Ouvert, jusqu'à ${heure(h[1])}`;
  else if (h && n.h < h[0]) t = `Fermé, ouvre à ${heure(h[0])}`;
  else for (let i = 1; i < 8; i++) { const s = R.horaires[(j + i) % 7]; if (s) { t = `Fermé, ouvre ${i === 1 ? 'demain' : JOURS[(j + i) % 7].toLowerCase()} à ${heure(s[0])}`; break; } }
  $('etat').textContent = t || 'Fermé'; $('hor').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<tr class="${i === j ? 'auj' : ''}"><td>${JOURS[i]}</td><td>${R.horaires[i] ? R.horaires[i].map(heure).join(' à ') : 'Fermé'}</td></tr>`).join('');
};
etat(); setInterval(etat, 60000);
$('adr').textContent = R.adresse; $('iti').href = R.itineraire;
$('liv').innerHTML = R.livraison.map(z => `<tr><td>${z.z}</td><td>${prix(z.p)}</td></tr>`).join('');
if (R.whatsapp) { $('telp').hidden = false; $('tel').textContent = '+' + R.whatsapp; }

/* ---------- QR code de table : adresse terminée par #table-7 ---------- */
const table = () => { const t = /^#table-(\d{1,3})$/.exec(location.hash)?.[1]; if (!t) return false; infos.mode = 0; infos.table = t; $('tablemot').hidden = false; $('tablemot').textContent = `Vous êtes à la table ${t}`; remplit(); dessine(); return true; };

/* ---------- Départ ---------- */
const depart = s => {
  if (s?.r) { s.r.forEach(([i, v]) => $(i).value = v); pers = s.pers || 2; if ($(s.h)) $(s.h).checked = true; }
  va(s?.k || 0, 1, true); remplit(); dessine(); reserve(); const t = table();
  addEventListener('hashchange', () => { if (table()) Motion.aller($('carte')); });
  Motion.init().then(() => {
    if (Motion.anime) {
      entree();
      q('#grille>*').filter(e => e.getBoundingClientRect().top > innerHeight).forEach((e, i) => { gsap.from(e.querySelector('.rond'), { rotation: -90, scale: .5, duration: 1.1, delay: i % 4 * .07, ease: 'expo.out', clearProps: 'all', scrollTrigger: { trigger: e, start: 'top 92%', once: true } }); });
    }
    if (t) Motion.aller($('carte'));
  });
};
depart();
}
