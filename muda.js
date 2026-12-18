// MUDA · web. Movimiento ligado al scroll, sin dependencias.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tramo = (p, a, b) => lim((p - a) / (b - a));
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  requestAnimationFrame(() => document.body.classList.add('listo'));

  // Ondas de audio dibujadas una vez.
  $$('[data-onda]').forEach(o => {
    const n = +o.dataset.onda; let h = '';
    for (let i = 0; i < n; i++) h += `<i style="height:${(25 + 70 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45))).toFixed(0)}%"></i>`;
    o.innerHTML = h;
  });

  // Aparecer al entrar.
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.aparece').forEach(el => io.observe(el));

  // ---------- escenas ----------
  const escenas = {};

  // 1 · widgets: la frase cambia con el scroll.
  const citas = $$('#widgets .cita');
  escenas.widgets = p => { const k = Math.min(citas.length - 1, Math.floor(tramo(p, .05, .95) * citas.length)); citas.forEach((c, i) => c.classList.toggle('ya', i === k)); };

  // 2 · anclar: la última frase se desliza a la derecha y sube arriba.
  const gl = $('#gesto-lista'), gt = $$('#gesto-lista .tarjeta'), gf = $('#gesto-fondo'), gd = $('#gesto-dedo'), ga = $('#gesto-aviso');
  const ubicar = orden => { let y = 16; const em = parseFloat(getComputedStyle(gl).fontSize);
    orden.forEach(i => { gt[i].style.top = y + 'px'; y += gt[i].offsetHeight + .75 * em; }); };
  escenas.anclar = p => {
    const mueve = gt[2], desliza = tramo(p, .12, .48), anclada = p > .55;
    ubicar(anclada ? [2, 0, 1] : [0, 1, 2]);
    gf.style.top = mueve.style.top; gf.style.height = mueve.offsetHeight + 'px';
    gf.style.opacity = !anclada && desliza > 0 ? 1 : 0;
    mueve.style.transform = anclada ? 'none' : `translateX(${desliza * 62}%)`;
    mueve.classList.toggle('anclada-marca', anclada);
    gd.style.opacity = !anclada && desliza > 0 && desliza < 1 ? 1 : 0;
    gd.style.top = (parseFloat(mueve.style.top) + mueve.offsetHeight / 2 - 20) + 'px';
    gd.style.left = `calc(${18 + desliza * 55}% )`;
    ga.classList.toggle('ya', anclada && p < .92);
  };

  // 3 · hojas: el riel pasa de una hoja a otra.
  const riel = $('#riel'), rp = $$('#riel-puntos i'), rn = $$('#riel-nombres span');
  escenas.hojas = p => { const n = rp.length, k = Math.min(n - 1, Math.round(tramo(p, .08, .92) * (n - 1)));
    riel.style.transform = `translateX(${-k * 100}%)`; rp.forEach((d, i) => d.classList.toggle('ya', i === k)); rn.forEach((d, i) => d.classList.toggle('ya', i === k)); };

  // 4 · notas: el dibujo se traza y la barra recorre sus herramientas.
  const herr = $$('#herr .ic'), notas = $('#notas');
  escenas.notas = p => { notas.style.setProperty('--p', tramo(p, .1, .75).toFixed(3)); const k = Math.min(herr.length - 1, Math.floor(tramo(p, .05, .95) * herr.length)); herr.forEach((h, i) => h.classList.toggle('ya', i === k)); };

  // 5 · listas: se tacha de a una, y aparece el fantasmita.
  const items = $$('#lista-items .item'), lc = $('#lista-comp'), lcu = $('#lista-cuenta'), lfa = $('#lista-fantasma');
  escenas.listas = p => { const k = Math.min(items.length - 1, Math.floor(tramo(p, .08, .72) * items.length));
    items.forEach((it, i) => it.classList.toggle('ok', i < k + (p > .08 ? 1 : 0) && i < 3));
    const hechos = items.filter(i => i.classList.contains('ok')).length;
    lc.textContent = `Completadas (${hechos})`; lcu.textContent = `${items.length - hechos} por hacer`;
    lfa.classList.toggle('ya', p > .7); };

  // 6 · recordar: la notificación baja.
  const bloqueo = $('#bloqueo');
  escenas.recordar = p => bloqueo.style.setProperty('--n', tramo(p, .15, .45).toFixed(3));

  // 7 · buscar: se escribe «Séneca» y quedan solo sus frases.
  const bt = $('#busca-texto'), res = $$('#resultados .tarjeta'), palabra = 'Séneca';
  escenas.buscar = p => { const n = Math.round(tramo(p, .1, .55) * palabra.length), q = palabra.slice(0, n);
    bt.textContent = q;
    res.forEach(t => { const au = $('.au', t), nombre = t.dataset.autor === 'Pessoa' ? 'Fernando Pessoa' : t.dataset.autor;
      const ok = n < 3 || t.dataset.autor === 'Séneca'; t.classList.toggle('fuera', !ok);
      au.innerHTML = n && nombre.startsWith(q) ? `<mark>${q}</mark>${nombre.slice(n)}` : nombre; }); };

  // 8 · compartir: tres aspectos de la misma frase.
  const laminas = $$('#pila .lamina'), formatos = $$('#formatos span');
  escenas.compartir = p => { const k = Math.min(laminas.length - 1, Math.floor(tramo(p, .05, .95) * laminas.length));
    laminas.forEach((l, i) => { l.classList.toggle('ya', i === k); l.classList.toggle('antes', i < k); }); formatos.forEach((f, i) => f.classList.toggle('ya', i === k)); };

  // 9 · temas: la app y su ícono cambian de piel.
  const temas = [
    ['Shirohebi', 'La serpiente blanca · incluido', '#52708E', '#52708E', '#FFFFFF', '#FAFAF7', '#C6D2DE', '#FAFAF7', '#52708E', '#A4C6E6'],
    ['Mamba negra', 'Pro', '#1B1E27', '#1B1E27', '#FFFFFF', '#FFFFFF', '#DDDDDD', '#0D0D0E', '#FFFFFF', '#8C8C8C'],
    ['Mamba verde', 'Pro', '#3F6E4B', '#3F6E4B', '#FFFFFF', '#EFF4EF', '#C3D6C7', '#3F6E4B', '#F1F4EE', '#99E0A8'],
    ['Coral', 'Pro', '#944A42', '#944A42', '#FFFFFF', '#F3EAD6', '#E0C9BE', '#944A42', '#F7F0E2', '#E6D294'],
    ['Krait azul', 'Pro', '#37567B', '#37567B', '#FFFFFF', '#E8EDF1', '#C2CFDD', '#37567B', '#EDF1F5', '#94BCE6'],
    ['Boa rosada', 'Pro', '#A04B59', '#EDC5CB', '#412025', '#F8EEEF', '#E8C4CA', '#EDC5CB', '#412025', '#A04B59'],
    ['Pitón caramelo', 'Pro', '#935F45', '#F0D1C1', '#412B20', '#F7F2E6', '#E6D0C2', '#F0D1C1', '#412B20', '#935F45'],
    ['Pitón arborícola', 'Pro', '#487564', '#BBDDD1', '#204135', '#EFF5F2', '#BCD8CD', '#BBDDD1', '#204135', '#487564'],
    ['Pitón lavanda', 'Pro', '#6F509B', '#D6C7EA', '#2E2041', '#EDE9F4', '#D3C8E6', '#D6C7EA', '#2E2041', '#6F509B'],
  ];
  const telT = $('#tel-tema'), ico = $('#icono-app'), nom = $('#nombre-tema'), mu = $('#muestras');
  let temaFijo = -1, temaActual = -1;
  fetch('muda.svg').then(r => r.text()).then(s => {
    ico.innerHTML = s.replace(/<rect[^>]*\/>/, '').replace(/fill="#A4C6E6" stroke="#A4C6E6"/g, 'class="p2"').replace(/fill="#52708E" stroke="#52708E"/g, 'class="p1"');
  }).catch(() => {});
  temas.forEach((t, i) => { const b = document.createElement('button'); b.style.setProperty('--c', t[3] === '#FFFFFF' ? t[2] : t[2]); b.style.background = t[7]; b.style.backgroundImage = `radial-gradient(circle, ${t[8]} 0 34%, transparent 36%)`; b.setAttribute('aria-label', t[0]); b.type = 'button';
    b.addEventListener('click', () => { temaFijo = i; ponerTema(i); }); mu.appendChild(b); });
  const ponerTema = i => { if (i === temaActual) return; temaActual = i; const t = temas[i], s = telT.style;
    s.setProperty('--t-principal', t[2]); s.setProperty('--t-cab', t[3]); s.setProperty('--t-sobre', t[4]); s.setProperty('--t-papel', t[5]); s.setProperty('--t-borde', t[6]);
    ico.style.setProperty('--t-icono-fondo', t[7]); ico.style.setProperty('--t-principal', t[8]); ico.style.setProperty('--t-ojo', t[9]);
    nom.innerHTML = `${t[0]}<small>${t[1]}</small>`; nom.style.color = t[2];
    $$('button', mu).forEach((b, j) => b.classList.toggle('ya', j === i)); };
  ponerTema(0);
  escenas.temas = p => { if (temaFijo >= 0) return; ponerTema(Math.min(temas.length - 1, Math.floor(tramo(p, .04, .96) * temas.length))); };

  // ---------- el bucle ----------
  const secciones = $$('[data-p]');
  const cab = $('#cabecera'), tonos = $$('[data-tono]');
  let pedido = 0;
  const cuadro = () => {
    pedido = 0; const vh = innerHeight;
    for (const s of secciones) {
      const r = s.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const largo = s.classList.contains('larga');
      const p = lim(largo ? -r.top / (r.height - vh) : (vh - r.top) / (vh + r.height));
      if (s._p !== p) { s._p = p; escenas[s.dataset.p]?.(p); }
    }
    cab.classList.toggle('solida', scrollY > 40);
    const bajo = tonos.find(t => { const r = t.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
    cab.classList.toggle('sobre-noche', !!bajo && bajo.dataset.tono === 'noche');
  };
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(cuadro); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { secciones.forEach(s => s._p = -1); pedir(); });
  cuadro();
  document.fonts?.ready.then(() => { secciones.forEach(s => s._p = -1); cuadro(); });
  if (quieto) document.documentElement.style.scrollBehavior = 'auto';

  // Guiño: siete toques sobre MUDA.
  let toques = 0, reloj; const g = $('#guino');
  g?.addEventListener('click', () => { clearTimeout(reloj); reloj = setTimeout(() => toques = 0, 1500); if (++toques >= 7) $('#secreto').classList.add('ya'); });
})();
