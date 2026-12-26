// Fans Of · web · el ASISTENTE CrazyBunny de la portada (tarea 659): el dron aparcado junto a ENTRAR; al tocarlo baja, enciende el haz
// y CrazyBunny (holograma) saluda según la hora, cuenta curiosidades ciertas, recomienda un juego, te guía por la web y esconde 30 secretos.
// Cero servidor: lo suyo se guarda en este navegador (localStorage 'fansof-asistente'). Voz del dispositivo (speechSynthesis) que se puede apagar.
// Sale para todos en la portada (Daniel, 06-12). Reglas: reglas.js · pantalla: escena.js · textos: frases.js.
'use strict';
const ASISTENTE = (() => {
  const R = ASISTENTE_REGLAS, F = ASISTENTE_FRASES, E = ASISTENTE_ESCENA, G = ASISTENTE_GUIAS;
  const GUARDADO = 'fansof-asistente', BILINGUE = 'fansof-asistente-bilingue', DORMIR_MS = 30000, CHARLA_MS = 45000;
  const t = (s, d) => (typeof IDIOMA !== 'undefined' && IDIOMA.tr ? IDIOMA.tr(s, d) : s.replace(/\{(\w+)\}/g, (m, k) => (d && k in d ? d[k] : m)));
  const azar = lista => lista[Math.floor(Math.random() * lista.length)];
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const ingles = () => typeof NUCLEO !== 'undefined' && NUCLEO.idioma === 'en';
  let estado = R.limpia(null), vistas = [], sabidas = 0, juegosSeguidos = 0, tiempos = [], toquesDron = [], teclas = [], bocados = 0;
  let abiertoEn = 0, plantones = 0, dormido = false, relojSueño = null, relojCharla = null, ocupado = false, vez = 0;   // vez: cuántas veces se ha abierto (una guía de otra vez se para)

  // ---------- guardar (solo este navegador) ----------
  function lee() { try { estado = R.limpia(JSON.parse(localStorage.getItem(GUARDADO) || 'null')); } catch (e) { estado = R.limpia(null); } }
  function guarda() {
    try { localStorage.setItem(GUARDADO, JSON.stringify(estado)); }
    catch (e) { console.warn('Asistente: este navegador no deja guardar; los secretos valen hasta recargar.', e); }
  }

  // ---------- la voz del dispositivo ----------
  const hayVoz = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  function habla(texto) {
    if (!hayVoz() || !estado.voz) return;
    const lang = ingles() ? 'en' : 'es', u = new SpeechSynthesisUtterance(texto.replace(/[«»]/g, ''));
    const v = speechSynthesis.getVoices().find(x => x.lang === (lang === 'es' ? 'es-ES' : 'en-GB')) || speechSynthesis.getVoices().find(x => x.lang.startsWith(lang));
    if (v) u.voice = v;
    u.lang = v ? v.lang : lang; u.rate = 1.08; u.pitch = 1.5;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  function cambiaVoz() { estado.voz = !estado.voz; guarda(); E.voz(estado.voz); if (!estado.voz && hayVoz()) speechSynthesis.cancel(); }
  /** Lo dice en el panel (y en voz alta): el texto ya traducido. */
  function di(texto) { despierta(); habla(texto); return E.enLaEsquina() ? E.bocadillo(texto) : E.di(texto); }

  // ---------- los juegos de la página (para contar y recomendar) ----------
  // las mismas que cuenta la biblioteca (biblioteca/portada-catalogo.js, leerJuegos): sin las del Archivo ni las escondidas
  const juegos = () => [...document.querySelectorAll('section.game')].filter(s => s.dataset.tipo !== 'Archivo' && !s.hidden && s.querySelector('a.play'));
  function contador() { E.contador(t(F.ROTULOS.contador, { n: estado.secretos.length, total: R.TOTAL })); }

  // ---------- secretos ----------
  function secreto(id) {
    const r = R.descubre(estado, id);
    if (!r.nuevos.length) return null;
    estado = r.estado; guarda(); contador(); E.chispas();
    if (r.nuevos.includes('coleccionista')) E.dorado(true);
    if (r.nuevos.includes('maestro')) E.clase('cb-maestro');
    const datos = F.SECRETOS.find(s => s.id === id);
    return t(F.SECRETO, { nombre: t(datos.nombre) });
  }
  /** Dice la frase de un secreto y, si es nuevo, que lo has encontrado. */
  function cuentaSecreto(id, n) {
    const s = F.SECRETOS.find(x => x.id === id), frase = t(ingles() && s.fraseEn ? s.fraseEn : s.frase, { n });
    const nuevo = secreto(id);
    return di(nuevo ? frase + ' ' + nuevo : frase);
  }

  // ---------- abrir y cerrar ----------
  function hoy() {
    const d = new Date(), dos = n => String(n).padStart(2, '0');
    return { dia: `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`, hora: d.getHours(), mes: d.getMonth() + 1, d: d.getDate() };
  }
  async function abre() {
    if (ocupado || E.abierto()) return;
    ocupado = true;
    const h = hoy(), r = R.abre(estado, h.dia);
    estado = r.estado; guarda(); abiertoEn = Date.now(); vez++;
    E.cara('loco', 'risa'); E.voz(estado.voz); contador();
    await E.despega(); await E.vuela(E.enMedio(), 1050); await E.proyecta(true); E.panel(true);
    ocupado = false;
    await saluda(h, r);
    menu();
  }
  async function saluda(h, r) {
    const fiesta = R.fiesta(h.mes, h.d);
    if (fiesta) E.clase('cb-fiesta-' + fiesta);
    const toca = R.alAbrir({ hora: h.hora, fiesta, secretos: estado.secretos, deVisita: r.secretos });
    toca.apunta.forEach(secreto);
    if (toca.dice === 'bug') E.clase('cb-fallo', 1600);
    if (toca.dice === fiesta && fiesta) FIESTAS[fiesta]();
    if (toca.dice) return cuentaSecreto(toca.dice);
    const hola = r.volvio && Math.random() < 0.5 ? F.VUELVES : azar(F.SALUDOS[R.franja(h.hora)]);
    return di(t(hola) + ' ' + t(F.PRESENTA));
  }
  const FIESTAS = {
    halloween: () => {}, navidad: () => {}, inocentes: () => {},
    anonuevo: () => E.lluvia(ASISTENTE_DIBUJO.zanahoria, 30),
    sanvalentin: () => E.lluvia(ASISTENTE_DIBUJO.corazon, 30),
  };
  async function cierra() {
    if (ocupado || !E.abierto()) return;
    ocupado = true; clearTimeout(relojSueño); clearTimeout(relojCharla); E.senala(null); E.guiando(false); E.callaBocadillo(); E.esquina(false);
    if (estado.esquina) { estado.esquina = false; guarda(); }   // cerrado del todo: la próxima vez no vuelve solo a la esquina
    const c = R.cierre(plantones, Date.now() - abiertoEn); plantones = c.plantones;
    if (c.secreto) { E.cara('triste', 'triste'); await cuentaSecreto(c.secreto); await espera(1600); }
    else { const adios = t(azar(F.DESPEDIDAS)); habla(adios); E.di(adios); await espera(700); }
    E.panel(false); await E.proyecta(false); await E.aterriza();
    E.clase('cb-mareo', 0); E.clase('cb-duerme', 0); dormido = false; ocupado = false;
  }

  // ---------- el menú y lo que pide ----------
  function menu() {
    E.botones([{ texto: t(F.BOTONES.algo), fn: curiosidad }, { texto: t(F.BOTONES.juego), fn: recomienda }, { texto: t(F.BOTONES.ayuda), clase: 'cb-azul', fn: ayudas },
      { texto: t(F.BOTONES.esquina), clase: 'cb-verde', fn: aEsquina }]);
  }
  function unaCuriosidad() {
    const lista = R.curiosidades(F.CURIOSIDADES, F.CURIOSIDADES_ALFA, typeof NUCLEO !== 'undefined' && NUCLEO.alfa);
    const r = R.siguiente(lista.length, vistas, Math.random()); vistas = r.vistos;
    const c = lista[r.i];
    return typeof c === 'string' ? t(c) : t(c.t, { n: juegos().length });
  }
  function curiosidad() {
    juegosSeguidos = 0;
    const texto = unaCuriosidad();
    if (++sabidas === 10) return di(texto).then(() => espera(900)).then(() => cuentaSecreto('sabio'));
    return di(texto);
  }
  async function recomienda() {
    const lista = juegos();
    if (!lista.length) return di(t(F.SIN_JUEGOS));
    let j = azar(lista);
    if (++juegosSeguidos === 5) { j = await ruleta(lista); await cuentaSecreto('indeciso'); await espera(700); }
    const nombre = j.querySelector('h2').textContent.trim(), frase = (j.querySelector('p').textContent.split(/(?<=[.!?])\s/)[0] || '').trim();
    E.botones([{ texto: t(F.BOTONES.jugar), clase: 'cb-verde', href: j.querySelector('a.play').href }, { texto: t(F.BOTONES.juego), fn: recomienda },
      { texto: t(F.BOTONES.volver), clase: 'cb-azul', fn: () => { menu(); di(t(F.AYUDA)); } }]);
    return di(t(F.JUEGO, { juego: nombre, texto: frase }));
  }
  async function ruleta(lista) {
    let j = lista[0];
    for (let i = 0; i < 12; i++) { j = azar(lista); E.di(j.querySelector('h2').textContent.trim()); await espera(90 + i * 12); }
    return j;
  }
  function ayudas() {
    E.botones([...G.map(g => ({ texto: t(g.titulo), fn: () => guia(g) })), { texto: t(F.BOTONES.volver), clase: 'cb-azul', fn: () => { menu(); di(t(F.AYUDA)); } }]);
    return di(t(F.AYUDA));
  }

  // ---------- las guías: el dron lleva a CrazyBunny hasta cada sitio ----------
  const visible = n => { const r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(n).visibility !== 'hidden'; };
  const busca = donde => donde.map(s => document.querySelector(s)).find(n => n && visible(n)) || null;
  async function guia(g) {
    const esta = vez, sigue = () => vez === esta && E.abierto();   // cerrar (o cerrar y volver a abrir) para la guía
    E.guiando(true);
    let hecha = true;
    for (let i = 0; i < g.pasos.length; i++) {
      const paso = g.pasos[i];
      if (paso.donde.includes('#biblioteca')) document.dispatchEvent(new Event('portada:abrir'));   // la portada corta la tiene plegada
      const n = busca(paso.donde);
      if (!n) { hecha = false; await di(t(F.NO_ESTA)); break; }
      if (!n.closest('nav')) { n.scrollIntoView({ block: 'center', behavior: 'smooth' }); await espera(650); }
      if (!sigue()) return;
      E.senala(null); await E.vuela(E.junto(n.getBoundingClientRect()), 900);
      if (!sigue()) return;
      E.senala(n.getBoundingClientRect());
      const ultimo = i === g.pasos.length - 1;
      await new Promise(listo => { E.botones([{ texto: t(ultimo ? F.BOTONES.fin : F.BOTONES.siguiente), clase: 'cb-verde', fn: listo }]); di(t(paso.texto)); });
      if (!sigue()) return;
    }
    E.senala(null); E.guiando(false); await E.vuela(E.enMedio(), 900);
    if (!sigue()) return;
    menu();
    if (!hecha) return di(t(F.AYUDA));
    const r = R.guiaHecha(estado, g.id); estado = r.estado; guarda();
    if (r.secreto && !estado.secretos.includes(r.secreto)) return cuentaSecreto(r.secreto);
    return di(t(F.AYUDA));
  }

  // ---------- tocar a CrazyBunny y al dron ----------
  const PARTES = {
    zanahoria: () => { E.cara(null, 'masca'); setTimeout(() => E.cara(null, 'risa'), 700); if (++bocados === 3) { bocados = 0; return cuentaSecreto('mordisco'); } return di(t(F.NAM)); },
    corona: () => cuentaSecreto('corona'),
    oreja: () => { E.clase('cb-meneo', 1000); return cuentaSecreto('oreja'); },
  };
  // ---------- la esquina: pequeño abajo a la derecha, cuenta algo de vez en cuando; al tocarle vuelve el menú ----------
  async function aEsquina() {
    if (ocupado) return;
    ocupado = true; E.panel(false); E.esquina(true); await E.vuela(E.enEsquina(), 900);
    estado.esquina = true; guarda(); ocupado = false;
    di(t(F.ESQUINA)); charla();
  }
  /** Al entrar en la página, si lo dejaste en la esquina, vuelve directo allí. */
  async function vuelveAEsquina() {
    if (ocupado || E.abierto()) return;
    ocupado = true; E.cara('loco', 'risa'); E.voz(estado.voz); contador(); E.esquina(true);
    await E.despega(); await E.vuela(E.enEsquina(), 1050); await E.proyecta(true);
    ocupado = false; di(t(F.ESQUINA_HOLA)); charla();
  }
  async function salEsquina() {
    if (ocupado) return;
    ocupado = true; clearTimeout(relojCharla); E.callaBocadillo(); E.esquina(false);
    estado.esquina = false; guarda(); E.panel(true); await E.vuela(E.enMedio(), 900);
    ocupado = false; menu(); di(t(F.AYUDA));
  }
  function charla() {
    clearTimeout(relojCharla);
    relojCharla = setTimeout(() => { if (!E.enLaEsquina()) return; if (!ocupado) di(unaCuriosidad()); charla(); }, CHARLA_MS);
  }
  function tocaConejo(parte, largo) {
    if (E.enLaEsquina()) return largo ? null : salEsquina();
    if (dormido) { despierta(); return cuentaSecreto('dormido'); }
    despierta();
    if (largo) return parte === 'barriga' ? cosquillas() : null;
    if (PARTES[parte]) return PARTES[parte]();
    const r = R.toque(tiempos, Date.now()); tiempos = r.tiempos;
    const s = R.secretoDeToques(r.seguidos);
    if (s === 'mareo') { E.clase('cb-mareo', 3000); return cuentaSecreto('mareo'); }
    if (s === 'caos') { E.clase('cb-mareo', 0); E.grito(t('¡CAOS!')); E.lluvia(ASISTENTE_DIBUJO.zanahoria); return cuentaSecreto('caos'); }
    if (r.seguidos > 1) return null;
    E.clase('cb-salta', 460);
    return di(t(azar(F.TOQUES)));
  }
  function cosquillas() { E.clase('cb-risa', 1600); E.cara('cerrados', 'risa'); setTimeout(() => E.cara('loco'), 1600); return cuentaSecreto('cosquillas'); }
  function tocaDron(largo) {
    despierta();
    if (largo) { E.flash(); return cuentaSecreto('foto'); }
    const r = R.toque(toquesDron, Date.now()); toquesDron = r.tiempos;
    if (r.seguidos === 3) { E.escaner(); return cuentaSecreto('escaneo', juegos().length); }
    return null;
  }

  // ---------- dormirse, agitar, teclas, el fondo de la página, cambiar de idioma ----------
  function despierta() {
    if (dormido) { dormido = false; E.clase('cb-duerme', 0); E.cara('loco', 'risa'); }
    clearTimeout(relojSueño);
    relojSueño = setTimeout(() => { if (!E.abierto() || ocupado || E.enLaEsquina()) return; dormido = true; E.clase('cb-duerme'); E.cara('cerrados', 'base'); E.di(t('Zzz…')); }, DORMIR_MS);
  }
  let ultimaSacudida = 0;
  function alAgitar(ev) {
    const a = ev.acceleration || {}, fuerza = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (!E.abierto() || fuerza < 22 || Date.now() - ultimaSacudida < 3000) return;
    ultimaSacudida = Date.now(); E.clase('cb-fallo', 1500); cuentaSecreto('agitar');
  }
  const EFECTO_TECLA = { retro: () => E.clase('cb-retro', 6000), microblizz: () => E.clase('cb-rabia', 2600), zanahoria: () => E.gigante(), lola: () => {} };
  function alTecla(ev) {
    if (!E.abierto() || /input|textarea|select/i.test((ev.target && ev.target.tagName) || '')) return;
    const r = R.tecla(teclas, ev.key); teclas = r.teclas;
    if (r.secreto) { EFECTO_TECLA[r.secreto](); cuentaSecreto(r.secreto); }
  }
  function alBajar() {
    if (E.abierto() || estado.secretos.includes('fondo')) return;
    if (scrollY + innerHeight < document.documentElement.scrollHeight - 4) return;
    const s = F.SECRETOS.find(x => x.id === 'fondo'), nuevo = secreto('fondo');
    E.nota(t(s.frase) + (nuevo ? ' ' + nuevo : ''));
  }
  // cambiar de verdad de idioma con él abierto (la página se recarga): se apunta para dar el secreto al volver
  function alIdioma(ev) {
    const a = E.abierto() && ev.target.closest('[data-idioma]');
    if (!a || !a.dataset.idioma || a.dataset.idioma === (NUCLEO.idioma || 'es')) return;
    try { sessionStorage.setItem(BILINGUE, '1'); }
    catch (e) { console.warn('Asistente: sin sessionStorage no se puede dar el secreto «bilingüe».', e); }
  }
  function vieneDeOtroIdioma() {
    let de = false;
    try { de = sessionStorage.getItem(BILINGUE) === '1'; sessionStorage.removeItem(BILINGUE); }
    catch (e) { console.warn('Asistente: sin sessionStorage no se puede dar el secreto «bilingüe».', e); return; }
    if (!de) return;
    const s = F.SECRETOS.find(x => x.id === 'bilingue'), nuevo = secreto('bilingue');
    E.nota(t(ingles() ? s.fraseEn : s.frase) + (nuevo ? ' ' + nuevo : ''));
  }

  /** Arranca en la portada. base: la carpeta asistente/ ('asistente/'). */
  function arranca(base = 'asistente/') {
    lee();
    if (!E.monta(base, { hangar: abre, cerrar: cierra, voz: cambiaVoz, conejo: tocaConejo, dron: tocaDron })) return false;
    if (estado.secretos.includes('coleccionista')) E.dorado(true);
    if (estado.secretos.includes('maestro')) E.clase('cb-maestro');
    addEventListener('devicemotion', alAgitar);
    addEventListener('keydown', alTecla);
    addEventListener('scroll', alBajar, { passive: true });
    document.addEventListener('click', alIdioma, true);
    addEventListener('keydown', ev => { if (ev.key === 'Escape') cierra(); });
    setTimeout(vieneDeOtroIdioma, 1200);
    if (estado.esquina) setTimeout(vuelveAEsquina, 1500);
    addEventListener('resize', () => { if (E.enLaEsquina() && !ocupado) E.vuela(E.enEsquina(), 0); });
    return true;
  }
  return { arranca, abre, cierra };
})();
