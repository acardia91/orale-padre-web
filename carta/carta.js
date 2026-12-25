/* ÓRALE PADRE · carta digital (la del QR de mesa)
   www.oralepadre.com/carta/?local=tomares — sólo para ver: lee la carta
   en directo (lo que se cambia en el admin sale aquí al momento). Enseña
   lo que se vende en el local (no lo que es "sólo para recoger"). */
(function () {
  'use strict';
  const { api, partesMadrid, indexar } = window.OP;
  // Precios sin el símbolo €: sólo el número (el pie dice que son euros con IVA).
  const num = c => (c / 100).toFixed(2).replace('.', ',');
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  const q = new URLSearchParams(location.search);
  const LOCAL = q.get('local');
  const demo = location.search.includes('demo') ? '&demo' : '';

  // Idioma: ?lang=en (QR en inglés) o el botón ES/EN; se recuerda en el móvil.
  // Mismo formato (JSON) que la carta de Tomares, que usa la misma clave.
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  let LANG = q.get('lang') === 'en' || q.get('lang') === 'es' ? q.get('lang') : (ls('op-carta-lang') === 'en' ? 'en' : 'es');
  ls('op-carta-lang', LANG);
  const DIC = window.OP_EN || {};
  const tr = s => (LANG === 'en' && s && DIC[String(s).trim()]) || s;
  const DAYS = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'];
  const ALERG_EN = { Gluten: 'Gluten', 'Crustáceos': 'Crustaceans', Moluscos: 'Molluscs', Pescado: 'Fish', Huevos: 'Eggs', Altramuces: 'Lupin', Mostaza: 'Mustard', Cacahuetes: 'Peanuts', 'Frutos de cáscara': 'Tree nuts', Soja: 'Soy', 'Sésamo': 'Sesame', Apio: 'Celery', Leche: 'Milk', Sulfitos: 'Sulphites' };
  const T = {
    es: { cartaDe: 'Carta de', titulo: 'Carta', espec: 'La especialidad de', solo: 'Sólo', hoySi: 'Hoy sí: sólo', los: 'los', y: ' y ', agotado: 'Agotado',
          alerg: 'Alérgenos', pie: 'Precios en euros, IVA incluido. Pregunta al equipo por los alérgenos si tienes cualquier duda.', pedir: 'Pedir para recoger',
          valora: '¿Qué tal? Valóranos', vacia: 'La carta está vacía ahora mismo.', error: 'No hemos podido cargar la carta. Prueba otra vez en un momento.',
          cargando: 'Cargando la carta…', nuestra: 'Nuestra', carta: 'carta', elige: 'Elige tu local.', sinCarta: 'Ahora mismo no podemos cargar la carta.',
          web: 'Ver la web', otro: 'EN', otroLabel: 'See the menu in English' },
    en: { cartaDe: 'Menu of', titulo: 'Menu', espec: 'The house speciality at', solo: 'Only on', hoySi: 'Today, yes: only on', los: '', y: ' and ', agotado: 'Sold out',
          alerg: 'Allergens', pie: 'Prices in euros, VAT included. Please ask our team about allergens if you have any questions.', pedir: 'Order for pickup',
          valora: 'How was it? Rate us', vacia: 'The menu is empty right now.', error: "We couldn't load the menu. Please try again in a moment.",
          cargando: 'Loading the menu…', nuestra: 'Our', carta: 'menu', elige: 'Choose your restaurant.', sinCarta: "We can't load the menu right now.",
          web: 'Go to the website', otro: 'ES', otroLabel: 'Ver la carta en español' }
  };
  const t = k => T[LANG][k];
  const dias = ds => (LANG === 'en' ? ds.map(d => DAYS[d - 1]) : ds.map(d => DIAS[d - 1])).join(', ').replace(/, ([^,]*)$/, t('y') + '$1');
  const notaDias = (c, noHoy) => `<p class="cat-nota">${noHoy ? t('solo') : t('hoySi')} ${t('los') ? t('los') + ' ' : ''}${dias(c.dias)}.</p>`;
  const alergNombre = a => LANG === 'en' ? (ALERG_EN[a] || a) : a;
  function textosFijos() {
    document.documentElement.lang = LANG;
    const k = document.querySelector('.cab-k'); if (k) k.textContent = t('cartaDe');
    const b = document.getElementById('idioma'); if (b) { b.textContent = t('otro'); b.setAttribute('aria-label', t('otroLabel')); b.lang = LANG === 'es' ? 'en' : 'es'; }
    const c = document.querySelector('#carta .cargando'); if (c) c.textContent = t('cargando');
    const h = document.querySelector('#vista-elegir h1'); if (h) h.innerHTML = `${t('nuestra')} <span>${t('carta')}</span>`;
    const p = document.querySelector('#vista-elegir .intro p'); if (p) p.textContent = t('elige');
  }
  let ULTIMA = null;
  textosFijos();
  const bIdioma = document.getElementById('idioma');
  if (bIdioma) bIdioma.addEventListener('click', () => {
    LANG = LANG === 'es' ? 'en' : 'es'; ls('op-carta-lang', LANG);
    const u = new URL(location.href); u.searchParams.set('lang', LANG); history.replaceState(null, '', u);
    textosFijos(); if (ULTIMA) { const y = scrollY; pinta(...ULTIMA); scrollTo(0, y); }
  });

  arrancar();
  async function arrancar() {
    // Todo a la vez (antes, dos rondas seguidas) y la última carta guardada se ve al instante.
    const CLAVE = 'op-cache-cartaqr-' + LOCAL;
    const pPropios = api.localesConPedidos().catch(() => []);
    const pDatos = LOCAL ? Promise.all([api.local(LOCAL), api.carta(LOCAL), api.agotados(LOCAL).catch(() => new Set())]) : null;
    if (pDatos) pDatos.catch(() => {});
    let deCache = false;
    if (LOCAL && !demo) {
      try { const c = JSON.parse(localStorage.getItem(CLAVE)); if (c && c.local && c.carta) { pinta(c.local, c.carta, new Set(c.agotados || [])); deCache = true; } } catch (e) { deCache = false; }
    }
    const propios = (await pPropios) || [];
    if (deCache && !propios.length) return;
    if (!LOCAL || !propios.some(l => l.id === LOCAL)) {
      try { localStorage.removeItem(CLAVE); } catch (e) {}
      $('#vista-carta').hidden = true; $('#vista-elegir').hidden = false;
      $('#elegir').innerHTML = propios.length ? propios.map(l => `<p><a class="btn" style="display:block;text-decoration:none;text-align:center" href="?local=${esc(l.id)}${LANG === 'en' ? '&lang=en' : ''}${demo}">${esc(l.nombre.replace(/^Órale Padre\s*/, ''))}</a></p>`).join('')
        : `<p>${t('sinCarta')} <a href="/">${t('web')}</a></p>`;
      return;
    }
    try {
      const [local, carta, agotados] = await pDatos;
      pinta(local, carta, agotados);
      try { localStorage.setItem(CLAVE, JSON.stringify({ local, carta, agotados: [...agotados] })); } catch (e) {}
    } catch (e) { if (deCache) return; $('#carta').innerHTML = `<p class="error">${t('error')}</p>`; }
  }

  function pinta(local, carta, agotados) {
    ULTIMA = [local, carta, agotados];
    const nombre = local.nombre.replace(/^Órale Padre\s*/, '');
    $('#nombre-local').textContent = nombre; document.title = `${t('titulo')} · Órale Padre ${nombre}`;
    const idx = indexar(carta); const hoy = partesMadrid(new Date()).dow;
    const vale = p => p && !p.oculto && p.solo !== 'recoger';
    // Las categorías "destacadas" (admin → Carta → ★ Destacada) van primero, en grande y con fotos.
    const cats = carta.categorias.filter(c => !c.oculta && c.solo !== 'recoger' && c.productos.some(id => vale(idx.prod.get(id))))
      .map((c, i) => ({ c, i })).sort((a, b) => (b.c.destacada ? 1 : 0) - (a.c.destacada ? 1 : 0) || a.i - b.i).map(x => x.c);
    $('#cats').innerHTML = cats.map(c => `<a href="#c-${esc(c.clave)}" class="${c.destacada ? 'dest' : ''}">${c.destacada ? '★ ' : ''}${esc(tr(c.nombre))}</a>`).join('');
    $('#carta').innerHTML = cats.map(c => {
      const noHoy = c.dias && !c.dias.includes(hoy);
      if (c.destacada) return `<section class="cat destacada" id="c-${esc(c.clave)}"><p class="dest-etq">★ ${t('espec')} ${esc(nombre)}</p><h2>${esc(tr(c.nombre))}</h2>
        ${c.dias ? notaDias(c, noHoy) : ''}
        <div class="dest-grid">${c.productos.map(id => idx.prod.get(id)).filter(vale).map(p => grande(p, agotados.has(p.id) || p.agotado)).join('')}</div></section>`;
      return `<section class="cat" id="c-${esc(c.clave)}"><h2>${esc(tr(c.nombre))}</h2>
        ${c.dias ? notaDias(c, noHoy) : ''}
        ${c.productos.map(id => idx.prod.get(id)).filter(vale).map(p => tarjeta(p, idx, agotados.has(p.id) || p.agotado)).join('')}</section>`;
    }).join('') || `<p>${t('vacia')}</p>`;
    const pedir = local.acepta_pedidos ? `<a class="btn" href="/pedir/?local=${esc(LOCAL)}${demo}">${t('pedir')}</a>` : '';
    $('#pie').innerHTML = `<p>${t('pie')}</p>
      ${pedir}<a class="btn" style="background:var(--tinta)" href="/opinion/?local=${esc(LOCAL)}&o=qr${demo}">${t('valora')}</a>`;
    vigila();
  }

  // Tarjeta grande (categoría destacada): foto arriba, nombre y precio bien visibles.
  function grande(p, ag) {
    return `<div class="dest-prod" ${ag ? 'style="opacity:.55"' : ''}>
      ${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(tr(p.nombre))}" loading="lazy" data-zoom>` : '<div class="dest-sin"></div>'}
      <div class="dest-txt"><h3>${esc(tr(p.nombre))}</h3>${p.desc ? `<p>${esc(tr(p.desc))}</p>` : ''}
        <div class="precio">${num(Number.isInteger(p.precio_local) ? p.precio_local : p.precio)}${ag ? `<span class="etq">${t('agotado')}</span>` : ''}</div></div>
    </div>`;
  }
  function tarjeta(p, idx, ag) {
    const extras = p.grupos.map(g => idx.grupos.get(g)).filter(Boolean).filter(g => g.opciones && g.opciones.length)
      .map(g => `${esc(tr(g.nombre))}: ${g.opciones.slice(0, 6).map(o => esc(tr(o.nombre)) + (o.precio ? ' (+' + num(o.precio) + ')' : '')).join(', ')}${g.opciones.length > 6 ? '…' : ''}`);
    return `<div class="prod" ${ag ? 'style="opacity:.55"' : ''}>
      <div>
        <h3>${esc(tr(p.nombre))}</h3>
        ${p.desc ? `<p>${esc(tr(p.desc))}</p>` : ''}
        ${extras.length ? `<p class="extras">${extras.join('<br>')}</p>` : ''}
        <div class="precio">${num(Number.isInteger(p.precio_local) ? p.precio_local : p.precio)}${ag ? `<span class="etq">${t('agotado')}</span>` : ''}</div>
        ${p.alergenos && p.alergenos.length ? `<small class="alerg">${t('alerg')}: ${esc(p.alergenos.map(alergNombre).join(', '))}</small>` : ''}
      </div>
      <div class="prod-foto ${p.foto ? '' : 'vacia'}">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(tr(p.nombre))}" loading="lazy" width="104" height="104" data-zoom>` : ''}</div>
    </div>`;
  }

  $('#carta').addEventListener('click', e => { const i = e.target.closest('[data-zoom]'); if (!i) return; $('#foto-img').src = i.src; $('#foto-img').alt = i.alt; $('#foto-grande').showModal(); });
  $('#foto-grande').addEventListener('click', () => $('#foto-grande').close());

  function vigila() {
    const links = [...document.querySelectorAll('#cats a')];
    const io = new IntersectionObserver(ents => ents.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => a.classList.toggle('activa', a.getAttribute('href') === '#' + en.target.id));
      const a = links.find(x => x.classList.contains('activa')); if (a) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    }), { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.cat').forEach(s => io.observe(s));
  }
})();
