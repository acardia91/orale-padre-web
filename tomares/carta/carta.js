/* Órale Padre · Carta de Tomares (QR)
   La carta sale de Supabase (la misma del TPV): precios, agotados y alérgenos se cambian en admin → Carta.
   Dos formas de pedir:
     · QR de mesa (sala o terraza): /tomares/carta/?m=<mesa>&k=<código>  → el pedido va a la cuenta de la mesa.
     · QR de ventanilla / autoservicio: /tomares/carta/?src=ventanilla   → pedido para recoger en ventanilla.
   Solo salen las categorías marcadas con carta_sala (Para abrir boca, Tacos, Burritos, Bebidas, Salsas, Postres). */
(() => {
  'use strict';
  const { api, DEMO, franjas, indexar, precioLinea, mensajeError } = window.OP;
  const LOCAL = 'tomares';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const euro = c => (c / 100).toFixed(2).replace('.', ',') + ' €';
  // En la carta, precios sin el símbolo €: sólo el número (el pie dice que son euros con IVA). En el pedido y la cuenta sí va.
  const num = c => (c / 100).toFixed(2).replace('.', ',');
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };
  const ss = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); sessionStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };

  const q = new URLSearchParams(location.search);
  const MESA = q.get('m') && q.get('k') ? { m: q.get('m'), k: q.get('k') } : null;
  const SRC = q.get('src') || (MESA ? 'mesa' : 'web');

  /* ---------- Textos ---------- */
  const T = {
    es: {
      cargando: 'Cargando la carta…', error: 'No hemos podido cargar la carta. Recarga la página o pídele la carta al equipo.',
      sinPicante: 'Sin picante', veggie: 'Vegetariano · Vegano', alergenos: 'Alérgenos',
      pica: ['', 'Pica un poco', 'Pica'], vegetariano: 'Vegetariano', vegano: 'Vegano', pregunta: 'Pregunta al equipo', top: 'Favorito de la casa',
      consulta: 'Consulta alérgenos al equipo', sinAlerg: 'Sin alérgenos declarados', tAlerg: 'Alérgenos', tOpc: 'Opciones',
      porUnidad: 'por taco', cerrar: 'Cerrar', costra: 'Costra de 4 quesos', costraTxt: '+0,60 € por taco', agotado: 'Agotado',
      quitar: n => `Quitar uno: ${n}`, poner: n => `Añadir uno: ${n}`, anadir: 'Añadir', guardar: 'Guardar',
      nota: '¿Algo que debamos saber? (opcional)', notaPh: 'Sin cebolla, salsa aparte…',
      verPedido: 'Ver pedido', tuPedido: 'Tu pedido', vacio: 'Todavía no has añadido nada.',
      tacosPie: 'Si vienes a comer, pide 3 o 4.', total: 'Total', seguir: 'Seguir mirando', vaciar: 'Vaciar',
      mesaTit: m => `Mesa ${m}`, ventanilla: 'Recoger en ventanilla',
      avisoMesa: m => `Estás pidiendo para la ${m}. Lo que envíes va a cocina y a la cuenta de tu mesa.`,
      avisoVent: 'Pide desde aquí y recógelo en la ventanilla cuando te avisemos.',
      sinPedidosMesa: 'Mira la carta y, cuando quieras, pide al camarero.',
      qrMal: 'Este código QR ya no vale. Pide ayuda al camarero; mientras, aquí tienes la carta.',
      llamar: 'Llamar al camarero', miCuenta: 'Mi cuenta / pedir la cuenta', avisado: 'Hemos avisado al camarero: ya viene.',
      cerradoVent: 'Mira la carta con calma y pide en la ventanilla.',
      tuNombre: 'Tu nombre', tuNombrePh: 'Para saber de quién es', tel: 'Teléfono', email: 'Email (opcional, para el recibo)',
      notas: 'Notas para cocina (opcional)', enviarMesa: 'Enviar a cocina', enviarVent: 'Hacer pedido',
      pagoOnline: 'Pagar ahora con tarjeta', pagoVent: 'Pagar al recoger en ventanilla', comoPagas: '¿Cómo pagas?',
      enviando: 'Enviando…', marchando: (n, t) => `¡Marchando! Pedido #${n} (${t}) en cocina.`,
      verCuenta: 'Ver mi cuenta, llamar al camarero o pagar', faltaNombre: 'Dinos tu nombre para cantarlo en ventanilla.',
      faltaTel: 'Revisa el teléfono.', faltaGrupo: 'Elige una opción',
      oblig: 'Obligatorio', opcional: 'Opcional', hasta: n => `Hasta ${n}`, elige: (a, b) => `Elige ${a}${b > a ? ' a ' + b : ''}`,
      alergTit: '¿Qué no puedes comer?', alergTxt: 'Marca tus alérgenos y atenuamos los platos que los llevan. Lo que aún no tiene alérgenos cerrados sale con «Pregunta al equipo».',
      alergListo: 'Listo', alergBorrar: 'Quitar todos', resena: 'Reseña', insta: 'Instagram', web: 'Web',
      resenaTxt: 'Déjanos una reseña', alergiasCorto: 'Alergias', precios: 'Precios en euros, IVA incluido.',
      lang: 'Change language to English', langBtn: 'EN', html: 'es', anadido: n => `Añadido: ${n}`, heat: 'Picante'
    },
    en: {
      cargando: 'Loading the menu…', error: "We couldn't load the menu. Reload the page or ask the team for a menu.",
      sinPicante: 'Not spicy', veggie: 'Vegetarian · Vegan', alergenos: 'Allergens',
      pica: ['', 'A little spicy', 'Spicy'], vegetariano: 'Vegetarian', vegano: 'Vegan', pregunta: 'Ask the team', top: 'House favourite',
      consulta: 'Ask the team about allergens', sinAlerg: 'No allergens declared', tAlerg: 'Allergens', tOpc: 'Options',
      porUnidad: 'per taco', cerrar: 'Close', costra: '4-cheese crust', costraTxt: '+€0.60 per taco', agotado: 'Sold out',
      quitar: n => `Remove one: ${n}`, poner: n => `Add one: ${n}`, anadir: 'Add', guardar: 'Save',
      nota: 'Anything we should know? (optional)', notaPh: 'No onion, sauce on the side…',
      verPedido: 'View order', tuPedido: 'Your order', vacio: "You haven't added anything yet.",
      tacosPie: 'Eating a full meal? Go for 3 or 4.', total: 'Total', seguir: 'Keep browsing', vaciar: 'Clear',
      mesaTit: m => `Table ${m}`, ventanilla: 'Pick up at the window',
      avisoMesa: m => `You're ordering for ${m}. What you send goes to the kitchen and to your table's bill.`,
      avisoVent: "Order here and pick it up at the window when we call you.",
      sinPedidosMesa: 'Browse the menu and order with your server.',
      qrMal: "This QR code is no longer valid. Please ask your server; meanwhile, here's the menu.",
      llamar: 'Call the server', miCuenta: 'My bill / ask for the bill', avisado: "We've let your server know: they're on their way.",
      cerradoVent: 'Browse the menu and order at the window.',
      tuNombre: 'Your name', tuNombrePh: 'So we know whose it is', tel: 'Phone', email: 'Email (optional, for the receipt)',
      notas: 'Notes for the kitchen (optional)', enviarMesa: 'Send to kitchen', enviarVent: 'Place order',
      pagoOnline: 'Pay now by card', pagoVent: 'Pay at the window', comoPagas: 'How will you pay?',
      enviando: 'Sending…', marchando: (n, t) => `On its way! Order #${n} (${t}) is in the kitchen.`,
      verCuenta: 'See my bill, call a server or pay', faltaNombre: "Tell us your name so we can call it.",
      faltaTel: 'Check the phone number.', faltaGrupo: 'Choose an option',
      oblig: 'Required', opcional: 'Optional', hasta: n => `Up to ${n}`, elige: (a, b) => `Choose ${a}${b > a ? ' to ' + b : ''}`,
      alergTit: "What can't you eat?", alergTxt: "Tick your allergens and we'll fade the dishes that contain them. Dishes whose allergens aren't confirmed yet show “Ask the team”.",
      alergListo: 'Done', alergBorrar: 'Clear all', resena: 'Review', insta: 'Instagram', web: 'Web',
      resenaTxt: 'Leave us a review', alergiasCorto: 'Allergies', precios: 'Prices in euros, VAT included.',
      lang: 'Cambiar idioma a español', langBtn: 'ES', html: 'en', anadido: n => `Added: ${n}`, heat: 'Heat'
    }
  };
  const ALERG = ['Gluten', 'Crustáceos', 'Moluscos', 'Pescado', 'Huevos', 'Altramuces', 'Mostaza', 'Cacahuetes', 'Frutos de cáscara', 'Soja', 'Sésamo', 'Apio', 'Leche', 'Sulfitos'];
  const ALERG_EN = { Gluten: 'Gluten', 'Crustáceos': 'Crustaceans', Moluscos: 'Molluscs', Pescado: 'Fish', Huevos: 'Eggs', Altramuces: 'Lupin', Mostaza: 'Mustard', Cacahuetes: 'Peanuts', 'Frutos de cáscara': 'Tree nuts', Soja: 'Soy', 'Sésamo': 'Sesame', Apio: 'Celery', Leche: 'Milk', Sulfitos: 'Sulphites' };

  /* ---------- Iconos ---------- */
  const CHILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M15.5 7.2c2.6 1.6 3 5.6.4 9.2-2.5 3.5-7.4 5.4-12.4 5.1 2.9-1.9 4.6-4.7 5.4-8.2.9-4 3.6-7.4 6.6-6.1z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.6 7.4c-.2-2 .8-3.8 2.9-4.4"/></svg>';
  const chile = (cls = '') => `<span class="chile ${cls}">${CHILE}</span>`;
  const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICO = {
    Gluten: I('<path d="M12 22V7"/><path d="M12 7c-1.8-.8-2.8-2.4-2.8-4.6 1.8.3 2.8 2 2.8 4.6zm0 0c1.8-.8 2.8-2.4 2.8-4.6-1.8.3-2.8 2-2.8 4.6zM12 12.5c-2-.6-3.6-2-3.6-4.3 2 .2 3.6 1.8 3.6 4.3zm0 0c2-.6 3.6-2 3.6-4.3-2 .2-3.6 1.8-3.6 4.3zM12 18c-2-.6-3.6-2-3.6-4.3 2 .2 3.6 1.8 3.6 4.3zm0 0c2-.6 3.6-2 3.6-4.3-2 .2-3.6 1.8-3.6 4.3z"/>'),
    'Crustáceos': I('<path d="M6 15c-.5-5.3 3.4-10 8.5-10 2.6 0 4.5 1.6 4.5 3.6S17.2 12 15 12c-1.8 0-3 1.2-3 3s1.4 3.6 3.4 3.6"/><path d="M6 15c.3 3 2.4 5 5.4 5.6M8.5 8.3 4 5M10.6 6.3 9.5 2.5"/>'),
    Moluscos: I('<path d="M3.5 18 12 4.5 20.5 18z"/><path d="M12 4.5V18M8 11l-1 7M16 11l1 7"/><path d="M9 18v2.5h6V18"/>'),
    Pescado: I('<path d="M2.5 12c3-3.8 6.8-5.8 10.5-5.8 3.3 0 5.8 2.6 7.5 5.8-1.7 3.2-4.2 5.8-7.5 5.8-3.7 0-7.5-2-10.5-5.8z"/><path d="M2.5 12 1 8.5M2.5 12 1 15.5"/><circle cx="16.5" cy="11" r=".9" fill="currentColor"/>'),
    Huevos: I('<path d="M12 3c3.3 0 6.5 6 6.5 11a6.5 6.5 0 0 1-13 0C5.5 9 8.7 3 12 3z"/>'),
    Altramuces: I('<circle cx="8" cy="9" r="3.2"/><circle cx="16" cy="9" r="3.2"/><circle cx="12" cy="16" r="3.2"/>'),
    Mostaza: I('<path d="M10 2.5h4V6l2 3v12.5H8V9l2-3z"/><path d="M8 13h8"/>'),
    Cacahuetes: I('<path d="M12 3.5a4.2 4.2 0 0 1 3.1 7c-.6.7-.6 1.6 0 2.3a4.2 4.2 0 1 1-6.2 0c.6-.7.6-1.6 0-2.3A4.2 4.2 0 0 1 12 3.5z"/>'),
    'Frutos de cáscara': I('<path d="M12 3c3.8 2.6 6 6.6 6 10.5a6 6 0 0 1-12 0C6 9.6 8.2 5.6 12 3z"/><path d="M12 7v12"/>'),
    Soja: I('<path d="M4.5 19.5c0-8.3 6.7-15 15-15 0 8.3-6.7 15-15 15z"/><circle cx="9.5" cy="14.5" r="1.4"/><circle cx="12.5" cy="11.5" r="1.4"/><circle cx="15.5" cy="8.5" r="1.4"/>'),
    'Sésamo': I('<ellipse cx="8" cy="8" rx="1.6" ry="2.6" transform="rotate(-30 8 8)"/><ellipse cx="16" cy="8" rx="1.6" ry="2.6" transform="rotate(30 16 8)"/><ellipse cx="12" cy="13" rx="1.6" ry="2.6"/><ellipse cx="7.5" cy="17.5" rx="1.6" ry="2.6" transform="rotate(30 7.5 17.5)"/><ellipse cx="16.5" cy="17.5" rx="1.6" ry="2.6" transform="rotate(-30 16.5 17.5)"/>'),
    Apio: I('<path d="M8 21.5V10M12 21.5V7M16 21.5V10"/><path d="M5.5 9c2-3 4.2-4.6 6.5-5.5 2.3.9 4.5 2.5 6.5 5.5"/>'),
    Leche: I('<path d="M8 8.5 10 3h4l2 5.5V21H8z"/><path d="M8 8.5h8M10 13h4"/>'),
    Sulfitos: I('<path d="M7.5 3h9c0 5.5-1.4 8.5-4.5 8.5S7.5 8.5 7.5 3z"/><path d="M12 11.5V20M8.5 21h7"/>')
  };
  const S_INSTA = I('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>');
  const S_ESTRELLA = I('<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/>');
  const S_ALERG = I('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v6M12 16.5v.1"/>');
  const S_WEB = I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>');

  /* ---------- Estado ---------- */
  let carta, idx, local, info = null, agotados = new Set(), CATS = [], COSTRA = null;
  // ?lang=en (QR en inglés) manda; si no, lo último que eligió en el botón.
  let LANG = q.get('lang') === 'en' || q.get('lang') === 'es' ? q.get('lang') : (ls('op-carta-lang') === 'en' ? 'en' : 'es');
  if (q.get('lang')) ls('op-carta-lang', LANG);
  const DIC = window.OP_EN || {};
  const dic = s => (s && DIC[String(s).trim()]) || '';
  const en = s => (LANG === 'en' && dic(s)) || s;   // sólo para lo que se ve; lo que va a cocina sigue en castellano
  const F = { sinPicante: false, veggie: false, alerg: new Set(ss('op-carta-alerg') || []) };
  const CLAVE = 'op-carta-pedido-' + LOCAL + '-' + (MESA ? MESA.m : 'ventanilla');
  let pedido = (ls(CLAVE) || []).filter(l => l && l.producto && l.cantidad > 0);
  const t = k => T[LANG][k];
  const nom = p => (LANG === 'en' && (p.nombre_en || dic(p.corto || p.nombre))) || p.corto || p.nombre;
  const desc = p => (LANG === 'en' && (p.desc_en || dic(p.desc))) || p.desc || '';
  const catTxt = (c, k) => String((LANG === 'en' && (c[k + '_en'] || dic(c[k]))) || c[k] || '').replace(/(\d)\s*€|€\s*(?=\d)/g, '$1');
  const alergNombre = a => LANG === 'en' ? (ALERG_EN[a] || a) : a;
  const agotado = p => p.agotado || agotados.has(p.id);
  const enLocal = !!MESA;
  const unitario = l => precioLinea(idx, l, enLocal);
  const precio = p => enLocal && Number.isInteger(p.precio_local) ? p.precio_local : p.precio;
  const esTaco = p => p && !!p.tramo;
  // Un solo interruptor (admin → Local → «Pedidos desde el QR») abre o cierra los pedidos desde esta carta, en mesa y en ventanilla.
  const puedePedir = () => MESA ? !!(info && info.pedidos) : !!(local && local.qr_pedidos !== false && local.acepta_pedidos && franjas(local).length);
  const guarda = () => ls(CLAVE, pedido);

  /* ---------- Carga ---------- */
  let errMesa = null;   // si el QR de mesa no vale (caducado, mesa borrada…), el mensaje del servidor
  const urlCuenta = () => `/mesa/?l=${LOCAL}&m=${encodeURIComponent(MESA.m)}&k=${encodeURIComponent(MESA.k)}&cuenta=1${DEMO ? '&demo' : ''}`;
  async function cargar() {
    $('#carta').innerHTML = `<p class="cargando">${esc(t('cargando'))}</p>`;
    try {
      [carta, local, agotados, info] = await Promise.all([api.carta(LOCAL), api.local(LOCAL), api.agotados(LOCAL),
        MESA ? api.mesaQR(LOCAL, MESA.m, MESA.k).catch(e => { const m = String(mensajeError(e) || ''); errMesa = m ? m[0].toUpperCase() + m.slice(1) : null; return null; }) : null]);
    } catch (err) { console.error(err); $('#carta').innerHTML = `<p class="cargando">${esc(t('error'))}</p>`; return; }
    idx = indexar(carta);
    CATS = carta.categorias.filter(c => c.carta_sala && !c.oculta && c.solo !== (MESA ? 'recoger' : 'local'));
    const gc = carta.grupos.find(g => /costra/i.test(g.nombre) && g.opciones.length === 1);
    // La costra solo sale si algún taco la lleva en el TPV (hoy no: se quitó el 5/12).
    COSTRA = gc && carta.productos.some(p => p.tramo && (p.grupos || []).includes(gc.id)) ? { g: gc.id, o: gc.opciones[0].id, precio: gc.opciones[0].precio } : null;
    pedido = pedido.filter(l => idx.prod.has(l.producto));
    pintar();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
    else if (!ss('op-carta-hola')) bienvenida();
    setInterval(async () => { try { agotados = await api.agotados(LOCAL); marcarAgotados(); } catch (_) {} }, 60000);
  }

  /* ---------- Pintar ---------- */
  function pintar() {
    document.documentElement.lang = t('html');
    const bI = $('#idioma'); bI.textContent = t('langBtn'); bI.setAttribute('aria-label', t('lang'));
    $('#cab-modo').textContent = MESA ? (info ? info.mesa : 'Tomares') : (SRC === 'ventanilla' ? t('ventanilla') : 'Tomares');
    const av = $('#aviso-modo');
    av.textContent = MESA ? (!info ? (errMesa || t('qrMal')) : info.pedidos ? t('avisoMesa')(info.mesa) : t('sinPedidosMesa')) : (puedePedir() ? t('avisoVent') : t('cerradoVent'));
    // Llamar al camarero y pedir la cuenta: siempre a mano en la mesa, se pueda pedir o no desde el móvil.
    if (MESA && info) av.insertAdjacentHTML('beforeend', `<span class="mesa-acc"><button type="button" data-avisar="camarero">${esc(t('llamar'))}</button><a href="${esc(urlCuenta())}">${esc(t('miCuenta'))}</a></span>`);
    av.hidden = !MESA && SRC !== 'ventanilla' && !puedePedir();
    const secs = CATS.filter(c => vivos(c).length);
    $('#tabs').innerHTML = secs.map((c, i) => `<a href="#s-${esc(c.clave)}" data-s="${esc(c.clave)}"${i ? '' : ' aria-current="true"'}>${esc(catTxt(c, 'nombre'))}</a>`).join('');
    pintarFiltros();
    $('#carta').innerHTML = secs.map(pintarSeccion).join('');
    pintarPie(); aplicarFiltros(); pintarBarra(); espiar();
  }
  const vivos = c => c.productos.map(id => idx.prod.get(id)).filter(p => p && !p.oculto);

  function pintarFiltros() {
    const n = F.alerg.size;
    $('#filtros').innerHTML =
      `<button class="chip" type="button" data-f="alerg" aria-haspopup="dialog" aria-pressed="${n > 0}">${esc(t('alergenos'))}${n ? ` <span class="n">${n}</span>` : ''}</button>` +
      `<button class="chip" type="button" data-f="sinPicante" aria-pressed="${F.sinPicante}">${esc(t('sinPicante'))}</button>` +
      `<button class="chip" type="button" data-f="veggie" aria-pressed="${F.veggie}">${esc(t('veggie'))}</button>`;
  }

  // Estrella: los favoritos de la casa (campo «top» en el TPV).
  const estrella = p => p.top ? `<span class="estrella" title="${esc(t('top'))}" aria-label="${esc(t('top'))}">★</span>` : '';
  const chiles = p => p.picante > 0 && p.picante < 3 ? `<span class="chiles" title="${esc(t('pica')[p.picante])}">${chile().repeat(p.picante)}<span class="sr">, ${esc(t('pica')[p.picante])}</span></span>` : '';
  const meta = p => {
    const m = [];
    if (p.etiqueta) m.push(`<span class="etq">${esc(en(p.etiqueta))}</span>`);
    if (p.veg === 'vegano') m.push(`<span>${esc(t('vegano'))}</span>`); else if (p.veg === 'vegetariano') m.push(`<span>${esc(t('vegetariano'))}</span>`);
    m.push(`<span class="aviso">${esc(t('pregunta'))}</span>`, `<span class="ag">${esc(t('agotado'))}</span>`);
    return `<span class="prod-meta">${m.join('')}</span>`;
  };
  const cuantos = id => pedido.filter(l => l.producto === id).reduce((s, l) => s + l.cantidad, 0);

  function fila(p) {
    const pedir = puedePedir();
    const opc = p.grupos.map(g => idx.grupos.get(g)).filter(g => g && g.min === 0 && g.max === 1 && g.opciones.length <= 3 && !/costra/i.test(g.nombre))
      .flatMap(g => g.opciones.map(o => `${en(o.nombre)} ${num(precio(p) + o.precio)}`)).join(' · ');
    const n = cuantos(p.id);
    const foto = p.foto ? `<span class="mini"><img src="${esc(p.foto)}" alt="" loading="lazy" decoding="async" width="84" height="84" onerror="this.parentNode.remove()"></span>` : '';
    return `<li class="prod${agotado(p) ? ' agotado' : ''}${foto ? ' con-foto' : ''}" data-uid="${p.id}"><button class="prod-boton" type="button" data-ficha="${p.id}"><span class="txt">
      <span class="prod-top"><span class="prod-nombre">${estrella(p)}${esc(nom(p))}${chiles(p)}</span><span class="puntos"></span><span class="precio">${num(precio(p))}</span></span>
      ${desc(p) ? `<span class="prod-desc">${esc(desc(p))}${opc ? `<br>${esc(opc)}` : ''}</span>` : ''}${meta(p)}</span>${foto}</button>
      ${pedir ? `<button class="mas" type="button" data-rapido="${p.id}" aria-label="${esc(t('poner')(nom(p)))}"${agotado(p) ? ' disabled' : ''}>${n ? `<b>${n}</b>` : '+'}</button>` : ''}</li>`;
  }
  function filaTaco(p, conPrecio) {
    const r = estadoTaco(p.id), pedir = puedePedir();
    return `<li class="prod taco${agotado(p) ? ' agotado' : ''}" data-uid="${p.id}"><button class="prod-boton" type="button" data-ficha="${p.id}">
      <span class="prod-top"><span class="prod-nombre">${estrella(p)}${esc(nom(p))}${chiles(p)}</span>${conPrecio ? `<span class="puntos"></span><span class="precio">${num(precio(p))}</span>` : ''}</span>
      ${desc(p) ? `<span class="prod-desc">${esc(desc(p))}</span>` : ''}${meta(p)}</button>
      ${pedir ? contador(p, r) + interruptor(p, r) : ''}</li>`;
  }
  const contador = (p, r) => `<div class="contador"><button type="button" data-menos="${p.id}" aria-label="${esc(t('quitar')(nom(p)))}"${r.n ? '' : ' disabled'}>−</button><output data-n="${p.id}" aria-live="polite">${r.n}</output><button type="button" data-mas="${p.id}" aria-label="${esc(t('poner')(nom(p)))}"${agotado(p) ? ' disabled' : ''}>+</button></div>`;
  const interruptor = (p, r) => COSTRA ? `<div class="costra" data-costra="${p.id}"${r.n ? '' : ' hidden'}><button class="interruptor" type="button" role="switch" aria-checked="${r.c}" data-c="${p.id}" aria-label="${esc(t('costra') + ' · ' + nom(p))}"></button><span>${esc(t('costra'))} <b>${esc(t('costraTxt'))}</b></span></div>` : '';
  function filaSalsa(p) {
    const lv = Number(p.picante) || 0, pedir = puedePedir(), n = cuantos(p.id);
    return `<li class="prod salsa${agotado(p) ? ' agotado' : ''}" data-uid="${p.id}"><div class="salsa-fila"><button class="prod-boton" type="button" data-ficha="${p.id}">
      <span class="prod-top"><span class="prod-nombre">${esc(nom(p))}</span><span class="escala" role="img" aria-label="${esc(t('heat'))} ${lv}/4">${[0, 1, 2, 3].map(i => chile(i < lv ? '' : 'vacio')).join('')}</span></span>
      ${desc(p) ? `<span class="prod-desc">${esc(desc(p))}</span>` : ''}<span class="prod-meta"><span class="ag">${esc(t('agotado'))}</span></span></button>
      ${pedir ? `<button class="mas" type="button" data-rapido="${p.id}" aria-label="${esc(t('poner')(nom(p)))}"${agotado(p) ? ' disabled' : ''}>${n ? `<b>${n}</b>` : '+'}</button>` : ''}</div></li>`;
  }

  function pintarSeccion(c) {
    const ps = vivos(c);
    let h = `<section class="sec ${c.clave === 'salsas' ? 'salsas' : ''}" id="s-${esc(c.clave)}" aria-labelledby="h-${esc(c.clave)}"><h2 id="h-${esc(c.clave)}">${esc(catTxt(c, 'nombre'))}</h2>`;
    if (c.sub) h += `<p class="sub">${esc(catTxt(c, 'sub'))}</p>`;
    if (c.nota) h += `<p class="nota">${esc(catTxt(c, 'nota'))}</p>`;
    if (ps.some(p => p.tramo)) {
      const tramos = [...new Set(ps.map(p => p.tramo || ''))];
      h += tramos.map(tr => {
        const del = ps.filter(p => (p.tramo || '') === tr), precios = [...new Set(del.map(precio))], uno = precios.length === 1;
        return `<div class="grupo"><div class="grupo-cab"><h3>${esc(tr)}</h3>${uno ? `<span class="precio">${num(precios[0])} <span class="sr">${esc(t('porUnidad'))}</span></span>` : ''}</div>
          <ul class="lista">${del.map(p => filaTaco(p, !uno)).join('')}</ul></div>`;
      }).join('');
      if (COSTRA) h += `<p class="extras-pie">${esc(t('costra'))} <b>+${num(COSTRA.precio)}</b> ${esc(t('porUnidad'))}</p>`;
    } else if (c.clave === 'salsas') h += `<ul class="lista">${ps.map(filaSalsa).join('')}</ul>`;
    else h += `<ul class="lista">${ps.map(fila).join('')}</ul>`;
    if (c.pie) h += `<p class="nota" style="margin-top:12px">${esc(catTxt(c, 'pie'))}</p>`;
    return h + '</section>';
  }

  function pintarPie() {
    const resena = local.resena_url || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Órale Padre Tomares');
    const ig = 'https://www.instagram.com/orale_padre/';
    $('#pie').innerHTML = `<div class="logo"><b>ÓRALE</b><span>PADRE</span></div><p>Tomares · ${esc(t('precios'))}</p>
      ${local.direccion ? `<p>${esc(local.direccion)}</p>` : ''}<p><a href="${ig}" rel="noopener">@orale_padre</a> · <a href="https://www.oralepadre.com">oralepadre.com</a></p><p>#LaBabaHastaElSuelo</p>
      <a class="boton" href="${esc(resena)}" rel="noopener" target="_blank">${esc(t('resenaTxt'))}</a>`;
    $('#pie-fijo').innerHTML =
      `<button type="button" data-f="alerg" aria-haspopup="dialog">${S_ALERG}<span>${esc(t('alergiasCorto'))}</span></button>` +
      `<a class="destacado" href="${esc(resena)}" rel="noopener" target="_blank">${S_ESTRELLA}<span>${esc(t('resena'))}</span></a>` +
      `<a href="${ig}" rel="noopener" target="_blank">${S_INSTA}<span>${esc(t('insta'))}</span></a>` +
      `<a href="/">${S_WEB}<span>${esc(t('web'))}</span></a>`;
  }

  /* ---------- Filtros ---------- */
  function estado(p) {
    const c = idx.catDe.get(p.id);
    if (c && c.clave === 'salsas') return '';
    if (c && c.clave !== 'bebidas' && c.clave !== 'postres') {
      if (F.sinPicante && p.picante > 0) return 'apagado';
      if (F.veggie && !p.veg) return 'apagado';
    }
    if (!F.alerg.size) return '';
    if (p.alergenos_pendientes) return 'pregunta';
    return (p.alergenos || []).some(a => F.alerg.has(a)) ? 'apagado' : '';
  }
  function aplicarFiltros() {
    for (const el of document.querySelectorAll('.prod[data-uid]')) {
      const e = estado(idx.prod.get(el.dataset.uid));
      el.classList.toggle('apagado', !!e); el.classList.toggle('pregunta', e === 'pregunta');
    }
    ss('op-carta-alerg', [...F.alerg]);
  }
  function marcarAgotados() {
    for (const el of document.querySelectorAll('.prod[data-uid]')) {
      const p = idx.prod.get(el.dataset.uid), ag = agotado(p);
      el.classList.toggle('agotado', ag);
      el.querySelectorAll('[data-rapido],[data-mas]').forEach(b => b.disabled = ag);
    }
  }

  /* ---------- Pedido ---------- */
  function estadoTaco(id) {
    const ls_ = pedido.filter(l => l.producto === id);
    return { n: ls_.reduce((s, l) => s + l.cantidad, 0), c: ls_.some(l => COSTRA && l.opciones.includes(COSTRA.o)) };
  }
  function ponTaco(id, n, c) {
    pedido = pedido.filter(l => l.producto !== id);
    if (n > 0) pedido.push({ producto: id, cantidad: Math.min(50, n), opciones: c && COSTRA ? [COSTRA.o] : [], nota: '' });
    guarda(); refrescaFila(id); pintarBarra();
  }
  function anade(linea) {
    const k = l => l.producto + '|' + l.opciones.slice().sort().join() + '|' + (l.nota || '');
    const igual = pedido.find(l => k(l) === k(linea));
    if (igual) igual.cantidad = Math.min(50, igual.cantidad + linea.cantidad); else pedido.push(linea);
    guarda(); refrescaFila(linea.producto); pintarBarra();
    toast(t('anadido')(nom(idx.prod.get(linea.producto))));
  }
  function refrescaFila(id) {
    const p = idx.prod.get(id), el = document.querySelector(`.prod[data-uid="${id}"]`);
    if (!el || !p) return;
    if (esTaco(p)) {
      const r = estadoTaco(id);
      el.querySelectorAll(`[data-n="${id}"]`).forEach(o => o.textContent = r.n);
      document.querySelectorAll(`[data-menos="${id}"]`).forEach(b => b.disabled = !r.n);
      document.querySelectorAll(`[data-n="${id}"]`).forEach(o => o.textContent = r.n);
      document.querySelectorAll(`[data-costra="${id}"]`).forEach(c => c.hidden = !r.n);
      document.querySelectorAll(`[data-c="${id}"]`).forEach(b => b.setAttribute('aria-checked', r.c));
    } else {
      const n = cuantos(id), b = el.querySelector('[data-rapido]');
      if (b) b.innerHTML = n ? `<b>${n}</b>` : '+';
    }
  }
  const total = () => pedido.reduce((s, l) => s + unitario(l) * l.cantidad, 0);
  function pintarBarra() {
    const n = pedido.reduce((s, l) => s + l.cantidad, 0), el = $('#barra');
    el.hidden = !n || !puedePedir(); document.body.classList.toggle('con-ronda', !el.hidden);
    if (!el.hidden) {
      const tacos = pedido.filter(l => esTaco(idx.prod.get(l.producto))).reduce((s, l) => s + l.cantidad, 0);
      el.innerHTML = `<button type="button" data-abrir-pedido aria-haspopup="dialog"><span>${esc(t('verPedido'))} · ${n} · ${euro(total())}${tacos ? `<small>${tacos} ${tacos === 1 ? 'taco' : 'tacos'} · ${esc(t('tacosPie'))}</small>` : ''}</span><span aria-hidden="true">→</span></button>`;
    }
    if ($('#dlg-pedido').open) abrirPedido(true);
  }

  const nombresOpc = l => l.opciones.map(oid => { for (const g of idx.grupos.values()) { const o = g.opciones.find(x => x.id === oid); if (o) return o.nombre; } return ''; }).filter(Boolean);
  function abrirPedido(refresco) {
    const dlg = $('#dlg-pedido');
    if (!pedido.length) { if (dlg.open) dlg.close(); return; }
    const guardado = refresco ? leeForm() : (ls('op-carta-cliente') || {});
    const filas = pedido.map((l, i) => {
      const p = idx.prod.get(l.producto), ex = nombresOpc(l);
      return `<li><div class="contador mini"><button type="button" data-lmenos="${i}" aria-label="${esc(t('quitar')(nom(p)))}">−</button><output>${l.cantidad}</output><button type="button" data-lmas="${i}" aria-label="${esc(t('poner')(nom(p)))}">+</button></div>
        <span class="lin">${esc(nom(p))}${ex.length ? `<small>${esc(ex.join(' · '))}</small>` : ''}${l.nota ? `<small>“${esc(l.nota)}”</small>` : ''}</span><span class="imp">${euro(unitario(l) * l.cantidad)}</span></li>`;
    }).join('');
    const pagos = !MESA ? [local.pago_online && ['stripe', t('pagoOnline')], local.pago_local !== false && ['local', t('pagoVent')]].filter(Boolean) : [];
    const form = MESA
      ? `<label class="campo"><span>${esc(t('tuNombre'))}</span><input id="f-nombre" autocomplete="given-name" maxlength="40" placeholder="${esc(t('tuNombrePh'))}" value="${esc(guardado.nombre || '')}"></label>`
      : `<label class="campo"><span>${esc(t('tuNombre'))}</span><input id="f-nombre" autocomplete="given-name" maxlength="40" required value="${esc(guardado.nombre || '')}"></label>
         <label class="campo"><span>${esc(t('tel'))}</span><input id="f-tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required value="${esc(guardado.tel || '')}"></label>
         <label class="campo"><span>${esc(t('email'))}</span><input id="f-email" type="email" autocomplete="email" maxlength="80" value="${esc(guardado.email || '')}"></label>
         ${pagos.length ? `<fieldset class="campo"><legend>${esc(t('comoPagas'))}</legend>${pagos.map(([v, x], i) => `<label class="radio"><input type="radio" name="pago" value="${v}" ${(guardado.pago ? guardado.pago === v : !i) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</fieldset>` : ''}`;
    dlg.innerHTML = `<div class="ficha-in"><button class="cerrar" type="button" data-cerrar aria-label="${esc(t('cerrar'))}">×</button>
      <h2 id="pedido-titulo">${esc(t('tuPedido'))}</h2><p class="nota">${esc(MESA && info ? info.mesa : t('ventanilla'))}</p>
      <ul class="resumen">${filas}</ul><div class="total"><span>${esc(t('total'))}</span><span>${euro(total())}</span></div>
      <form id="f-pedido" novalidate>${form}
        <label class="campo"><span>${esc(t('notas'))}</span><textarea id="f-notas" rows="2" maxlength="200">${esc(guardado.notas || '')}</textarea></label>
        <p class="consulta" id="f-error" role="alert" hidden></p>
        <button class="boton" type="submit" id="f-enviar">${esc(MESA ? t('enviarMesa') : t('enviarVent'))} · ${euro(total())}</button></form>
      <button class="boton sec-b" type="button" data-cerrar>${esc(t('seguir'))}</button></div>`;
    if (!refresco) dlg.showModal();
  }
  const leeForm = () => ({ nombre: $('#f-nombre')?.value.trim() || '', tel: $('#f-tel')?.value.trim() || '', email: $('#f-email')?.value.trim() || '',
    notas: $('#f-notas')?.value.trim() || '', pago: document.querySelector('[name=pago]:checked')?.value });

  async function enviar(e) {
    e.preventDefault();
    const f = leeForm(), err = $('#f-error'), btn = $('#f-enviar');
    const mal = x => { err.textContent = x; err.hidden = false; };
    err.hidden = true;
    if (!MESA && f.nombre.length < 2) return mal(t('faltaNombre'));
    if (!MESA && f.tel.replace(/\D/g, '').length < 9) return mal(t('faltaTel'));
    ls('op-carta-cliente', { nombre: f.nombre, tel: f.tel, email: f.email, pago: f.pago });
    const lineas = pedido.map(({ producto, cantidad, opciones, nota }) => ({ producto, cantidad, opciones, nota: nota || '' }));
    btn.disabled = true; btn.textContent = t('enviando');
    try {
      if (MESA) {
        const r = await api.pedirEnMesa(LOCAL, MESA.m, MESA.k, lineas, f.notas, f.nombre);
        pedido = []; guarda(); $('#dlg-pedido').close(); pintar();
        toast(t('marchando')(r.numero, euro(r.total)), urlCuenta(), t("verCuenta"));
      } else {
        const fs = franjas(local);
        if (!fs.length) throw new Error('CERRADO');
        const pago = f.pago || (local.pago_local !== false ? 'local' : 'stripe');
        const r = await api.crearPedido({ local: LOCAL, nombre: f.nombre, tel: f.tel, email: f.email || null, recogida: fs[0].toISOString(),
          pago, notas: ['[Ventanilla]', f.notas].filter(Boolean).join(' '), lineas });
        pedido = []; guarda();
        if (pago === 'stripe') { location.href = await api.iniciarPago(r.token, location.origin + '/pedir/'); return; }
        location.href = '/pedir/?pedido=' + encodeURIComponent(r.token) + (DEMO ? '&demo' : '');
      }
    } catch (ex) {
      mal(mensajeError(ex)); btn.disabled = false; btn.textContent = `${MESA ? t('enviarMesa') : t('enviarVent')} · ${euro(total())}`;
      try { agotados = await api.agotados(LOCAL); marcarAgotados(); } catch (_) {}
    }
  }

  /* ---------- Ficha de producto ---------- */
  let ficha = null;
  function abrirFicha(id) {
    const p = idx.prod.get(id), dlg = $('#ficha'), pedir = puedePedir() && !agotado(p);
    ficha = { producto: id, cantidad: 1, opciones: [], nota: '' };
    const tags = [];
    if (p.picante > 0 && p.picante < 3) tags.push(`${chile().repeat(p.picante)} ${esc(t('pica')[p.picante])}`);
    if (p.veg) tags.push(esc(t(p.veg)));
    if (p.etiqueta) tags.push(esc(en(p.etiqueta)));
    if (agotado(p)) tags.push(`<b>${esc(t('agotado'))}</b>`);
    const alerg = p.alergenos_pendientes ? `<p class="consulta">${esc(t('consulta'))}</p>`
      : (p.alergenos || []).length ? `<ul class="alergs">${p.alergenos.map(a => `<li><span class="ico">${ICO[a] || ''}</span>${esc(alergNombre(a))}</li>`).join('')}</ul>` : `<p>${esc(t('sinAlerg'))}</p>`;
    let cuerpo = '';
    if (esTaco(p)) {
      const r = estadoTaco(id);
      cuerpo = pedir ? `<h3>${esc(t('tuPedido'))}</h3>${contador(p, r)}${interruptor(p, r).replace(' hidden', r.n ? '' : ' hidden')}` : '';
    } else {
      const grupos = p.grupos.map(g => idx.grupos.get(g)).filter(Boolean);
      cuerpo = grupos.map(g => {
        const uno = g.max === 1, regla = g.min >= 1 ? (uno ? t('oblig') : t('elige')(g.min, g.max)) : (uno ? t('opcional') : t('hasta')(g.max));
        return `<fieldset class="grupo-opc" data-grupo="${g.id}"><legend><span>${esc(en(g.nombre))}</span><small>${esc(regla)}</small></legend>
          ${g.opciones.map(o => `<label class="radio"><input type="${uno ? 'radio' : 'checkbox'}" name="g-${g.id}" value="${o.id}"${pedir ? '' : ' disabled'}> <span>${esc(en(o.nombre))}</span>${o.precio ? `<b>+${num(o.precio)}</b>` : ''}</label>`).join('')}</fieldset>`;
      }).join('');
      if (pedir) cuerpo += `<label class="campo"><span>${esc(t('nota'))}</span><input id="fi-nota" maxlength="80" placeholder="${esc(t('notaPh'))}"></label>
        <div class="fila-add"><div class="contador"><button type="button" data-fmenos aria-label="−">−</button><output id="fi-cant">1</output><button type="button" data-fmas aria-label="+">+</button></div>
        <button class="boton" type="button" data-fanadir id="fi-anadir">${esc(t('anadir'))} · ${euro(unitario(ficha))}</button></div><p class="consulta" id="fi-error" hidden></p>`;
    }
    dlg.innerHTML = `<div class="ficha-in">${p.foto ? `<div class="foto"><img src="${esc(p.foto)}" alt="${esc(nom(p))}" loading="lazy" decoding="async"></div>` : ''}
      <button class="cerrar" type="button" data-cerrar aria-label="${esc(t('cerrar'))}">×</button>
      <h2 id="ficha-nombre">${estrella(p)}${esc(nom(p))}</h2><div class="precio">${num(precio(p))}${esTaco(p) ? ` <small style="font-weight:400">${esc(t('porUnidad'))}</small>` : ''}</div>
      ${desc(p) ? `<p>${esc(desc(p))}</p>` : ''}${tags.length ? `<p class="prod-meta" style="font-size:14px">${tags.join(' · ')}</p>` : ''}
      <h3>${esc(t('tAlerg'))}</h3>${alerg}${cuerpo}
      <button class="boton sec-b" type="button" data-cerrar>${esc(t('seguir'))}</button></div>`;
    dlg.showModal();
  }
  function refrescaFicha() {
    const dlg = $('#ficha'); if (!ficha) return;
    ficha.opciones = [...dlg.querySelectorAll('.grupo-opc input:checked')].map(i => i.value);
    dlg.querySelectorAll('.grupo-opc').forEach(fs => {
      const g = idx.grupos.get(fs.dataset.grupo); if (g.max === 1) return;
      const n = fs.querySelectorAll('input:checked').length;
      fs.querySelectorAll('input:not(:checked)').forEach(i => i.disabled = n >= g.max);
    });
    const c = $('#fi-cant'), b = $('#fi-anadir');
    if (c) c.textContent = ficha.cantidad;
    if (b) b.textContent = `${t('anadir')} · ${euro(unitario(ficha) * ficha.cantidad)}`;
  }
  function anadirFicha() {
    refrescaFicha();
    const p = idx.prod.get(ficha.producto);
    const falta = p.grupos.map(g => idx.grupos.get(g)).find(g => g && ficha.opciones.filter(o => g.opciones.some(x => x.id === o)).length < g.min);
    if (falta) { const e = $('#fi-error'); e.textContent = `${t('faltaGrupo')}: ${falta.nombre}`; e.hidden = false; $(`[data-grupo="${falta.id}"]`).scrollIntoView({ block: 'center' }); return; }
    ficha.nota = ($('#fi-nota')?.value || '').trim();
    anade({ ...ficha, opciones: [...ficha.opciones] }); $('#ficha').close();
  }
  function rapido(id) {
    const p = idx.prod.get(id);
    if (p.grupos.some(g => (idx.grupos.get(g) || {}).min > 0)) return abrirFicha(id);
    anade({ producto: id, cantidad: 1, opciones: [], nota: '' });
  }

  /* ---------- Alérgenos ---------- */
  function abrirAlerg(refresco) {
    const dlg = $('#dlg-alerg');
    dlg.innerHTML = `<div class="ficha-in"><button class="cerrar" type="button" data-cerrar aria-label="${esc(t('cerrar'))}">×</button>
      <h2 id="alerg-titulo">${esc(t('alergTit'))}</h2><p>${esc(t('alergTxt'))}</p>
      <div class="sel-alerg" role="group" aria-label="${esc(t('alergenos'))}">${ALERG.map(a => `<button type="button" data-a="${esc(a)}" aria-pressed="${F.alerg.has(a)}"><span class="ico">${ICO[a]}</span>${esc(alergNombre(a))}</button>`).join('')}</div>
      <button class="boton" type="button" data-cerrar>${esc(t('alergListo'))}</button>
      <button class="boton sec-b" type="button" data-borrar-alerg>${esc(t('alergBorrar'))}</button></div>`;
    if (!refresco) dlg.showModal();
  }

  /* ---------- Bienvenida (una vez por visita) ---------- */
  const H = {
    es: {
      saludo: h => h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches',
      donde: () => MESA && info ? `Estás en la ${info.mesa}` : SRC === 'ventanilla' ? 'Estás en la ventanilla' : 'Bienvenido a Tomares',
      pasos: () => [
        ['Tacos de uno en uno', 'Mézclalos como quieras. Si vienes a comer, pide 3 o 4. Y si te quedas con hambre, otra ronda.'],
        !puedePedir() ? ['Mira, elige y pide', MESA ? 'Echa un ojo a la carta con calma y, cuando lo tengas, pídeselo al camarero.' : SRC === 'ventanilla' ? 'Echa un ojo a la carta con calma y pide en la ventanilla.' : 'Echa un ojo a la carta con calma y, cuando lo tengas, pídenoslo.']
        : MESA ? ['Pides desde aquí', 'Lo mandas a cocina con un toque y te lo llevamos a la mesa. Pagas cuando quieras, desde el móvil o al camarero.']
             : ['Pides desde aquí', 'Lo mandas a cocina con un toque y te avisamos con tu número para que lo recojas en la ventanilla.'],
        ['Salsas de suave a peligro', 'Cuatro niveles. La Verde mexicana va bajo tu responsabilidad.']
      ],
      carta: 'La carta', exp: 'Así funciona', picTit: '¿Cómo de picante vas hoy?', pic: ['Nada', 'Un poco', 'A tope'],
      picRes: ['Te marcamos lo que no pica.', 'Busca los pimientos burdeos.', 'Valiente. Prueba la Verde mexicana.'],
      alerg: '¿Alguna alergia? Márcala aquí', entrar: () => puedePedir() ? 'Empezar a pedir' : 'Ver la carta', saltar: 'Saltar',
      cinta: ['Tacos de uno en uno', 'Crazy burritos', 'Salsas de suave a peligro', '#LaBabaHastaElSuelo'], ant: 'Anterior', sig: 'Siguiente'
    },
    en: {
      saludo: h => h < 6 ? 'Good evening' : h < 12 ? 'Good morning' : h < 20 ? 'Good afternoon' : 'Good evening',
      donde: () => MESA && info ? `You're at ${info.mesa}` : SRC === 'ventanilla' ? "You're at the pick-up window" : 'Welcome to Tomares',
      pasos: () => [
        ['Tacos, one at a time', 'Mix them however you like. Eating a full meal? Go for 3 or 4. Still hungry? Another round.'],
        !puedePedir() ? ['Browse, choose, order', MESA ? 'Take your time with the menu and order with your server when ready.' : SRC === 'ventanilla' ? 'Take your time with the menu and order at the window.' : 'Take your time with the menu and order when you are ready.']
        : MESA ? ['Order from here', "Send it to the kitchen with one tap and we'll bring it to your table. Pay whenever you like, on your phone or with your server."]
             : ['Order from here', "Send it to the kitchen with one tap and we'll call your number at the pick-up window."],
        ['Salsas from mild to danger', 'Four levels. The Verde mexicana is at your own risk.']
      ],
      carta: 'The menu', exp: 'How it works', picTit: 'How spicy are you feeling?', pic: ['Not at all', 'A little', 'Bring it'],
      picRes: ["We'll highlight what's not spicy.", 'Look for the burgundy chillies.', 'Brave. Try the Verde mexicana.'],
      alerg: 'Any allergies? Tick them here', entrar: () => puedePedir() ? 'Start ordering' : 'See the menu', saltar: 'Skip',
      cinta: ['Tacos one at a time', 'Crazy burritos', 'Salsas from mild to danger', '#LaBabaHastaElSuelo'], ant: 'Previous', sig: 'Next'
    }
  };
  let picHoy = null;
  function bienvenida() {
    const h = H[LANG], el = $('#hola'), hora = +new Intl.DateTimeFormat('es-ES', { hour: 'numeric', hour12: false, timeZone: 'Europe/Madrid' }).format(new Date());
    const cinta = h.cinta.map(x => `<span>${esc(x)}</span>${chile()}`).join('');
    el.innerHTML = `<div class="hola-in">
      <div class="hola-sup"><span class="logo"><b>ÓRALE</b><span>PADRE</span></span><span class="hola-btns"><button type="button" class="idioma" data-hola-lang aria-label="${esc(t('lang'))}">${esc(t('langBtn'))}</button><button type="button" class="hola-saltar" data-hola-fin>${esc(h.saltar)}</button></span></div>
      <p class="hola-saludo">${esc(h.saludo(hora))}.</p>
      <p class="hola-carta">${esc(h.carta)}</p>
      <h1 id="hola-tit" class="hola-tit"><span>Órale</span><span>Padre</span><span>Tacos.</span></h1>
      <p class="hola-donde">${esc(h.donde())}</p>
      <div class="hola-cinta" aria-hidden="true"><div>${cinta}${cinta}</div></div>
      <section class="hola-exp" aria-label="${esc(h.exp)}"><div class="hola-exp-cab"><h2>${esc(h.exp)}</h2>
        <span><button type="button" data-hola-paso="-1" aria-label="${esc(h.ant)}">←</button><button type="button" data-hola-paso="1" aria-label="${esc(h.sig)}">→</button></span></div>
        <div class="hola-pasos" id="hola-pasos" tabindex="0">${h.pasos().map(([a, b], i) => `<article class="hola-paso"><span class="hola-n">${i + 1}/3</span><h3>${esc(a)}</h3><p>${esc(b)}</p></article>`).join('')}</div>
        <div class="hola-puntos" aria-hidden="true">${[0, 1, 2].map(i => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div></section>
      <section class="hola-pic"><h2>${esc(h.picTit)}</h2><div class="hola-pic-btns" role="radiogroup" aria-label="${esc(h.picTit)}">
        ${h.pic.map((x, i) => `<button type="button" role="radio" aria-checked="${picHoy === i}" data-hola-pic="${i}"><span class="hola-chiles">${[0, 1].map(k => chile(k < i ? '' : 'vacio')).join('')}</span>${esc(x)}</button>`).join('')}</div>
        <p class="hola-pic-res" aria-live="polite">${picHoy != null ? esc(h.picRes[picHoy]) : ''}</p></section>
      <button type="button" class="boton hola-entrar" data-hola-fin>${esc(h.entrar())} →</button>
      <button type="button" class="hola-alerg" data-hola-alerg>${esc(h.alerg)}</button></div>`;
    el.hidden = false; document.body.classList.add('con-hola');
    requestAnimationFrame(() => el.classList.add('visible'));
    const pasos = $('#hola-pasos');
    pasos.addEventListener('scroll', () => { const i = Math.round(pasos.scrollLeft / pasos.clientWidth); el.querySelectorAll('.hola-puntos i').forEach((p, k) => p.classList.toggle('on', k === i)); }, { passive: true });
    el.querySelector('.hola-entrar').focus({ preventScroll: true });
  }
  function finHola(luego) {
    const el = $('#hola'); ss('op-carta-hola', 1);
    el.classList.remove('visible'); document.body.classList.remove('con-hola');
    setTimeout(() => { el.hidden = true; el.innerHTML = ''; if (luego) luego(); }, 280);
  }
  $('#hola').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.holaPaso) { const p = $('#hola-pasos'); p.scrollBy({ left: +d.holaPaso * p.clientWidth, behavior: 'smooth' }); }
    else if (d.holaPic) {
      picHoy = +d.holaPic; F.sinPicante = picHoy === 0;
      $('#hola').querySelectorAll('[data-hola-pic]').forEach(x => x.setAttribute('aria-checked', +x.dataset.holaPic === picHoy));
      $('#hola .hola-pic-res').textContent = H[LANG].picRes[picHoy];
      b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
    }
    else if (d.holaLang !== undefined) { LANG = LANG === 'es' ? 'en' : 'es'; ls('op-carta-lang', LANG); pintar(); bienvenida(); }
    else if (d.holaAlerg !== undefined) finHola(() => abrirAlerg());
    else if (d.holaFin !== undefined) finHola(() => { pintarFiltros(); aplicarFiltros(); if (picHoy === 2) toast(H[LANG].picRes[2]); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#hola').hidden) finHola(() => { pintarFiltros(); aplicarFiltros(); }); });
  $('#cab-modo').addEventListener('click', () => bienvenida());

  /* ---------- Aviso flotante ---------- */
  let tT;
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-avisar]'); if (!b || !MESA) return;
    b.disabled = true;
    try { await api.avisarMesa(LOCAL, MESA.m, MESA.k, b.dataset.avisar); toast(t('avisado')); }
    catch (ex) { toast(mensajeError(ex)); }
    setTimeout(() => { b.disabled = false; }, 30000);
  });
  function toast(txt, href, enlace) {
    const el = $('#toast');
    el.innerHTML = esc(txt) + (href ? ` <a href="${esc(href)}">${esc(enlace)}</a>` : '');
    el.hidden = false; clearTimeout(tT); tT = setTimeout(() => el.hidden = true, href ? 12000 : 2200);
  }

  /* ---------- Pestaña activa ---------- */
  let obs;
  function espiar() {
    obs?.disconnect();
    const tabs = $('#tabs');
    obs = new IntersectionObserver(es => {
      for (const e of es) if (e.isIntersecting) {
        const id = e.target.id.slice(2);
        tabs.querySelectorAll('a').forEach(a => {
          if (a.dataset.s === id) { a.setAttribute('aria-current', 'true'); tabs.scrollTo({ left: a.offsetLeft - 20, behavior: 'smooth' }); }
          else a.removeAttribute('aria-current');
        });
      }
    }, { rootMargin: '-160px 0px -55% 0px' });
    document.querySelectorAll('.sec').forEach(s => obs.observe(s));
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest('button, a'); if (!b) return;
    const d = b.dataset;
    if (d.menos) { const r = estadoTaco(d.menos); ponTaco(d.menos, r.n - 1, r.c); }
    else if (d.mas) { const r = estadoTaco(d.mas); ponTaco(d.mas, r.n + 1, r.c); if (!r.n) toast(t('anadido')(nom(idx.prod.get(d.mas)))); }
    else if (d.c) { const r = estadoTaco(d.c); ponTaco(d.c, r.n, !r.c); }
    else if (d.rapido) rapido(d.rapido);
    else if (d.ficha) abrirFicha(d.ficha);
    else if (d.fmenos !== undefined) { ficha.cantidad = Math.max(1, ficha.cantidad - 1); refrescaFicha(); }
    else if (d.fmas !== undefined) { ficha.cantidad = Math.min(20, ficha.cantidad + 1); refrescaFicha(); }
    else if (d.fanadir !== undefined) anadirFicha();
    else if (d.abrirPedido !== undefined) abrirPedido();
    else if (d.lmas || d.lmenos) {
      const i = +(d.lmas || d.lmenos), l = pedido[i]; l.cantidad += d.lmas ? 1 : -1;
      if (l.cantidad < 1) pedido.splice(i, 1);
      guarda(); refrescaFila(l.producto); pintarBarra();
    }
    else if (d.cerrar !== undefined) b.closest('dialog').close();
    else if (d.a) { F.alerg.has(d.a) ? F.alerg.delete(d.a) : F.alerg.add(d.a); b.setAttribute('aria-pressed', F.alerg.has(d.a)); pintarFiltros(); aplicarFiltros(); }
    else if (d.borrarAlerg !== undefined) { F.alerg.clear(); abrirAlerg(true); pintarFiltros(); aplicarFiltros(); }
    else if (d.f === 'alerg') abrirAlerg();
    else if (d.f) { F[d.f] = !F[d.f]; b.setAttribute('aria-pressed', F[d.f]); aplicarFiltros(); }
    else if (b.id === 'idioma') { LANG = LANG === 'es' ? 'en' : 'es'; ls('op-carta-lang', LANG); const y = scrollY; pintar(); scrollTo(0, y); }
  });
  document.addEventListener('change', e => { if (e.target.closest('#ficha .grupo-opc')) { $('#fi-error') && ($('#fi-error').hidden = true); refrescaFicha(); } });
  document.addEventListener('submit', e => { if (e.target.id === 'f-pedido') enviar(e); });
  document.querySelectorAll('dialog').forEach(dl => dl.addEventListener('click', e => { if (e.target === dl) dl.close(); }));
  document.addEventListener('visibilitychange', async () => { if (!document.hidden && idx) { try { agotados = await api.agotados(LOCAL); marcarAgotados(); } catch (_) {} } });

  cargar();
})();
