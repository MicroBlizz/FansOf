// Fans Of · paquete games/pop/paquetes/juego-12.js (construir, ADR 276): 36 archivos; la tabla de líneas va en games/pop/paquetes/juego-12.js.lineas.json
// Fans of Pop · RAID, la VENTANA DEL PREMIO de la burbuja sorpresa (adaptador de pantalla, tarea 626; boceto elegido por Pepins el 05-12-2026):
// marco arcoíris, la burbuja sorpresa arriba, una ruleta de ~1,3 s que pasa por los premios y para en el ganado, el premio en grande y «¡Bien!».
// · premio(indice, x, y): la llama el cobro (sorpresa-cobro.js) cuando el premio ya está pagado. Si llegan varias seguidas van EN COLA, una
//   ventana tras otra; si hay otra ventana delante o no se está en la raid (o el camino), espera a que haya sitio (como el premio de la raid).
// · Con «Ahorro de batería» la ruleta cambia la mitad de veces (cada 180 ms en vez de 90). Mientras haya ventana abierta o en cola, ocupada() es cierto: el consejo de Lola (raidSorpresa) lo pide consejos.js desde el bucle de pantalla.js, al cerrarse.
// · ocupada(): ¿hay una ventana abierta o más en la cola?
// · Sin DOM, para los tests: creaCola(), ruleta(indice, total, pasos) y texto(premio, tr).
// Lee de Pop: PP_CFG, PP_PANT, PP_CARAS, PP_AHORRO, PP_RAID_CERCA_TIPOS, PP_RAID_CAMINO, ppAbre, ppCierra, ppBoton, ppIcono, ppPintaCaraVariada, $pp, play, tr.
'use strict';
const PP_RAID_SORPRESA_VISTA = (() => {
  const RULETA_MS = 1300, PASO_MS = 90, HUECO_MS = 600, HUECOS = 300;
  const SITIOS = Object.freeze(['raid', 'mapa', 'titulo']);
  // la cola de premios por enseñar: mete los nuevos; siguiente() da el primero si no hay ninguno abierto (y lo marca abierto); cierra() lo suelta
  function creaCola() {
    const q = [];
    let abierta = false;
    return {
      mete: p => { q.push(p); },
      siguiente() { if (abierta || !q.length) return null; abierta = true; return q.shift(); },
      cierra() { abierta = false; },
      get abierta() { return abierta; }, get quedan() { return q.length; },
    };
  }
  // los índices que enseña la ruleta, uno por paso: van dando la vuelta por los premios y el último es el ganado
  function ruleta(indice, total, pasos) {
    return Array.from({ length: Math.max(1, pasos) }, (_, k) => (((indice - (pasos - 1 - k)) % total) + total) % total);
  }
  // cómo se dice cada premio: [una, varias]
  const TEXTOS = Object.freeze({
    monedas: ['{n} monedas', '{n} monedas'], toques: ['+{n} toques', '+{n} toques'], bomba: ['1 bomba', '{n} bombas'],
    martillo: ['1 martillo', '{n} martillos'], superbomba: ['1 superbomba', '{n} superbombas'], perlas: ['1 perla', '{n} perlas'],
    pegatina: ['Pegatina «Arcoíris de la raid»', 'Pegatina «Arcoíris de la raid»'],
  });
  function texto(p, tr) {
    const t = TEXTOS[p.tipo];
    return t ? tr(t[p.n === 1 ? 0 : 1], { n: p.n }) : '';
  }
  const ICONOS = Object.freeze({ monedas: 'i-moneda', perlas: 'i-perla', toques: 'i-mano', bomba: 'i-bomba', martillo: 'i-martillo', superbomba: 'i-superbomba' });

  /* ---------- la ventana ---------- */
  const cola = creaCola();
  let esperando = false;
  // ¿sigue a la vista la ventana del premio? (otra ventana puede haberla tapado: ppAbre reutiliza la misma tarjeta)
  const aLaVista = () => !$pp('#pp-modal').hidden && $pp('#pp-tarjeta').classList.contains('pp-raid-sorpresa');
  const premios = () => PP_CFG.raid.reglas2.sorpresa.premios;
  // la burbuja sorpresa de arriba, con el dibujo de cerca (cerca-tipos.js)
  function burbuja(lado) {
    const cv = document.createElement('canvas'), px = 2;
    cv.width = cv.height = lado * px; cv.style.width = cv.style.height = lado + 'px';
    const c = cv.getContext('2d'), T = PP_RAID_CERCA_TIPOS;
    c.scale(px, px);
    T.pinta(c, lado, T.SORPRESA, (cc, cx, cy, r) => ppPintaCaraVariada(cc, cx, cy, r, PP_CARAS.despierta[1], 1, 0, 1), () => {});
    return cv;
  }
  function gira(caja, p, alAcabar) {
    const paso = PASO_MS * PP_AHORRO.pasoParticulas(), lista = ruleta(p.indice, premios().length, Math.round(RULETA_MS / paso));
    let k = 0;
    const tic = setInterval(() => {
      if (!aLaVista()) { clearInterval(tic); return; }
      if (k < lista.length) { caja.textContent = texto(premios()[lista[k++]], tr); play('select'); return; }
      clearInterval(tic);
      alAcabar();
    }, paso);
  }
  function ventana(p) {
    const pr = premios()[p.indice];
    const t = ppAbre(`<div class="pp-raid-sorpresa-dib"></div><div class="pp-raid-sorpresa-ruleta">…</div><div class="pp-raid-sorpresa-premio"></div>`);
    t.classList.add('pp-raid-sorpresa');
    t.querySelector('.pp-raid-sorpresa-dib').appendChild(burbuja(84));
    const caja = t.querySelector('.pp-raid-sorpresa-ruleta'), grande = t.querySelector('.pp-raid-sorpresa-premio');
    t.appendChild(ppBoton(tr('¡Bien!'), 'pp-btn', () => { ppCierra(); cola.cierra(); intenta(); }));
    gira(caja, p, () => {
      caja.textContent = tr('¡Te ha tocado!');
      grande.innerHTML = (ICONOS[pr.tipo] ? ppIcono(ICONOS[pr.tipo], 40) : '') + `<span>${texto(pr, tr)}</span>`;
      play('ppPremio');
    });
  }
  // enseña el siguiente de la cola cuando haya sitio (sin otra ventana delante y en la raid o el camino); si tarda demasiado, se deja
  function intenta(quedan = HUECOS) {
    if (cola.abierta && !aLaVista()) cola.cierra();   // la taparon sin pulsar «¡Bien!»: no se queda la cola parada
    if (cola.abierta || !cola.quedan) return;
    if ($pp('#pp-modal').hidden && SITIOS.includes(PP_PANT.actual)) { ventana(cola.siguiente()); return; }
    if (esperando || quedan <= 0) return;
    esperando = true;
    setTimeout(() => { esperando = false; intenta(quedan - 1); }, HUECO_MS);
  }
  function premio(indice, x, y) {
    if (!premios()[indice]) return;
    cola.mete({ indice, x, y });
    intenta();
  }
  const ocupada = () => cola.abierta || cola.quedan > 0;
  return Object.freeze({ premio, ocupada, creaCola, ruleta, texto });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SORPRESA_VISTA;

;
// Fans of Pop · RAID, lo que pasa en la pantalla (adaptador de pantalla, tarea 448, nodo n4): qué se ve, suena y se dice con cada suceso de la raid
// abierta `r` (la crea js/modos/raid/adaptadores/pantalla.js): un toque tuyo (reventar «con zumo»: aro, chispas, plop que sube con la racha, vibración,
// +N y temblor), las burbujas que revientan OTROS (aro azul y plop bajito), los COFRES (bailan hasta que el servidor confirma que la burbuja fue
// tuya; entonces lluvia de monedas y se pagan, una sola vez: SAVE.raid), las burbujas DOBLES (el primer pop las deja tocadas), los golpes al JEFE CEO, quedarse sin toques, subir de escalón de premio y
// los cambios de humor del CEO; al terminar la raid avisa a PP_RAID_PREMIO, que cobra el premio. Lee de Pop: SAVE, ppGuarda, ppPlop, ppBoing, ppArpegio, ppVibra, PP_CHISPAS, tr,
// y PP_RAID_ANUNCIO_COLA (al avisar de «sin red»).
'use strict';
const PP_RAID_SUCESOS = (() => {
  const CRUZ = Object.freeze([[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]);
  const TOPE_AJENAS = 40;
  const centro = (r, x, y) => PP_RAID_CAMARA.aPantalla(r.cam, r.vista(), x + 0.5, y + 0.5);

  // lo que ya se ha contado de CADA raid (por su firma; se guardan las 4 últimas): objetos descontados del inventario (js/raid/adaptadores/
  // usa-objetos.js) y el escalón ya pagado en puntos del Pase. Por firma, para que ir y volver entre la raid de prueba y la de la semana no
  // vuelva a descontar ni a pagar nada
  // y si su premio final ya se cobró en este móvil (`cobrado`, js/modos/raid/adaptadores/premio.js). Al pasar de 4 se olvida primero una de prueba
  function cuentaDe(firma) {
    const C = SAVE.raidCuentas || (SAVE.raidCuentas = {});
    if (!C[firma]) {
      C[firma] = { gastados: PP_RAID_OBJETOS.cero(), pase: 0, cobrado: false };
      for (let v = Object.keys(C); v.length > 4; v = Object.keys(C)) delete C[v.find(f => f !== firma && f.startsWith('prueba:')) || v[0]];
    }
    // un tipo que la cuenta no trae (una guardada antes de la superbomba) cuenta 0: sin esto, lo descontado sale NaN y vacía el inventario
    const g = C[firma].gastados;
    for (const k of PP_RAID_OBJETOS.TIPOS) g[k] = g[k] || 0;
    return C[firma];
  }
  const cuenta = r => cuentaDe(r.firma);
  /* ---------- la superbomba como premio (tarea 460; reglas en js/modos/raid/dominio/premios.js) ---------- */
  // lo ya dado de esta raid (`c` = su cuenta): los escalones y rachas de PP_CFG.raid.superbomba, para no darlos dos veces; las cuentas guardadas antes no lo traen
  const dadas = c => c.superbomba || (c.superbomba = { escalones: [], rachas: [] });
  // 1 superbomba al inventario con su aviso en la raid; `texto` dice por qué (con su {n} si lleva; se pasa por tr() aquí)
  function daSuperbomba(r, texto, datos) {
    ppDaPremio({ ayudas: { superbomba: 1 } });
    if (!r.abierta()) return;
    r.fx.flota(tr(texto, datos), 270, r.vista().y + 200, '#ffb12a', 40);
    play('ppPremio');
  }
  // una superbomba por cada hito nuevo de `lista` (los escalones de burbujas o las rachas), apuntándolos en `dadasLista`
  function daPorHitos(r, lista, dadasLista, texto) {
    for (const h of lista) { dadasLista.push(h); daSuperbomba(r, texto, { n: h }); }
  }
  const rachaSuperbomba = (r, n) => { const d = dadas(cuenta(r)).rachas; daPorHitos(r, PP_RAID_PREMIOS.rachasSuperbomba(n, d, PP_CFG.raid.superbomba), d, '¡Racha {n}: una superbomba!'); };
  // ¿está ya cobrado en este móvil el premio de esa raid? (sin apuntar nada)
  const cobrada = firma => !!(SAVE.raidCuentas && SAVE.raidCuentas[firma] && SAVE.raidCuentas[firma].cobrado);
  /* ---------- los cofres ---------- */
  // la libreta de cofres cobrados de ESTA raid (otra raid, o la de prueba rehecha, empieza de cero)
  function libreta(r) {
    if (!SAVE.raid || SAVE.raid.firma !== r.firma) SAVE.raid = { firma: r.firma, cofres: [] };
    return SAVE.raid.cofres;
  }
  // la libreta de sorpresas cobradas de esta raid (tarea 626, adaptadores/sorpresa-cobro.js): en su cuenta por firma, que no se borra al cambiar de raid
  const libretaSorpresas = r => { const c = cuenta(r); return c.sorpresas || (c.sorpresas = []); };
  const hayGanadas = r => !!r.firma && libretaSorpresas(r).length > 0;   // ¿has ganado alguna sorpresa en esta raid?
  const claveCofre = (x, y) => y * 512 + x;
  const esCofre = (r, x, y) => !!r.cofres && PP_RAID_COFRES.hayCofre(r.cofres, x, y, 512) && !libreta(r).includes(claveCofre(x, y));
  // el servidor confirma que la burbuja del cofre fue tuya: se paga y llueven monedas
  function pagaCofre(r, x, y) {
    if (!esCofre(r, x, y)) return;
    const monedas = PP_RAID_COFRES.monedasEn(r.cofres, x, y, 512);
    libreta(r).push(claveCofre(x, y));
    SAVE.monedas += monedas;
    if (PP_RAID_PREMIOS.cofreDaSuperbomba(r.cofreIdx.get(claveCofre(x, y)), PP_CFG.raid.superbomba)) daSuperbomba(r, '¡El cofre trae una superbomba!');   // 1 de cada 8 cofres
    const tk = ppFeriaSuma(PP_CFG.raid.juego.ticketsCofre);   // y tickets de la Feria del finde, si está abierta (js/comun/feria/feria-pantalla.js)
    ppGuarda();
    if (!r.abierta()) return;
    const [px, py] = centro(r, x, y);
    r.fx.lluvia(px, py, r.vista(), 46);
    r.fx.flota(tr('+{n} monedas', { n: monedas }), 270, Math.max(r.vista().y + 90, py - 50), '#ffe36e', 44);
    if (tk) r.fx.flota(tk.n === 1 ? tr('+1 ticket de la Feria') : tr('+{n} tickets de la Feria', { n: tk.n }), 270, Math.max(r.vista().y + 140, py), '#ffd64a', 32);
    r.fx.tiembla(0.5);
    ppArpegio(0, 6, 0.07, 0.12); ppVibra(40);
    r.voces.chat('cofre'); r.voces.ceo('cofre', true);
  }
  // se paga por lo que confirma el servidor, esté o no el cofre aún bailando en pantalla (la respuesta puede tardar)
  function propias(r, lista) { for (const [x, y] of lista) { r.fx.cofreQuita(x, y); pagaCofre(r, x, y); } }

  // el servidor confirma las sorpresas que ganaste: se cobran una vez (adaptadores/sorpresa-cobro.js)
  function sorpresas(r, lista) { if (r.firma) PP_RAID_SORPRESA_COBRO.cobra(lista, libretaSorpresas(r)); }

  /* ---------- tus toques ---------- */
  const hayViva = (r, x, y) => CRUZ.some(([dx, dy]) => r.sinc.viva(x + dx, y + dy));
  function sinToques(r) {
    r.hud.sacudeDeposito();
    ppBoing(0.6);
    r.voces.ceo('sinToques', false, 0.7); r.voces.chat('sinToques', 0.6);
    PP_RAID_CAMINO.consejo('raidSinToques');   // la primera vez, Lola dice que vuelven solos y que se puede pedir ayuda (js/comun/pantallas/lola.js)
  }
  // la racha sube un toque: su nota, su letrero (el kawaii de los combos, chico en la esquina; en los hitos, grande junto al dedo en (px, py))
  // con el sonido del combo y, en los hitos, fiesta
  function subeRacha(r, px, py) {
    r.racha = PP_RAID_ZUMO.toque(r.racha, Date.now());
    const n = r.racha.n;
    if (PP_RAID_ZUMO.esHito(n) && r.firma) rachaSuperbomba(r, n);   // las rachas 50 y 100 dan una superbomba, una vez por raid
    r.fx.racha(n, px, py, PP_RAID_ZUMO.esHito(n));   // el letrero grande, solo en los hitos (efectos.js)
    if (n >= 2) play('ppCombo', n);
    if (PP_RAID_ZUMO.esHito(n)) { r.fx.tiembla(0.55); r.voces.chat('racha'); r.voces.ceo('racha', true); }
    return n;
  }
  // lo que se ve y suena al hacer pop: `celdas` = las que ya no están; `tocadas` = las dobles que se quedan con su primer pop (nodo n8)
  function revienta(r, celdas, px, py, tocadas = []) {
    const tablero = r.sinc.tablero();
    for (const [x, y] of tocadas) r.fx.pop(x, y, false, true);   // la doble sigue viva: aro, sin gotitas ni aplastado
    for (const [x, y] of celdas) {
      r.fx.pop(x, y);
      r.lejos.celda(tablero, x, y);
      if (esCofre(r, x, y) && !r.fx.hayCofre(x, y)) r.fx.cofreEspera(x, y, 0);
    }
    ppPlop(PP_RAID_ZUMO.nota(subeRacha(r, px, py)));
    ppVibra(celdas.length >= 5 ? 14 : 8);
    if (celdas.length >= 5) r.fx.tiembla(0.22);
    if (celdas.length) r.fx.flota('+' + celdas.length, px, py - 26, '#fff', Math.min(60, 26 + celdas.length * 2));
  }
  // un toque en la burbuja (x, y) (el dedo, en (px, py)); no gasta toque si ahí ya no queda nada que reventar
  function toque(r, x, y, px, py) {
    if (!hayViva(r, x, y)) { ppBoing(0.75); return; }
    const res = r.sinc.tocar(x, y);
    if (!res.ok) { if (res.motivo === 'sin_toques') sinToques(r); return; }
    revienta(r, res.reventadas, px, py, res.tocadas);
    if (res.coste > 1) r.fx.flota('-' + res.coste, px, py - 70, '#ff8f8a', 34);   // los pinchos (tarea 626): este toque ha costado más
  }
  // un toque al CEO: si ha bajado a pelear, un golpe (gasta un toque); si no, se queja
  function tocaCeo(r, px, py) {
    if (!r.resumen || !r.resumen.jefe.activo) { r.golpe = 0.6; ppBoing(1.2); r.voces.ceo('toque', true); return; }
    const pelea = PP_RAID_PELEA_VISTA.toca(r, px, py);   // tarea 488: el maletín o una factura se quedan el toque; en la corbata, punto débil
    if (pelea === 'bloquea') return;
    const res = pelea === 'debil' ? r.sinc.golpeDebil() : r.sinc.golpe();
    if (!res.ok) { if (res.motivo === 'sin_toques') sinToques(r); return; }
    r.golpe = 1;
    if (res.dano === 0) return;   // el jefe ya no tenía vida: nada que pintar
    if (!PP_RAID_PELEA_VISTA.golpe(r, px, py, res.dano ?? 1)) { r.fx.tiembla(0.4); r.fx.flota('-1', px, py - 40, '#ff8f8a', 40); }   // tarea 488: el golpe grande de la pelea
    ppPlop(0.5 + PP_RAID_ZUMO.nota(subeRacha(r, px, py)) * 0.25); ppVibra(18);
    r.voces.ceo('golpe', false, 0.5);
  }

  /* ---------- lo que llega del servidor ---------- */
  function ajenas(r, lista) {
    if (!r.abierta()) return;
    lista.slice(0, TOPE_AJENAS).forEach(([x, y]) => r.fx.pop(x, y, true));
    for (let k = 0; k < Math.min(3, lista.length); k++) ppPlop(0.62 + k * 0.08, k * 0.09);
    r.voces.chat('ajenas', 0.6); r.voces.ceo('ajenas', false, 0.35);
  }
  // repinta en la imagen de puntos los trozos cuya versión ha cambiado
  function repinta(r) {
    const tablero = r.sinc.tablero();
    for (const n of r.trozosZona) {
      const v = r.sinc.version(n);
      if (v !== r.pintadas[n]) { r.lejos.trozo(tablero, n); r.pintadas[n] = v; }
    }
  }
  // al llegar el primer estado: los cofres de la semilla y la firma de esta raid
  function prepara(r, s) {
    const cfg = r.id === 'prueba' ? PP_CFG.raid.prueba.cofres : PP_CFG.raid.cofres;
    const lista = PP_RAID_COFRES.generar(s.semilla, cfg);
    r.cofres = PP_RAID_COFRES.indexar(lista, 512);
    r.cofreIdx = PP_RAID_PREMIOS.indicesCofres(lista, 512);   // el número de cada cofre en la semilla: uno de cada 8 trae una superbomba
    r.firma = s.id + ':' + s.inicio;
    r.voces.chat('hola');
  }
  // cada escalón de premio alcanzado en esta raid da puntos del Pase, una sola vez, con lo que ya ha CONTADO el servidor (aviso 'yo' de la
  // sincronía: sin lo que aún va de camino, que podría no valer); también si llega con la raid cerrada
  function yo(r, d) {
    if (!r.firma || !d) return;
    const e = PP_RAID_PREMIOS.escalon(d.burbujas + d.golpes, PP_CFG.raid);
    const nivel = e ? e.nivel : 0, c = cuenta(r), sb = dadas(c).escalones;
    daPorHitos(r, PP_RAID_PREMIOS.escalonesSuperbomba(d.burbujas + d.golpes, sb, PP_CFG.raid.superbomba), sb, '¡{n} burbujas: una superbomba!');   // los escalones 1.000 y 5.000, una vez por raid
    if (nivel <= c.pase) return;
    const antes = c.pase;
    c.pase = nivel;
    if (typeof ppPaseSumaJugando === 'function') ppPaseSumaJugando((nivel - antes) * PP_CFG.raid.juego.puntosEscalon);
    ppGuarda();
  }
  function premioNuevo(r, s) {
    const e = PP_RAID_PREMIOS.escalon(s.yo.burbujas + s.yo.golpes, PP_CFG.raid);
    const nivel = e ? e.nivel : 0;
    if (r.nivel !== null && nivel > r.nivel && r.abierta()) {
      r.fx.flota(tr('¡Ya tienes el premio de {n} monedas!', { n: PP_RAID_HUD.miles(e.monedas) }), 270, r.vista().y + 150, '#ffe36e', 40);
      ppArpegio(2, 5, 0.08, 0.12);
      r.voces.chat('premio');
    }
    r.nivel = nivel;
  }
  const AVISOS = Object.freeze({ vencido: '¡Tablero vacío! El CEO se ha quedado sin burbujas.', gana: 'La raid ha terminado. ¡Hasta la próxima!' });
  function humorNuevo(r, s) {
    const h = PP_RAID_CEO.humor(s);
    if (h === r.humor) return;
    const primero = r.humor === null;
    r.humor = h;
    if (!r.abierta()) return;
    r.voces.ceo(h, true);
    if (h === 'pelea') { r.voces.chat('pelea'); r.fx.tiembla(0.8); PP_RAID_CAMINO.consejo('raidJefe'); }
    if (h === 'vencido' && !primero) { play('ppVictoria'); ppVibra(60); r.fx.confeti(PP_CHISPAS.confeti(540, Math.random)); r.fx.confeti(PP_CHISPAS.confeti(540, Math.random)); }   // la fiesta de ganar un nivel
    if (h === 'vencido') r.voces.chat('vencido');
    r.hud.aviso(AVISOS[h] ? tr(AVISOS[h]) : '');
  }
  function estado(r, s) {
    if (!s) return;
    if (!r.cofres) prepara(r, s);
    r.resumen = s;
    r.fx.cofresSolo((x, y) => !r.sinc.viva(x, y));   // un cofre cuya burbuja vuelve a estar viva (la tanda falló) deja de esperar
    repinta(r);
    premioNuevo(r, s);
    humorNuevo(r, s);
    PP_RAID_PREMIO.alEstado(r, s);   // si ha terminado y hay premio, se cobra y sale su ventana (js/modos/raid/adaptadores/premio.js)
    if (r.avisoRed) { r.avisoRed = false; r.hud.aviso(AVISOS[r.humor] ? tr(AVISOS[r.humor]) : ''); }
  }
  const ERRORES = Object.freeze({
    sin_cuenta: 'Entra con tu cuenta para jugar la raid.', sin_rol_alfa: 'La raid de prueba es solo para probadores.',
    sin_red: 'Sin conexión. Reintentando…', raid_no_existe: 'Esta raid ya no existe.',
    fallo_servidor: 'El servidor no responde. Prueba en un rato.',
  });
  // con un anuncio visto esperando la red en la cola (js/modos/raid/adaptadores/anuncio-cola.js), el aviso de «sin red» dice que su premio llegará
  const textoError = motivo => motivo === 'sin_red' && PP_RAID_ANUNCIO_COLA.hayPendientes() ? PP_RAID_ANUNCIO_COLA.AVISO : ERRORES[motivo];
  function error(r, motivo) {
    r.pintadas.fill(-1);   // lo local pudo quedarse por delante: al siguiente estado se repinta todo
    if (!r.abierta() || !ERRORES[motivo]) return;
    r.avisoRed = motivo === 'sin_red';
    r.hud.aviso(tr(textoError(motivo)));
  }
  const MANEJA = Object.freeze({ estado, ajenas, propias, error, yo, sorpresas });
  const recibe = (r, nombre, datos) => { if (MANEJA[nombre]) MANEJA[nombre](r, datos); };

  return Object.freeze({ recibe, toque, tocaCeo, revienta, cuenta, cuentaDe, cobrada, hayGanadas });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_SUCESOS;

;
// Fans of Pop · RAID, la COLA del anuncio visto sin red (adaptador, tarea 695, ADR 418): junta la pieza js/modos/raid/aplicacion/anuncio-pendiente.js con la
// partida del móvil (SAVE.raidAnuncios, guardada con ppGuarda) y la red de la raid (PP_RAID_PANTALLA.red()). El regalo entra en la mochila (SAVE.ayudas).
// · apunta(raid, tipo, clave, regalo): guarda el anuncio visto y prueba a mandarlo ya. · clave(): una clave nueva para un anuncio.
// · hayPendientes(): si queda algún anuncio visto sin apuntar. · AVISO: el texto del aviso grande de «sin red» mientras queda alguno.
// · alCamino(): lo llama el botón del camino al pintarse (js/modos/raid/adaptadores/camino.js); si hay algo guardado, lo intenta como mucho una vez por minuto.
//   Al volver la red lo intenta sola la cola de core ('online').
// Lee de Pop: CAJA (si está), SAVE, ppGuarda, ppTengo, play, PP_RAID_PANTALLA. Depende de PP_RAID_ANUNCIO_PEND, PP_RAID_CLAVE y COLA.
'use strict';
const PP_RAID_ANUNCIO_COLA = (() => {
  const OTRA_VEZ_MS = 60000;
  const AVISO = 'Sin conexión: el premio del anuncio llegará al volver la red';
  let C = null, proxima = 0;
  const lista = () => SAVE.raidAnuncios || (SAVE.raidAnuncios = []);
  function da(e) {
    if (!(e.regalo > 0)) return;
    SAVE.ayudas = SAVE.ayudas || {};
    SAVE.ayudas[e.tipo] = ppTengo(e.tipo) + e.regalo;
    ppGuarda();
    play('ppPremio');
  }
  // un error de programación va a la caja negra (core/js/sistema/caja-negra.js): solo un tipo corto y ids de catálogo, nada personal
  const caja = datos => { if (typeof CAJA !== 'undefined') CAJA.suceso('pop_raid_error', datos); };
  const fallo = e => caja({ donde: 'anuncio_regalo', tipo: e.tipo });
  const cola = () => C || (C = PP_RAID_ANUNCIO_PEND.crea({ red: () => PP_RAID_PANTALLA.red(), lista, guarda: () => ppGuarda(), da, fallo }));
  const claves = PP_RAID_CLAVE.crea();   // la misma pieza que da las claves de las tandas (js/modos/raid/adaptadores/clave.js)
  const clave = () => claves.nueva();
  const apunta = (raid, tipo, claveDe, regalo) => cola().apunta(PP_RAID_ANUNCIO_PEND.entrada(raid, tipo, claveDe, regalo));
  function alCamino() {
    if (Date.now() < proxima) return;
    if (lista().length === 0 && !C) return;   // nada guardado y la cola aún sin crear: no hay nada que escuchar
    proxima = Date.now() + OTRA_VEZ_MS;
    cola().envia().catch(e => { console.warn('Pop: no se pudo mandar el anuncio de la raid', e); caja({ donde: 'anuncio_cola' }); });
  }
  const hayPendientes = () => lista().length > 0;
  return Object.freeze({ apunta, alCamino, clave, hayPendientes, AVISO });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO_COLA;

;
// Fans of Pop · RAID, el ANUNCIO para usar más objetos (adaptador de pantalla, tarea 495, Pepins, 01-12-2026): quien llega al tope de la semana
// de un objeto (PP_CFG.raid.objetos: topes y anuncios, 2 por objeto) y aún tiene alguno en la mochila ve una ventana «Ya has usado las/los N» con
// VER ANUNCIO: +N HUECOS. Visto entero, el servidor apunta el anuncio (servidor/223) y el tope de ese objeto sube (3; la superbomba, 1): el
// objeto sale de su mochila, no se regala. Sin anuncios en este móvil (ppHayAnuncios: alfa, desarrollo o grifo `anuncios` de core abierto) o sin anuncios que
// queden, el aviso de siempre (lo decide quien llama con ofrece).
// · REGALO (tarea 532, Pepins 03-12-2026): el anuncio del +3 toques, la bomba y el martillo da además 1 objeto de ese tipo
//   (PP_CFG.raid.objetos.regalo) y se ofrece siempre, aunque no tengas ninguno ni hayas llegado al tope: la barra lo enseña con una marca en
//   el botón (regala). Cuenta en los mismos 2 anuncios por objeto que ya apunta el servidor. La superbomba no se regala.
// · ofrece(r, k, tiene): ¿toca la ventana para el objeto k en la raid abierta r, con `tiene` de k en la mochila?
// · regala(r, k): ¿se puede ver ya un anuncio que da 1 objeto k? (la marca del botón)
// · boton(r, k, avisa): el botón VER ANUNCIO: +1 de un objeto que se regala, para ponerlo en otra ventana (la de comprar).
// · abre(r, k, avisa): la abre; `avisa(texto, color)` saca un letrero en la raid (el de PP_RAID_USA).
// Lee de Pop: SAVE, ppTengo, ppGuarda, ppAbre, ppCierra, ppBoton, ppIcono, ppHayAnuncios, ppVerAnuncio, ppBoing, play, tr, PP_CFG. Depende de PP_RAID_OBJETOS y PP_RAID_ANUNCIO_COLA (el anuncio visto sin red se guarda y se apunta al volver: ADR 418).
'use strict';
const PP_RAID_ANUNCIO = (() => {
  const cifras = () => PP_CFG.raid.objetos;
  const vistos = r => { const s = r.sinc.estado(); return (s && s.yo.anuncios) || {}; };
  const quedan = (r, k) => PP_RAID_OBJETOS.anunciosQuedan(cifras(), vistos(r), k);
  // los textos de cada objeto (en masculino o femenino, como su nombre)
  const TITULO = Object.freeze({ superbomba: 'Ya has usado las {n}', bomba: 'Ya has usado las {n}', martillo: 'Ya has usado los {n}', toques3: 'Ya has usado los {n}' });
  const TEXTO = Object.freeze({
    superbomba: 'Mira un anuncio y podrás usar {n} superbombas más.', bomba: 'Mira un anuncio y podrás usar {n} bombas más esta semana.',
    martillo: 'Mira un anuncio y podrás usar {n} martillos más esta semana.', toques3: 'Mira un anuncio y podrás usar {n} «+3 toques» más esta semana.',
  });
  // el regalo (tarea 532): título, texto, botón y letrero de cada objeto que se regala
  const REGALO = Object.freeze({
    toques3: { titulo: 'Un «+3 toques» más', texto: 'Mira un anuncio y llévate 1 «+3 toques».', boton: 'VER ANUNCIO: +1 «+3 TOQUES»', letrero: '+1 «+3 toques»' },
    bomba: { titulo: 'Una bomba más', texto: 'Mira un anuncio y llévate 1 bomba.', boton: 'VER ANUNCIO: +1 BOMBA', letrero: '+1 bomba' },
    martillo: { titulo: 'Un martillo más', texto: 'Mira un anuncio y llévate 1 martillo.', boton: 'VER ANUNCIO: +1 MARTILLO', letrero: '+1 martillo' },
  });
  const huecos = k => PP_RAID_OBJETOS.huecosDe(cifras(), k);
  const regalo = k => (k in REGALO ? PP_RAID_OBJETOS.regaloDe(cifras(), k) : 0);
  const MOTIVOS = Object.freeze({ sin_anuncios: 'Ya no quedan anuncios esta semana.', raid_acabada: 'La raid ya ha terminado.' });

  const puede = (r, k) => !!r.sinc.estado() && ppHayAnuncios() && quedan(r, k) > 0;
  // sin ninguno en la mochila solo vale el anuncio que regala: un hueco solo no serviría
  const ofrece = (r, k, tiene) => k in TEXTO && (tiene > 0 || regalo(k) > 0) && puede(r, k);
  const regala = (r, k) => regalo(k) > 0 && puede(r, k);
  // el regalo entra en la mochila del juego (SAVE.ayudas, como lo que se compra en la tienda)
  function mete(k, n) {
    SAVE.ayudas = SAVE.ayudas || {};
    SAVE.ayudas[k] = ppTengo(k) + n;
    ppGuarda();
  }

  // el anuncio se ha visto entero: el servidor apunta el hueco y la barra se repinta con el tope nuevo
  async function visto(r, k, avisa) {
    const clave = PP_RAID_ANUNCIO_COLA.clave(), res = await r.sinc.anuncio(k, clave), h = huecos(k);
    r.hudT = 0;
    if (res.ok && regalo(k) > 0) { mete(k, regalo(k)); play('ppPremio'); avisa(tr(REGALO[k].letrero), '#b8ffb0'); return; }
    if (res.ok && k === 'superbomba') { play('ppPremio'); avisa(tr('+{n} superbombas más', { n: h }), '#b8ffb0'); return; }   // sin tope semanal (tarea 368)
    if (res.ok) { play('ppPremio'); avisa(h === 1 ? tr('+1 hueco esta semana') : tr('+{n} huecos esta semana', { n: h }), '#b8ffb0'); return; }
    if (res.motivo === 'sin_red' && !res.sinClave) {   // ADR 418: el anuncio visto no se pierde, se guarda con su clave y se apunta al volver la red
      PP_RAID_ANUNCIO_COLA.apunta(r.sinc.raid(), k, clave, regalo(k));
      if (!r.abierta()) return;
      r.avisoRed = true;   // como el de «sin red» (js/modos/raid/adaptadores/sucesos.js): el siguiente estado del servidor lo quita
      r.hud.aviso(tr(PP_RAID_ANUNCIO_COLA.AVISO));
      return;
    }
    ppBoing(0.7);
    avisa(tr(MOTIVOS[res.motivo] || 'No se ha podido apuntar. Prueba otra vez en un rato.'));
  }
  // los textos de la ventana: los del regalo o los de los huecos
  function textos(r, k) {
    if (regalo(k) > 0) return { titulo: tr(REGALO[k].titulo), texto: tr(REGALO[k].texto), boton: tr(REGALO[k].boton) };
    const tope = PP_RAID_OBJETOS.topes(cifras(), vistos(r))[k], h = huecos(k);
    if (k === 'superbomba') return { titulo: tr(TITULO[k], { n: tope }), texto: tr(TEXTO[k], { n: h }), boton: tr('VER ANUNCIO: +{n} SUPERBOMBAS MÁS', { n: h }) };   // sin tope semanal (tarea 368)
    return { titulo: tr(TITULO[k], { n: tope }), texto: tr(TEXTO[k], { n: h }), boton: h === 1 ? tr('VER ANUNCIO: +1 HUECO') : tr('VER ANUNCIO: +{n} HUECOS', { n: h }) };
  }
  // el botón verde que cierra la ventana abierta y pone el anuncio de k; visto entero, visto()
  const botonVer = (r, k, avisa, texto) => ppBoton(texto, 'pp-btn2 pp-anuncio', () => { ppCierra(); ppVerAnuncio('pop-raid-' + k, () => visto(r, k, avisa)); });
  // el botón del anuncio que regala 1 de k, para otra ventana (la de comprar al quedarte sin ninguno, tarea 532)
  const boton = (r, k, avisa) => botonVer(r, k, avisa, tr(REGALO[k].boton));
  function abre(r, k, avisa) {
    const n = quedan(r, k), A = PP_CFG.ayudas[k], { titulo, texto, boton: rotulo } = textos(r, k);
    const t = ppAbre(`<h2>${titulo}</h2>${ppIcono(A.icono || 'i-' + k, 90, '#ffd1ec')}<p class="pp-sub">${texto}</p>`);
    t.classList.add('pp-raid-anuncio');
    const ver = botonVer(r, k, avisa, rotulo);
    const resto = document.createElement('p'); resto.className = 'pp-sub';
    const semana = k !== 'superbomba';   // la superbomba no tiene tope semanal: sus anuncios son «de esta raid» (tarea 368)
    resto.innerHTML = `<small>${n === 1 ? (semana ? tr('Queda 1 anuncio esta semana') : tr('Queda 1 anuncio en esta raid')) : (semana ? tr('Quedan {n} anuncios esta semana', { n }) : tr('Quedan {n} anuncios en esta raid', { n }))}</small>`;
    t.append(ver, resto, ppBoton(k === 'superbomba' ? tr('Seguir sin superbombas') : tr('Ahora no'), 'pp-btn2 pp-volver', ppCierra));
  }

  return Object.freeze({ ofrece, regala, abre, boton });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_ANUNCIO;

;
// Fans of Pop · RAID, los objetos en la pantalla (adaptador de pantalla, tarea 448, nodo n8; Pepins 28-11-2026): qué pasa al tocar un botón de la
// barra de objetos de la raid abierta `r` (la crea js/modos/raid/adaptadores/pantalla.js) y al usarlo en el tablero o contra el jefe CEO.
// · Salen del inventario del juego (SAVE.ayudas, js/comun/tienda/potenciadores.js): «+3 toques» actúa al tocar su botón; la BOMBA y el MARTILLO se eligen (el
//   botón queda marcado) y los usa el siguiente toque en el tablero; el martillo, además, contra el CEO cuando ha bajado a pelear.
// · Se DESCUENTAN del inventario solo cuando el servidor los cuenta (aviso 'objetos' de la sincronía con el total de la raid, guardado en
//   SAVE.raidCuentas por firma, PP_RAID_SUCESOS.cuenta): una respuesta perdida no regala ninguno y, sin red o con un
//   fallo, no se pierde ninguno. Mientras van de camino no se pueden volver a usar (cuenta lo pendiente).
// · Hay un tope por raid de cada tipo (PP_RAID_OBJETOS.topes(PP_CFG.raid.objetos, anuncios vistos), los mismos del servidor). Al llegar al de cualquiera
//   con alguno en la mochila, la ventana del anuncio para más huecos (PP_RAID_ANUNCIO, tarea 495) en vez del aviso.
// · El anuncio que regala 1 objeto (+3 toques, bomba y martillo; tarea 532): su marca va en el botón (lista: anuncio) y la ventana sale al tocarla,
//   y también al tocar un objeto que ya llegó al tope (anuncio(r, k)).
// · Las burbujas de CRISTAL (reglas 2, tarea 626) no se rompen con objetos: rebotan (aro y «¡Rebota!»); si solo hay cristal donde cae, ni se gasta.
// · Sin ninguno en la mochila y sin llegar al tope (tarea 532, Pepins 03-12-2026): «Te has quedado sin bombas», la ventanita de comprar de los
//   niveles (ppVentanaComprarAyuda, js/comun/tienda/ayuda-compra.js) sin salir de la raid, con el botón del anuncio encima si aún regala.
// Lee de Pop: SAVE, ppVentanaComprarAyuda, ppTengo, ppGuarda, ppBoing, ppPlop, ppArpegio, ppVibra, play, tr. Depende de PP_RAID_OBJETOS, PP_RAID_SUCESOS y PP_RAID_ANUNCIO.
'use strict';
const PP_RAID_USA = (() => {
  // los botones de la barra, con el dibujo y el nombre que ya tienen en el juego (PP_CFG.ayudas)
  // el icono, el de PP_CFG.ayudas[k].icono si lo trae (la superbomba, de momento el de la bomba: tarea 460) o 'i-' + k
  const BOTONES = Object.freeze(['toques3', 'bomba', 'martillo', 'superbomba'].map(k => Object.freeze({ k, icono: PP_CFG.ayudas[k].icono || 'i-' + k, nombre: PP_CFG.ayudas[k].nombre })));
  const MOTIVOS = Object.freeze({ tope_objetos: 'Ya has usado todos los de esta raid.', sin_objeto: 'No te quedan. Consigue más en la tienda.', sin_jefe: 'El jefe CEO aún no ha bajado.' });
  const ELIGE = Object.freeze({ bomba: 'Toca dónde va la bomba', martillo: 'Toca dónde va el martillo', superbomba: 'Toca dónde va la superbomba' });
  const cifras = () => PP_CFG.raid.objetos;

  // los de k que tiene en el inventario y no van ya de camino al servidor
  const mios = (r, k) => Math.max(0, ppTengo(k) - r.sinc.pendientes()[k]);
  // el tope de k en esta raid, con los huecos de los anuncios vistos (tarea 495)
  const topeDe = (s, k) => PP_RAID_OBJETOS.topes(cifras(), s.yo.anuncios || {})[k];
  // cuántos puede usar aún: los suyos, sin pasar del tope de la raid
  function quedan(r, k) {
    const s = r.sinc.estado();
    return s ? Math.min(mios(r, k), Math.max(0, topeDe(s, k) - s.yo.objetos[k])) : 0;
  }
  // el tope de k esta semana, con los anuncios vistos (sin estado aún, el de base). Desde la tarea 495 (topes de 20, 15, 15 y 5) todos llevan contador
  function topeSemana(r, k) {
    const s = r.sinc.estado();
    return s ? topeDe(s, k) : PP_RAID_OBJETOS.topes(cifras())[k];
  }
  // cuántos le quedan esta semana (lo que enseña el botón: «4/5»; con un anuncio visto de la superbomba, «1/6»)
  function quedaSemana(r, k) {
    const s = r.sinc.estado();
    return Math.max(0, topeSemana(r, k) - ((s && s.yo.objetos[k]) || 0));
  }
  // lo que enseña la barra: cuántos quedan de cada uno, cuál está elegido y lo que queda de él esta semana
  const lista = r => BOTONES.map(b => ({ k: b.k, n: quedan(r, b.k), elegido: r.elegido === b.k, tope: topeSemana(r, b.k), queda: quedaSemana(r, b.k), anuncio: PP_RAID_ANUNCIO.regala(r, b.k) }));
  // texto: una línea o una lista de líneas (una debajo de otra, más pequeñas para que quepan)
  function letrero(r, texto, color = '#fff') {
    const v = r.vista(), lineas = [].concat(texto), tam = lineas.length > 1 ? 26 : 30;
    lineas.forEach((s, i) => r.fx.flota(s, 270, v.y + v.h - 150 + (i - lineas.length + 1) * tam * 1.2, color, tam));
  }
  function suelta(r) { r.elegido = null; r.hudT = 0; }   // hudT a cero: la barra se repinta en el siguiente fotograma
  // lo que se dice al rechazar k: llegado al tope, en la raid de la semana, cuántos son y cuándo vuelven, en dos líneas (tarea 470), con «las» o
  // «los» según el objeto; la raid de prueba de la alfa no va por semanas: ahí, el aviso de siempre
  const USADOS = Object.freeze({ superbomba: 'Ya has usado las {n} de esta semana.', bomba: 'Ya has usado las {n} de esta semana.',
    martillo: 'Ya has usado los {n} de esta semana.', toques3: 'Ya has usado los {n} de esta semana.' });
  const textoRechazo = (r, motivo, k) => (motivo === 'tope_objetos' && USADOS[k] && r.id !== 'prueba'
    ? [tr(USADOS[k], { n: topeSemana(r, k) }), tr('La raid nueva empieza el lunes.')]
    : MOTIVOS[motivo] && tr(MOTIVOS[motivo]));
  const ANUNCIO_EN = Object.freeze({ tope_objetos: true, sin_objeto: true });   // los rechazos en los que se ofrece el anuncio
  // la ventana del anuncio de k (al tocar la marca del botón, o en vez del aviso al no poder usarlo)
  function anuncio(r, k) {
    suelta(r);
    PP_RAID_ANUNCIO.abre(r, k, (t, c) => letrero(r, t, c));
  }
  // sin ninguno y con sitio esta semana: comprar ahí mismo (y, si aún regala, el anuncio encima); llegado al tope, comprar no serviría
  const SIN = Object.freeze({ toques3: 'Te has quedado sin «+3 toques»', bomba: 'Te has quedado sin bombas', martillo: 'Te has quedado sin martillos',
    superbomba: 'Te has quedado sin superbombas' });
  const puedeComprar = (r, motivo, k) => motivo === 'sin_objeto' && SIN[k] && !!r.sinc.estado() && quedaSemana(r, k) > 0;
  function compra(r, k) {
    suelta(r);
    const avisa = (t, c) => letrero(r, t, c);
    ppVentanaComprarAyuda(k, { titulo: tr(SIN[k]), pausa: false, arriba: PP_RAID_ANUNCIO.regala(r, k) ? [PP_RAID_ANUNCIO.boton(r, k, avisa)] : [],
      alComprar: n => { r.hudT = 0; avisa('+' + n, '#b8ffb0'); } });
  }
  function rechazo(r, motivo, k) {
    ppBoing(0.7);
    if (puedeComprar(r, motivo, k)) { compra(r, k); return; }
    if (ANUNCIO_EN[motivo] && PP_RAID_ANUNCIO.ofrece(r, k, mios(r, k))) { anuncio(r, k); return; }
    const texto = textoRechazo(r, motivo, k);
    if (texto) letrero(r, texto);
  }
  // sin ninguno que usar: o no tiene, o ya llegó al tope de esta raid; sin estado de la raid aún no se sabe: solo el «boing»
  function sinNinguno(r, k) {
    if (!r.sinc.estado()) { ppBoing(0.7); return; }
    rechazo(r, mios(r, k) > 0 ? 'tope_objetos' : 'sin_objeto', k);
  }

  function masToques(r) {
    const res = r.sinc.usar('toques3');
    if (!res.ok) { rechazo(r, res.motivo, 'toques3'); return; }
    letrero(r, tr('+{n} toques', { n: res.toques }), '#b8ffb0');
    ppArpegio(1, 4, 0.07, 0.12); ppVibra(20);
  }
  // se toca el botón del objeto k
  function pulsa(r, k) {
    const estaba = r.elegido === k;
    suelta(r);
    if (estaba) { play('select'); return; }   // tocarlo otra vez lo suelta
    if (quedan(r, k) < 1) { sinNinguno(r, k); return; }
    if (k === 'toques3') { masToques(r); return; }
    r.elegido = k;
    play('select');
    letrero(r, tr(ELIGE[k]));
  }
  // la superbomba en (x, y): la cámara se aleja para ver su alcance y vuelve sola, y salen su fiesta kawaii en la casilla y su explosión de
  // cosas bonitas donde quedará la casilla en pantalla; devuelve ese sitio, para que el «+N» salga ahí y no donde estaba el dedo
  function superbomba(r, x, y) {
    const sitio = r.verAlcance(x, y);
    r.fx.fiesta(x, y);
    r.fx.estallido(sitio[0], sitio[1]);
    return sitio;
  }
  // las burbujas de cristal que ha tocado un objeto (tarea 626: las ayudas no las rompen): rebotan con un aro, como un pop que no entra, y el
  // letrero «¡Rebota!» junto al dedo (px, py)
  function rebota(r, celdas, px, py) {
    if (!celdas.length) return;
    for (const [a, b] of celdas) r.fx.pop(a, b, false, true);
    r.fx.flota(tr('¡Rebota!'), px, py - 50, '#5ec8ff', 30);
    ppBoing(1.3);
  }
  // un toque en la burbuja (x, y) con un objeto elegido; true si se lo ha quedado el objeto (ya no es un toque normal)
  function enTablero(r, x, y, px, py) {
    const k = r.elegido;
    if (!k) return false;
    if (quedan(r, k) < 1) { suelta(r); sinNinguno(r, k); return true; }   // ya no quedan: se dice, y el toque no se gasta como uno normal
    const vivas = PP_RAID_OBJETOS.celdas({ k, x, y }, cifras()).filter(([a, b]) => r.sinc.viva(a, b));
    const cristal = vivas.filter(([a, b]) => r.sinc.tipoEn(a, b) === PP_RAID_TIPOS.CRISTAL);
    if (!vivas.length) { ppBoing(0.75); return true; }   // ahí no queda nada: no se gasta y sigue elegido
    if (cristal.length === vivas.length) { rebota(r, cristal, px, py); return true; }   // solo cristal (tarea 626): rebota, no se gasta y sigue elegido
    const res = r.sinc.usar(k, x, y);
    suelta(r);
    if (res.ok) rebota(r, cristal, px, py);
    if (!res.ok) { rechazo(r, res.motivo, k); return true; }
    const [qx, qy] = k === 'superbomba' ? superbomba(r, x, y) : [px, py];
    PP_RAID_SUCESOS.revienta(r, res.reventadas, qx, qy, res.tocadas);
    const fuerte = k !== 'martillo';   // la bomba y la superbomba sacuden más que el martillo
    r.fx.tiembla(k === 'superbomba' ? 1 : fuerte ? 0.7 : 0.45);
    ppArpegio(fuerte ? 0 : 3, 4, 0.05, 0.14); ppVibra(k === 'superbomba' ? 70 : fuerte ? 40 : 25);
    return true;
  }
  // un toque al CEO con el martillo o la superbomba elegidos y el jefe peleando: un martillazo; true si lo ha sido
  function enCeo(r, px, py) {
    const k = r.elegido;
    if (!PP_RAID_OBJETOS.alJefe([k]) || !r.resumen || !r.resumen.jefe.activo || quedan(r, k) < 1) return false;
    const res = r.sinc.usar(k);
    suelta(r);
    if (!res.ok) { rechazo(r, res.motivo, k); return true; }
    r.golpe = 1;
    PP_RAID_PELEA_VISTA.tuyo(r, res.golpes);   // en la pelea (tarea 488) esa vida es tuya, no de otros jugadores
    r.fx.tiembla(k === 'superbomba' ? 1 : 0.75);
    if (k === 'superbomba') r.fx.estallido(px, py);
    r.fx.flota('-' + res.golpes, px, py - 40, '#ff8f8a', 56);
    ppPlop(0.45); ppVibra(40);
    r.voces.ceo('golpe', true);
    return true;
  }

  // lo ya descontado del inventario en ESTA raid (por su firma: PP_RAID_SUCESOS.cuenta)
  const descontados = r => PP_RAID_SUCESOS.cuenta(r).gastados;
  // el servidor cuenta `total` = { toques3, bomba, martillo, superbomba } usados en esta raid: sale del inventario lo que aún no se había descontado.
  // Así una respuesta que se pierde no regala objetos (el siguiente estado los cuenta) y nada se descuenta dos veces
  function confirmados(r, total) {
    if (!r.firma) return;
    const ya = descontados(r);
    let cambia = false;
    SAVE.ayudas = SAVE.ayudas || {};
    for (const k of PP_RAID_OBJETOS.TIPOS) {
      const falta = (total[k] || 0) - ya[k];
      if (falta <= 0) continue;
      SAVE.ayudas[k] = Math.max(0, ppTengo(k) - falta);
      ya[k] += falta;
      cambia = true;
    }
    if (!cambia) return;
    ppGuarda();
    r.hudT = 0;
  }
  // la tanda con objetos no ha valido: no se ha gastado ninguno; si el motivo se entiende, se dice
  function error(r, motivo) {
    r.hudT = 0;
    if (r.abierta() && MOTIVOS[motivo]) letrero(r, tr(MOTIVOS[motivo]));
  }
  const MANEJA = Object.freeze({ objetos: confirmados, error });
  const recibe = (r, nombre, datos) => { if (MANEJA[nombre]) MANEJA[nombre](r, datos); };

  return Object.freeze({ BOTONES, lista, quedan, pulsa, anuncio, enTablero, enCeo, recibe });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_USA;

;
// Fans of Pop · RAID, la CÁMARA de la pantalla (adaptador, tarea 840; sale de pantalla.js): lo que mueve y mira la cámara del tablero con los dedos y los botones:
// arrastrar, pellizcar (y la rueda), ir hasta un zoom, el mapa de la cabecera, los botones + y −, el vistazo de la superbomba, el paso de cada fotograma, qué trozos se ven
// y el sitio de la bandeja. Guarda su estado en la raid abierta (`R.cam`, `R.anim`, `R.vistazo`, `R.mapaAbierto`, `R.mirando`), no en sí misma.
// · crea({ R, activa, vista }) → R() da la raid abierta (o null), activa() dice si hay una abierta y a la vista, y vista() el sitio del tablero (pantalla.js).
//   Devuelve { Z_MAX, Z_TOQUE, pon, arrastra, pellizca, animaA, botonMapa, tocaMapa, botonZoom, vistazo, avanzaCamara, mira, bandeja }.
// Depende de PP_RAID_CAMARA, PP_RAID_MINIMAPA, PP_RAID_CERCA, PP_RAID_CAMINO, PP_RAID_CONSEJOS, PP_RAID_SUCESOS, PP_RAID_SORPRESA_VISTA, SAVE y play.
'use strict';
const PP_RAID_PANTALLA_CAMARA = (() => {
  const Z_MAX = 60, Z_TOQUE = 50, ANIM_S = 0.35;
  const VISTAZO_S = 3;   // la superbomba: lo que se queda la cámara alejada (lo que dura su fiesta) para ver su alcance antes de volver sola (Pepins, 29-11-2026)
  const CAM = PP_RAID_CAMARA;
  function crea({ R: dame, activa, vista }) {
    const pon = cam => { const R = dame(); R.cam = CAM.limita(cam, vista(), R.zona, Z_MAX); };
    function arrastra(dx, dy) { if (activa()) { const R = dame(); R.anim = null; R.vistazo = null; pon(CAM.mueve(R.cam, dx, dy)); } }
    // la cámara con el zoom `z` (ya dentro de sus topes: si no, el tablero se correría sin cambiar de tamaño) y el punto (px, py) quieto
    function conZoom(px, py, z) {
      const R = dame();
      const v = vista(), zBien = Math.min(Z_MAX, Math.max(CAM.zMin(v, R.zona), z));
      return CAM.limita(CAM.zoomEn(R.cam, v, px, py, zBien), v, R.zona, Z_MAX);
    }
    function pellizca(px, py, factor) { if (activa()) { const R = dame(); R.anim = null; R.vistazo = null; R.cam = conZoom(px, py, R.cam.z * factor); } }
    // va hasta el zoom `z` con el punto (px, py) quieto, en un momento
    function animaA(px, py, z) { const R = dame(); R.anim = { de: R.cam, a: conZoom(px, py, z), t: 0 }; }
    // la moneda del mapa de la cabecera (solo de cerca): abre o guarda el mapa grande
    function botonMapa() { if (activa()) { const R = dame(); play('select'); R.mapaAbierto = !R.mapaAbierto; } }
    // con el mapa abierto: un toque en él lleva la cámara allí y lo guarda (true); uno fuera solo lo guarda y sigue al tablero (false)
    function tocaMapa(px, py) {
      const R = dame();
      if (!R.mapaAbierto) return false;
      const v = vista(), destino = PP_RAID_MINIMAPA.toca(v, R.zona, px, py);
      R.mapaAbierto = false;
      if (!destino) return false;
      play('select');
      R.vistazo = null;
      R.anim = { de: R.cam, a: CAM.limita({ ...destino, z: R.cam.z }, v, R.zona, Z_MAX), t: 0 };
      return true;
    }
    // los botones + y −: de la imagen de puntos a las burbujas y vuelta, por el centro de la ventana
    function botonZoom(dir) {
      const R = dame();
      if (!activa()) return;
      const v = vista(), lejos = R.cam.z < PP_RAID_CERCA.Z_BURBUJAS;
      R.vistazo = null;
      play('select');
      animaA(v.x + v.w / 2, v.y + v.h / 2, dir > 0 ? (lejos ? Z_TOQUE : Z_MAX) : (R.cam.z > Z_TOQUE * 0.6 ? PP_RAID_CERCA.Z_BURBUJAS * 1.3 : 0));
    }
    // la SUPERBOMBA en la casilla (bx, by): la cámara se aleja lo justo para ver todo su círculo (sin pasar del zoom en el que aún se ven las
    // burbujas), se queda VISTAZO_S y vuelve sola a donde estabas. Si mueves la cámara mientras, se queda donde la dejes
    // Devuelve dónde quedará la casilla en pantalla cuando la cámara llegue (para que el «+N» salga junto a la fiesta)
    function vistazo(bx, by) {
      const R = dame();
      const v = vista(), z = Math.max(CAM.zMin(v, R.zona), Math.min(R.cam.z, PP_RAID_CERCA.Z_BURBUJAS));
      const a = CAM.limita({ x: bx + 0.5, y: by + 0.5, z }, v, R.zona, Z_MAX);
      R.vistazo = { vuelve: CAM.vuelveA(R.cam, R.anim, R.vistazo), queda: VISTAZO_S };
      R.anim = { de: R.cam, a, t: 0 };
      return CAM.aPantalla(a, v, bx + 0.5, by + 0.5);
    }
    function avanzaCamara(dt) {
      const R = dame();
      const paso = CAM.cuentaVistazo(R.vistazo, !R.anim, dt);
      R.vistazo = paso.vistazo;
      if (paso.vuelta) R.anim = { de: R.cam, a: paso.vuelta, t: 0 };
      if (!R.anim) return;
      R.anim.t = Math.min(1, R.anim.t + dt / ANIM_S);
      const k = 1 - Math.pow(1 - R.anim.t, 3);
      R.cam = CAM.mezcla(R.anim.de, R.anim.a, k);
      if (R.anim.t >= 1) R.anim = null;
    }
    // dice a la sincronía qué trozos se ven: de lejos, todos los de la zona; de cerca, solo los de la ventana
    function mira() {
      const R = dame();
      const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS;
      if (cerca) PP_RAID_CAMINO.consejo('raidCerca');   // la primera vez que te acercas, Lola (js/comun/pantallas/lola.js); luego no hace nada
      const vis = CAM.visibles(R.cam, vista(), R.zona), ids = cerca ? CAM.trozos(vis) : R.trozosZona;
      const pops = cerca && R.sinc.reglas() >= 3 ? () => PP_RAID_CONSEJOS.popsVisibles(vis, R.sinc.popEn, R.sinc.viva) : null;   // reglas 3 (tarea 656): los pops vivos a la vista
      const k = PP_RAID_CONSEJOS.toca({ reglas: R.sinc.reglas(), trozos: cerca ? ids : null, zonas: R.sinc.zonas(), vistos: SAVE.tuto || {}, saltados: R.saltados, sorpresa: PP_RAID_SUCESOS.hayGanadas(R) && !PP_RAID_SORPRESA_VISTA.ocupada(), pops });
      if (k) PP_RAID_CAMINO.consejo(k, R.saltados);   // reglas 2 (tarea 626): el depósito de 100 y, de cerca, cada tipo nuevo la primera vez que se ve
      const clave = ids.join();
      if (clave === R.mirando) return;
      R.mirando = clave;
      R.sinc.mirar(ids);
    }

    // la bandeja: el trozo de la ventana que ocupa el tablero (de lejos, un cuadrado en medio; de cerca, la ventana entera)
    function bandeja(v) {
      const R = dame();
      const [x0, y0] = CAM.aPantalla(R.cam, v, R.zona.x, R.zona.y), [x1, y1] = CAM.aPantalla(R.cam, v, R.zona.x + R.zona.lado, R.zona.y + R.zona.lado);
      const x = Math.max(v.x, x0), y = Math.max(v.y, y0);
      return { x, y, w: Math.min(v.x + v.w, x1) - x, h: Math.min(v.y + v.h, y1) - y };
    }
    return { Z_MAX, Z_TOQUE, pon, arrastra, pellizca, animaA, botonMapa, tocaMapa, botonZoom, vistazo, avanzaCamara, mira, bandeja };
  }
  return Object.freeze({ crea });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PANTALLA_CAMARA;

;
// Fans of Pop · RAID, la pantalla (adaptador de pantalla, tarea 448, nodo n4, ADR 243): abre y cierra la raid, recibe los toques y
// pinta cada fotograma. La cámara (arrastrar, pellizcar, zoom, mapa, vistazo, qué trozos se ven y la bandeja) vive en pantalla-camara.js (tarea 840). Junta las piezas: la sincronía con el servidor (PP_RAID_SINCRONIA sobre PP_RAID_RED), la imagen de puntos de LEJOS y
// las burbujas de CERCA, los efectos, el CEO, los rótulos (PP_RAID_HUD), lo que pasa con cada suceso (PP_RAID_SUCESOS) y los objetos (PP_RAID_USA).
// · abre(id): `null` = la raid de la semana; 'prueba' = la raid de prueba de la alfa. Solo desde la portada o el camino.
// · jefe(): solo con ?raid=local, la raid de prueba de este navegador casi vacía y con el jefe fuera (botón DEV).
// · prueba(): rehace la raid de prueba en el servidor (rol alfa) y la abre. · cierra(): manda lo pendiente y vuelve a donde estaba.
// · pinta(c, t, dt): la llama el bucle de js/principal.js cuando la pantalla es 'raid'. · red(): la red de la raid (también sin abrirla) y local(): ¿es el servidor de mentira?
// Con `?raid=local` en la dirección no hay servidor: uno de mentira en este navegador, compartido entre pestañas (servidor-local-pestanas.js).
// Se entra por el botón del camino o el enlace ?raid=1 (flag 'raid', js/modos/raid/adaptadores/camino.js) y desde el panel DEV. Lee de Pop: PP_CV, PP_V, PP_PANT, ppIrA,
// ppLogico, PP_IMG, PP_COLORES, PP_FILAS, ppTexto, PP_CHISPAS, CUENTA, tr y PP_RAID_PANTALLA_CAMARA.
'use strict';
const PP_RAID_PANTALLA = (() => {
  const HUD_CADA = 0.25;
  const CAM = PP_RAID_CAMARA;
  let R = null;          // la raid abierta: su estado de pantalla
  let piezas = null;     // lo que se monta una sola vez: la red, los rótulos y los gestos
  let abriendo = false;  // mientras el servidor rehace la raid de prueba (para que dos pulsaciones no la rehagan dos veces)
  let cerrando = false;  // mientras la raid que se cierra manda lo que le quedaba (sus objetos aún no están descontados: no se abre otra)
  const creaLienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // la ventana del tablero: entre la cabecera y el pie, con un margen para el marco de la bandeja (512 de ancho: de lejos, un píxel por burbuja)
  // el sitio del tablero entre la cabecera y el pie (el pie cambia de alto al abrir o cerrar el cajón de premios)
  const vista = () => { const a = PP_RAID_HUD.alto(); return { x: 14, y: a.cabecera + 18, w: 512, h: PP_V.H - a.cabecera - a.pie - 36 }; };
  // los dibujitos de efectos (img-liso/fx-*) que usa la raid no están en PP_LISTA_IMG: se piden al abrirla la primera vez (cargaFx)
  const FX = Object.freeze(['fx-estrella', 'fx-estrellita', 'fx-flor', 'fx-polvo-hada', 'fx-burbuja-rosa', 'fx-perla']);
  const fx = {};
  function cargaFx() {
    for (const k of FX) {
      if (k in fx) continue;
      fx[k] = null;
      const im = new Image();
      im.onload = () => { fx[k] = im; };
      im.src = ppDibujoRuta(k);   // con su huella o su ?v= (ADR 276)
    }
  }
  const imagen = k => PP_IMG[k] || fx[k] || null;   // un dibujo de Pop ya cargado
  const rgb = ([r, g, b]) => `rgb(${r}, ${g}, ${b})`;
  const activa = () => !!R && PP_PANT.actual === 'raid';
  // un texto que flota: partido en líneas como los del juego (ppPartirLineas) y sin salirse por los lados (el inglés suele ser más largo)
  const ANCHO_TEXTO = 470;
  function texto(c, s, x, y, tam, col, borde) {
    c.font = `700 ${Math.round(tam * PP_LETRA)}px ${PP_FUENTE}`;
    const lineas = ppPartirLineas(s, ANCHO_TEXTO, t => c.measureText(t).width), alto = tam * PP_LETRA * 1.15;
    const medio = Math.max(...lineas.map(l => c.measureText(l).width)) / 2;
    const cx = Math.min(540 - 14 - medio, Math.max(14 + medio, x));
    lineas.forEach((l, j) => ppTexto(c, l, cx, y + (j - (lineas.length - 1) / 2) * alto, tam, col, 'center', borde));
  }
  // el servidor de mentira (?raid=local) solo en la alfa y en localhost: paga monedas, tickets y puntos que no pasan por el servidor
  const modoLocal = () => new URLSearchParams(location.search).get('raid') === 'local' && ppEsPruebas();

  /* ---------- la red ---------- */
  const claves = PP_RAID_CLAVE.crea();   // la clave de cada tanda: así una que falla por red se reintenta sin cobrar dos veces (ADR 418)
  // en local cada pestaña es un jugador distinto (su nombre se guarda mientras dure la pestaña)
  function usuarioLocal() {
    let u = sessionStorage.getItem('pp_raid_yo');
    if (!u) { u = 'local-' + Math.random().toString(36).slice(2, 8); sessionStorage.setItem('pp_raid_yo', u); }
    return u;
  }
  let srvLocal = null;   // el servidor de mentira, solo con ?raid=local (lo usa jefe(), el botón DEV)
  let laRed = null;   // la red se crea una vez: la usa la pantalla y, antes de abrirla, el cobro del premio (js/modos/raid/adaptadores/premio.js)
  const red = () => laRed || (laRed = creaRed());
  function creaRed() {
    if (!modoLocal()) return PP_RAID_RED.crea({ rpc: (n, a) => CUENTA.rpc(n, a), hay: () => typeof CUENTA !== 'undefined' && !!CUENTA.usuario });
    const srv = srvLocal = PP_RAID_SERVIDOR_LOCAL_PESTANAS.crea({ reloj: Date.now, cfg: PP_CFG.raid, semilla: 448, almacen: localStorage });
    const yo = usuarioLocal();
    return PP_RAID_RED.crea({ rpc: (n, a) => srv.rpc(n, a, yo), hay: () => true });
  }

  /* ---------- la cámara (pantalla-camara.js) ---------- */
  const { Z_MAX, Z_TOQUE, pon, arrastra, pellizca, animaA, botonMapa, tocaMapa, botonZoom, vistazo, avanzaCamara, mira, bandeja } = PP_RAID_PANTALLA_CAMARA.crea({ R: () => R, activa, vista });
  // dónde va el letrero chico de la racha: arriba a la izquierda del tablero, para no tapar las burbujas que se tocan
  const esquinaRacha = v => ({ x: v.x + 64, y: v.y + 116, s: 0.42 });

  /* ---------- el CEO ---------- */
  // asomado en la CABECERA toda la semana (Pepins 01-12-2026: en el tablero tapaba la esquina); cuando baja a pelear (o ya ha perdido), grande y
  // en medio del tablero
  const ceoGrande = () => PP_RAID_PELEA_VISTA.enPelea(R) || R.humor === 'pelea' || R.humor === 'vencido';
  function sitioCeo() {
    const v = vista(), pelea = PP_RAID_PELEA_VISTA.sitio(R, v);   // a pantalla completa (tarea 488)
    return pelea || { x: 270, y: v.y + 190, tam: 230 };
  }
  // el CEO de la cabecera: tocarlo le hace quejarse (sin jefe fuera no es un golpe)
  function botonCeo() { if (activa() && R.resumen && !R.resumen.jefe.activo && !ceoGrande()) PP_RAID_SUCESOS.tocaCeo(R, 0, 0); }
  // los dos lienzos de la cabecera: el CEO cada fotograma (se mueve y cambia de humor); la moneda del mapa, con los rótulos
  function cabecera(cerca) {
    const chico = !ceoGrande(), l = R.hud.cabecera();
    R.hud.enCabecera(cerca, chico);
    if (!chico) return;
    const c = l.ceo.getContext('2d');
    c.clearRect(0, 0, l.ceo.width, l.ceo.height);
    PP_RAID_CEO_PINTA.pinta(c, { x: 80, y: 86, tam: 150, humor: R.humor || 'chulo', t: performance.now() / 1000, golpe: R.golpe, imagen });
  }
  const dentro = (c, px, py) => px >= c.x && py >= c.y && px < c.x + c.w && py < c.y + c.h;

  /* ---------- los toques ---------- */
  function toca(px, py) {
    if (!activa() || !R.resumen) return;
    // el CEO del tablero solo está cuando se le puede pegar (Pepins 01-12-2026: el resto de la semana va en la cabecera)
    if (R.resumen.jefe.activo && ceoGrande() && dentro(PP_RAID_CEO_PINTA.caja(sitioCeo()), px, py)) { if (!PP_RAID_USA.enCeo(R, px, py)) PP_RAID_SUCESOS.tocaCeo(R, px, py); return; }
    if (PP_RAID_PELEA_VISTA.enPelea(R)) return;   // en la pelea a pantalla completa el tablero queda detrás, a oscuras
    if (R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS && tocaMapa(px, py)) return;
    const celda = CAM.celdaEn(R.cam, vista(), R.zona, px, py);
    if (!celda) return;
    if (R.cam.z < PP_RAID_CERCA.Z_BURBUJAS) { play('select'); animaA(px, py, Z_TOQUE); return; }   // de lejos, tocar acerca a ese sitio
    if (!PP_RAID_USA.enTablero(R, celda[0], celda[1], px, py)) PP_RAID_SUCESOS.toque(R, celda[0], celda[1], px, py);   // con un objeto elegido, lo usa él
  }
  const conDedo = f => e => { if (!activa() || !$pp('#pp-modal').hidden) return; const [x, y] = ppLogico(e); f(e, x, y); };
  function escucha(gestos) {
    PP_CV.addEventListener('pointerdown', conDedo((e, x, y) => gestos.abajo(e.pointerId, x, y, e.timeStamp)));
    PP_CV.addEventListener('pointermove', conDedo((e, x, y) => gestos.mueve(e.pointerId, x, y)));
    const fin = e => { if (R) gestos.arriba(e.pointerId, e.timeStamp); else gestos.suelta(); };
    window.addEventListener('pointerup', fin);   // en la ventana: el dedo puede soltarse encima de un rótulo
    window.addEventListener('pointercancel', () => gestos.suelta());
    PP_CV.addEventListener('wheel', conDedo((e, x, y) => { e.preventDefault(); pellizca(x, y, e.deltaY < 0 ? 1.18 : 1 / 1.18); }), { passive: false });
  }
  // tu cuenta en la raid abierta (burbujas + golpes al jefe): la de la ventana de premios (tarea 489); sin estado aún, 0
  const miCuenta = () => { const s = R && R.sinc.estado(); return s ? s.yo.burbujas + s.yo.golpes : 0; };
  function monta() {
    if (piezas) return piezas;
    const hud = PP_RAID_HUD.crea({ raiz: PP_UI, tr, icono: ppIcono, alCerrar: () => { play('select'); cierra(); }, alZoom: botonZoom, alPedir: b => { play('select'); PP_RAID_CAMINO.comparte(b, () => hud.copiado(tr('Enlace copiado. ¡Pásaselo a tus amigos!'))); }, alOpciones: () => { play('select'); ppOpciones(); },
      alPremios: () => { play('select'); PP_RAID_VENTANA.abre({ cuenta: miCuenta(), raid: R ? R.id : null, red: red() }); },
      objetos: PP_RAID_USA.BOTONES, alObjeto: k => { if (activa()) PP_RAID_USA.pulsa(R, k); }, alAnuncio: k => { if (activa()) PP_RAID_USA.anuncio(R, k); }, alMapa: botonMapa, alCeo: botonCeo });
    const gestos = PP_GESTOS.crea({ alTocar: toca, alArrastrar: arrastra, alPellizcar: pellizca });
    escucha(gestos);
    piezas = { red: red(), hud, gestos };
    return piezas;
  }

  /* ---------- abrir y cerrar ---------- */
  function nueva(id, { red, hud }) {
    const zona = id === 'prueba' ? { ...PP_CFG.raid.prueba.cofres.zona } : { x: 0, y: 0, lado: CAM.LADO };
    const colores = PP_FILAS.map(([h, s, l]) => PP_RAID_LEJOS.hslARgb([h, s, Math.min(80, l + 6)]));   // un punto más pastel que la burbuja: de lejos se ve su brillo, no su borde
    const dibujo = PP_RAID_DIBUJO.crea(zona, creaLienzo, imagen);
    cargaFx();   // los dibujitos del estallido de la superbomba y las estrellitas del CEO
    const programa = (fn, ms) => { const h = setTimeout(fn, ms); return () => clearTimeout(h); };
    const r = {
      id, zona, hud, dibujo, trozosZona: CAM.trozosDeZona(zona), antes: PP_PANT.actual,
      sinc: PP_RAID_SINCRONIA.crea({ red, raid: id, cfg: PP_CFG.raid, reloj: Date.now, programa, clave: claves.nueva, pelea: () => true, visible: () => R === r && PP_PANT.actual === 'raid' && !document.hidden }),
      lejos: PP_RAID_LEJOS.crea({ lienzo: creaLienzo(CAM.LADO, CAM.LADO), dibujo: dibujo.pixeles, colores, zona }),
      // los botones del primer mundo de Pop (bm-boton; si no están, la burbuja de siempre), cada uno con una de sus caritas variadas
      cerca: PP_RAID_CERCA.crea({
        creaLienzo, colores, caras: PP_CARAS.despierta.length,
        imagen: k => imagen('bm-boton-' + PP_COLORES[k] + '-arriba') || imagen('b-' + PP_COLORES[k] + '-arriba'),
        doble: k => imagen('b-' + PP_COLORES[k] + '-doble'),   // la burbuja doble de Pop (la de la nata): necesita dos pops
        cara: (c, cx, cy, r, v) => ppPintaCaraVariada(c, cx, cy, r, PP_CARAS.despierta[v], 1, 0, v),
      }),
      fx: PP_RAID_FX.crea({ azar: Math.random, chispas: (x, y) => PP_CHISPAS.chispas(x, y, Math.random), imagen, combo: ppComboJunto, comboChico: ppComboEn, colorDe: (x, y) => rgb(colores[PP_RAID_LEJOS.indiceColor(x, y, colores.length)]) }),
      voces: PP_RAID_VOCES.crea({ azar: Math.random, tr, di: f => hud.di(f), escribe: m => hud.chat(m) }),
      cam: CAM.entera(vista(), zona), anim: null, vistazo: null, verAlcance: vistazo, mirando: null, saltados: new Set(), pintadas: new Array(256).fill(-1),
      racha: PP_RAID_ZUMO.nueva(), elegido: null, cofres: null, firma: null, nivel: null, humor: null, golpe: 0, resumen: null, avisoRed: false, hudT: 0, mapaAbierto: false,
      vista, abierta: () => R === r,
    };
    return r;
  }
  // por qué no se puede abrir ahora (texto), o '' si se puede
  function pega() {
    if (R || abriendo || cerrando) return 'La raid ya está abierta';
    if (PP_PANT.actual !== 'titulo' && PP_PANT.actual !== 'mapa') return 'Abre la raid desde la portada o desde el camino';
    return '';
  }
  // abre la raid; devuelve un aviso (texto) si no se puede
  function abre(id = null) {
    const pero = pega();
    if (pero) return pero;
    const p = monta();
    const r = nueva(id, p);
    R = r;
    r.lejos.todo(r.sinc.tablero());
    r.quita = r.sinc.escucha((nombre, datos) => { PP_RAID_SUCESOS.recibe(r, nombre, datos); PP_RAID_USA.recibe(r, nombre, datos); });
    ppIrA('raid');
    p.hud.muestra(true);
    PP_RAID_CAMINO.consejo('raid');   // la primera vez, el primero de los 4 globos de Lola (los demás, al acercarte, sin toques y con el jefe: js/comun/pantallas/lola.js)
    mira();
    r.sinc.arranca();
    return '';
  }
  // cierra la raid; `vuelve` = volver a la pantalla de antes (falso cuando ya se ha ido a otra: fuera())
  async function cierra(vuelve = true) {
    const r = R;
    if (!r) return;
    R = null;
    piezas.hud.muestra(false);
    piezas.gestos.suelta();
    if (vuelve) ppIrA(r.antes);
    PP_RAID_PREMIO.repasa();   // el camino vuelve a mirar si hay premio por cobrar (js/modos/raid/adaptadores/premio.js)
    cerrando = true;
    try { await r.sinc.cierra(); } finally { cerrando = false; }   // manda la tanda de toques que quedara (los cofres y objetos confirmados aún se cuentan)
    r.quita();
  }
  // el juego cambia de pantalla por su cuenta con la raid abierta (lo avisa ppIrA): se cierra sin volver a ningún sitio
  function fuera() { if (R) cierra(false); }
  // rehace la raid de prueba (solo rol alfa) y la abre; devuelve un aviso si falla. Primero mira si se puede abrir: rehacerla borra la anterior
  async function prueba() {
    const pero = pega();
    if (pero) return pero;
    abriendo = true;
    const res = await monta().red.prueba();
    abriendo = false;
    if (!res.ok) return 'No se pudo: ' + res.error;
    return abre('prueba');
  }
  // solo para probar (panel DEV, rol alfa; tarea 460): pone a cero mis objetos usados en la raid de la semana (servidor/212) y la abre. Lo
  // descontado del inventario en esa raid (la libreta de PP_RAID_SUCESOS) vuelve también a cero: si no, el siguiente estado descontaría mal
  async function reinicia() {
    if (R) await cierra();   // primero se cierra la que esté abierta (si no, pega() diría «La raid ya está abierta»)
    const pero = pega();
    if (pero) return pero;
    const res = await monta().red.reinicia(null);
    if (!res.ok) return 'No se pudo: ' + res.error;
    const cuenta = PP_RAID_SUCESOS.cuentaDe(res.datos.id + ':' + res.datos.inicio);
    cuenta.gastados = PP_RAID_OBJETOS.cero();
    ppGuarda();
    return abre(null);
  }

  // solo para probar (panel DEV, tarea 487) y solo con ?raid=local: la raid de prueba DE ESTE NAVEGADOR casi vacía y con el jefe CEO ya fuera
  // (pop_raid_dev_jefe, que solo tiene el servidor de mentira). La raid de verdad y la de prueba del servidor no se tocan
  async function jefe() {
    if (!modoLocal()) return 'Solo con ?raid=local en la dirección';
    if (R) await cierra();
    const pero = pega();
    if (pero) return pero;
    red();
    try {
      srvLocal.llama('pop_raid_dev_jefe', {}, usuarioLocal());
    } catch (e) { return 'No se pudo: ' + e.message; }
    return abre('prueba');
  }

  /* ---------- cada fotograma ---------- */
  function rotulos(dt) {
    R.hudT -= dt;
    if (R.hudT > 0) return;
    R.hudT = HUD_CADA;
    const s = R.sinc.estado(), v = vista();
    if (!s) return;
    const cuenta = s.yo.burbujas + s.yo.golpes;
    R.hud.estado(s, { cuenta, partes: PP_RAID_SEMANA.partes(PP_RAID_SEMANA.queda(s.fin, s.ahora)), paradas: PP_RAID_PREMIOS.paradas(cuenta, PP_CFG.raid) });
    R.hud.objetos(PP_RAID_USA.lista(R));
    R.hud.zoom(R.cam.z >= Z_MAX - 0.01, R.cam.z <= CAM.zMin(v, R.zona) + 0.001);
    PP_RAID_MINIMAPA.moneda(R.hud.cabecera().mapa, { lienzo: R.lejos.lienzo, zona: R.zona });
  }
  // el color del marco: el de la bandeja que tengas puesta (Tienda → bandejas, js/comun/dibujo/bandeja.js); con la arcoíris, el rosa de las ventanas de Pop
  function colorMarco() {
    const B = ppBandejaActual();
    if (!B.filas) return '#ff9ccf';
    const [h, s, l] = B.filas[0];
    return `hsl(${h} ${s}% ${Math.min(84, l)}%)`;
  }
  // el marco de la bandeja, como el de las ventanas de Pop: sombra rosa, borde del color de tu bandeja, filo blanco
  function marco(c, b) {
    const caja = (col, m, dy, r) => { c.fillStyle = col; c.beginPath(); c.roundRect(b.x - m, b.y - m + dy, b.w + m * 2, b.h + m * 2, r); c.fill(); };
    caja('rgba(196, 58, 132, 0.3)', 12, 9, 30);
    caja(colorMarco(), 12, 0, 30);
    caja('#fff', 6, 0, 24);
  }
  // la variante del dibujo de cerca de la casilla viva (x, y): su tipo de trozo, los pops que le quedan y si es sorpresa (cerca-tipos.js)
  const aspecto = (x, y) => PP_RAID_CERCA_TIPOS.variante(R.sinc.tipoEn(x, y), R.sinc.aguante(x, y), R.sinc.sorpresaEn(x, y) !== undefined, R.sinc.popEn(x, y) || 0);
  function tablero(c, v, dt) {
    const cerca = R.cam.z >= PP_RAID_CERCA.Z_BURBUJAS, b = bandeja(v);
    marco(c, b);
    c.save();
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 18); c.clip();
    R.cerca.pinta(c, { cam: R.cam, vista: v, zona: R.zona, tablero: R.sinc.tablero(), lejos: R.lejos.lienzo, dibujo: R.dibujo, escala: PP_V.sc * PP_V.dpr, aspecto });
    R.fx.pintaPops(c, R.cam, v);
    R.fx.pintaCofres(c, R.cam, v);
    R.fx.pintaFiestas(c, R.cam, v, PP_CFG.raid.objetos.superbomba);   // la fiesta de la superbomba, del tamaño de su alcance, dentro del marco
    c.restore();
    if (!cerca) R.mapaAbierto = false;
    if (R.mapaAbierto) PP_RAID_MINIMAPA.pinta(c, v, { lienzo: R.lejos.lienzo, zona: R.zona, vis: CAM.visibles(R.cam, v, R.zona) });
    cabecera(cerca);
    const pelea = PP_RAID_PELEA_VISTA.enPelea(R);
    R.hud.enPelea(pelea);   // el chat, en pequeño mientras pelea el CEO
    if (pelea) PP_RAID_PELEA_VISTA.pinta(c, R, v, dt, imagen);
    else PP_RAID_PELEA_VISTA.sinPelea();
    if (!pelea && ceoGrande()) PP_RAID_CEO_PINTA.pinta(c, { ...sitioCeo(), humor: R.humor || 'chulo', t: performance.now() / 1000, golpe: R.golpe, imagen });
  }
  function pinta(c, t, dt) {
    ppPintaFondo(c, 'fondo-jefe', t);   // el salón de los jefes, como en los duelos
    if (!R) return;
    const v = vista();
    avanzaCamara(dt);
    pon(R.cam);   // por si la ventana ha cambiado de tamaño
    R.fx.avanza(dt);
    R.voces.avanza(dt, R.humor || 'chulo');
    R.golpe = Math.max(0, R.golpe - dt * 3);
    mira();
    R.lejos.vuelca();
    const [sx, sy] = R.fx.sacudida();
    c.save(); c.translate(sx, sy);
    tablero(c, v, dt);
    R.fx.pintaParts(c, PP_AHORRO.pasoParticulas());   // con «Ahorro de batería», la mitad (js/comun/partida/ahorro-juego.js)
    R.fx.pintaTextos(c, texto);
    R.fx.pintaRacha(c, { arriba: v.y + 10, abajo: v.y + v.h - 90 }, esquinaRacha(v));   // el letrero de combos de los niveles: chico en la esquina; en los hitos, grande junto al toque
    c.restore();
    rotulos(dt);
  }

  return Object.freeze({ abre, cierra, fuera, prueba, reinicia, jefe, pinta, red, local: modoLocal, abierta: () => !!R, estado: () => (R ? { cam: R.cam, resumen: R.sinc.estado(), fx: R.fx.cuenta(), humor: R.humor } : null) });
})();

;
// Fans of Pop · RAID, el premio final (adaptador de pantalla, tarea 448, nodo n6, ADR 243): cuándo se cobra el premio de una raid y su ventana,
// con las de Pop (ppAbre, ppPremioCandyHtml) y el jefe CEO del juego. El cobro en sí es de PP_RAID_COBRO (js/modos/raid/aplicacion/cobro.js).
// · alEstado(r, s): lo llama la raid abierta con cada estado (js/modos/raid/adaptadores/sucesos.js). Si ha terminado (jefe vencido o semana pasada)
//   y hay algo tuyo sin cobrar, deja ver un momento la fiesta, cobra y enseña la ventana; sin red, lo vuelve a intentar mientras siga abierta.
// · alCamino(): lo llama el botón del camino cada vez que se pinta; pregunta UNA vez por sesión si quedó sin cobrar la raid de la semana pasada
//   (el servidor la guarda 7 días; resuelta, se apunta en SAVE.raidAnterior y no se pregunta más) y, si jugaste la de esta semana, si ya acabó.
//   Se repasa cada 10 minutos y al cerrar la raid (repasa()), por si la de esta semana acaba con el juego abierto.
// · hay(): ¿queda un premio por cobrar? (el punto rojo del botón del camino). · anterior(luego): si lo hay de la raid pasada, lo cobra, enseña
//   su ventana y al cerrarla llama a `luego` (abrir la raid de esta semana); devuelve false si no había nada que hacer.
// Lee de Pop: SAVE, ppGuarda, ppDaAyuda, PP_SRV, PP_MI, ppPerfilMuestra, ppAbre, ppCierra, ppBoton, ppIcono, ppPremioCandyHtml, ppFlota, ppVibra, play,
// PP_PANT, PP_CFG, $pp, tr.
'use strict';
const PP_RAID_PREMIO = (() => {
  const FIESTA_MS = 1800, FIESTA_KO_MS = 3800, REINTENTO_MS = 8000, REINTENTOS = 5, HUECO_MS = 600, HUECOS = 300, OTRA_VEZ_MS = 60000, REPASO_MS = 600000;
  const SITIOS = Object.freeze(['raid', 'mapa', 'titulo']);   // donde puede salir la ventana (nunca en mitad de un nivel)
  const pend = [];        // premios por cobrar que se conocen: { raid, firma, anterior }
  let C = null, proxima = 0, ocupado = false;
  const cobro = () => C || (C = PP_RAID_COBRO.crea({
    red: PP_RAID_PANTALLA.red(), cuenta: PP_RAID_SUCESOS.cuentaDe, cobrada: PP_RAID_SUCESOS.cobrada, guarda: () => ppGuarda(),
    paga: (n, ayudas) => { SAVE.monedas += n; for (const k in ayudas) ppDaAyuda(k, ayudas[k]); },
    tipos: Object.keys(PP_CFG.ayudas).filter(k => !PP_CFG.ayudas[k].nim && !PP_CFG.ayudas[k].esc),   // las ayudas que puede dar un escalón (tarea 497)
    alCobrar: () => { if (!local()) PP_SRV.arranca(); },   // las perlas y el marco ya están en el servidor: se pide el saldo
  }));
  const apunta = (raid, firma, anterior) => { if (!pend.some(p => p.firma === firma)) pend.push({ raid, firma, anterior }); };
  const hay = () => pend.some(p => !PP_RAID_SUCESOS.cobrada(p.firma));
  const local = () => PP_RAID_PANTALLA.local();
  // cobra y devuelve SIEMPRE un resultado. Si el servidor dice que falta el monedero de perlas (aún sin abrir), lo abre y prueba otra vez
  async function cobra(raid, firma) {
    try {
      let res = await cobro().cobra(raid, firma);
      if (!res.ok && res.error === 'sin_monedero' && !local() && await PP_SRV.arranca()) res = await cobro().cobra(raid, firma);
      return res;
    } catch (e) {
      console.warn('Pop: el cobro de la raid ha fallado', e);
      return { ok: false, error: 'fallo', fin: false };
    }
  }

  /* ---------- la ventana ---------- */
  function marco() {
    const d = document.createElement('div'); d.className = 'pp-raid-cobro-marco';
    const m = ppPerfilMuestra('marco', PP_MI.dato('marco', 'raid'), 84);
    if (m) d.appendChild(m);
    d.insertAdjacentHTML('beforeend', `<p class="pp-sub"><b>${tr('¡Marco de la raid!')}</b><br><small>${tr('Póntelo en Mi perfil.')}</small></p>`);
    return d;
  }
  function ventana(p, anterior, alCerrar) {
    play('ppVictoria'); ppVibra([20, 30, 20]);
    const vencido = p.extra > 0;   // el extra solo se da si se vació el tablero
    const t = ppAbre(`<h2>${tr(anterior ? 'Premio de la raid pasada' : '¡Premio de la raid!')}</h2>
      <div class="pp-cofre">${ppIcono('sl-ceo', 104, '#ffd64a')}</div>
      <p class="pp-sub">${tr(vencido ? '¡Vaciamos el tablero entre todos y vencimos al CEO!' : 'Se acabó la semana y quedaron burbujas. ¡La próxima lo vaciamos!')}</p>
      <p class="pp-sub"><b>${tr('Has llegado al premio {n} de {t}', { n: p.nivel, t: PP_CFG.raid.escalones.length })}</b></p>
      ${ppPremioCandyHtml({ monedas: p.monedas, perlas: p.perlas, ayudas: p.ayudas }, 40)}
      ${p.extra ? `<p class="pp-sub"><small>${tr('Con {n} monedas de regalo por vaciar el tablero', { n: p.extra })}</small></p>` : ''}`);
    t.classList.add('pp-raid-cobro');
    if (p.marco) t.appendChild(marco());
    t.appendChild(ppBoton(tr('¡GENIAL!'), 'pp-btn', () => { ppCierra(); if (alCerrar) alCerrar(); }));
  }
  // la enseña cuando haya sitio: sin otra ventana delante y en la raid o el camino. El premio ya está dado; si tarda demasiado, se deja
  function ensena(p, anterior, alCerrar, quedan = HUECOS) {
    if ($pp('#pp-modal').hidden && SITIOS.includes(PP_PANT.actual)) { ventana(p, anterior, alCerrar); return; }
    if (quedan > 0) setTimeout(() => ensena(p, anterior, alCerrar, quedan - 1), HUECO_MS);
  }

  /* ---------- dentro de la raid ---------- */
  // si la raid se cierra antes, se deja: el punto rojo del camino lo recuerda y al volver a entrar se cobra
  async function cobraAbierta(r, raid, quedan = REINTENTOS) {
    if (!r.abierta()) return;
    const res = await cobra(raid, r.firma);
    if (res.ok) { if (!res.repetido) ensena(res.premio, false, null); return; }
    if (!res.fin && quedan > 0) setTimeout(() => cobraAbierta(r, raid, quedan - 1), REINTENTO_MS);
  }
  function alEstado(r, s) {
    if (r.premio || !r.firma || !PP_RAID_PREMIOS.porCobrar(s) || PP_RAID_SUCESOS.cobrada(r.firma)) return;
    r.premio = true;
    apunta(s.id, r.firma, false);
    setTimeout(() => cobraAbierta(r, s.id), PP_RAID_PELEA_VISTA.enPelea(r) ? FIESTA_KO_MS : FIESTA_MS);   // con la pelea, deja ver el K.O. (tarea 488)
  }

  /* ---------- desde el camino ---------- */
  const jugada = lunes => Object.keys(SAVE.raidCuentas || {}).some(f => f.startsWith(lunes + ':') && !PP_RAID_SUCESOS.cobrada(f));
  // la raid pasada ya está resuelta (cobrada o sin nada): no se pregunta más. Con el servidor de mentira (?raid=local) no se apunta: la
  // partida guardada es la de verdad
  const resuelta = lunes => { if (!local() && SAVE.raidAnterior !== lunes) { SAVE.raidAnterior = lunes; ppGuarda(); } };
  // true si todo quedó mirado; false si algo hay que volver a mirarlo pronto (sin red, sin cuenta aún, o el servidor aún la da por abierta)
  async function mira() {
    const ant = PP_RAID_CAMINO.lunes(1), hoy = PP_RAID_CAMINO.lunes(0);
    let bien = true;
    if (ant && SAVE.raidAnterior !== ant) {
      const m = await cobro().mira(ant);
      if (m.que === 'pendiente') apunta(m.raid, m.firma, true);
      else if (m.que === 'nada') resuelta(ant);
      else bien = false;
    }
    if (hoy && jugada(hoy)) {
      const m = await cobro().mira(hoy);
      if (m.que === 'pendiente') apunta(m.raid, m.firma, false);
      else if (m.que === 'fallo') bien = false;
    }
    return bien;
  }
  // se repasa de vez en cuando (la raid de esta semana puede acabar con el juego abierto) y antes si algo falló
  function alCamino() {
    if (Date.now() < proxima) return;
    proxima = Infinity;
    const luego = bien => { proxima = Date.now() + (bien ? REPASO_MS : OTRA_VEZ_MS); };
    mira().then(luego, e => { console.warn('Pop: no se pudo mirar el premio de la raid', e); luego(false); });
  }
  const repasa = () => { if (proxima !== Infinity) proxima = 0; };   // al cerrar la raid: el camino vuelve a mirar ya
  const enCamino = () => $pp('#pp-modal').hidden && (PP_PANT.actual === 'mapa' || PP_PANT.actual === 'titulo');
  function anterior(luego) {
    if (ocupado) return true;
    const p = pend.find(x => x.anterior && !PP_RAID_SUCESOS.cobrada(x.firma));
    if (!p) return false;
    ocupado = true;
    cobra(p.raid, p.firma).then(res => {
      ocupado = false;
      if (res.ok || res.fin) resuelta(p.raid);
      // la raid se abre después solo si el jugador sigue donde tocó el botón: si ya se ha ido a otra cosa, no se le abre por sorpresa
      if (res.ok && !res.repetido) { if (enCamino()) ventana(res.premio, true, luego); else ensena(res.premio, true, null); return; }
      if (!enCamino()) return;
      if (!res.ok && !res.fin) ppFlota(tr(res.error === 'sin_red' ? 'Sin conexión: el premio de la raid pasada te espera.' : 'El premio de la raid pasada no se ha podido cobrar ahora. Te espera.'), 270, 300, '#ff8a2a');
      luego();
    }).catch(e => console.warn('Pop: el premio de la raid pasada no se pudo enseñar', e));
    return true;
  }
  return Object.freeze({ alEstado, alCamino, repasa, hay, anterior, ventana });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_PREMIO;

;
// Fans of Pop · RAID, la entrada desde el camino (adaptador de pantalla, tarea 448, nodo n5, ADR 243): el botón del lateral del camino, el
// enlace `?raid=1` que abre la raid al llegar y el botón de compartir de cuando te quedas sin toques. Abierta para todos.
// · disponible(): con su nivel ganado (también para vender la superbomba en la tienda). · boton(L): pinta el botón en el lateral (lo llama ppPintaLateral, js/comun/tienda/ofertas.js); lleva
//   punto rojo mientras no hayas abierto la raid de esta semana o quede un premio de raid por cobrar; en una partida nueva se abre al ganar el nivel 13 y Lola la estrena con una bomba. · entra(): abre la raid de la semana y apunta la visita (antes, el premio sin cobrar de la raid pasada). · lunes(atras): el id de la raid de esta semana o de `atras` semanas antes.
// · enlaceArranca(): lo llama el arranque (js/principal.js). · comparte(boton, copiado): el toque de PEDIR AYUDA (comparte, copia, y entonces llama a `copiado`, o enseña el enlace).
// · ayuda(): el párrafo de la raid para «Cómo se juega» ('' si aún no la tienes). · consejo(k): un globo de Lola de la raid, si está libre.
// Lee de Pop: ppPrimerosLado, ppPrimerosVe, ppPrimerosToca, SAVE, ppGuarda, ppIcono, ppPintaLateral, ppPedirComparte, ppFlota, PP_PANT, $pp, play, tr.
'use strict';
const PP_RAID_CAMINO = (() => {
  const ESPERA_MS = 500, INTENTOS = 120, ARRANQUE_MS = 2600;   // el enlace espera al arranque, como los botones de la portada (js/principal.js)
  // ¿tiene este jugador la raid a mano? En una partida nueva, ya ganado su nivel (lo mismo que decide si sale el botón del camino)
  const disponible = () => ppPrimerosVe('raid');
  const hoy = () => new Date(typeof HORA !== 'undefined' ? HORA.ahora() : Date.now()).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
  const lunes = (atras = 0) => PP_RAID_SEMANA.lunes(hoy(), atras);
  const texto = () => tr('¡Me he quedado sin toques en la raid de Fans of Pop! Ven a hacer pop conmigo.');

  // abre la raid de la semana; si no se puede, lo dice
  function abreRaid() {
    const pero = PP_RAID_PANTALLA.abre(null);
    if (pero) { ppFlota(tr(pero), 270, 300, '#ff8a2a'); return false; }
    if (SAVE.raidVista !== lunes()) { SAVE.raidVista = lunes(); ppGuarda(); }
    return true;
  }
  // el botón del camino: si quedó sin cobrar el premio de la raid pasada, primero su ventana y al cerrarla, la raid de esta semana
  const entra = () => PP_RAID_PREMIO.anterior(abreRaid) || abreRaid();
  function boton(L) {
    PP_RAID_ANUNCIO_COLA.alCamino();   // el anuncio visto sin red que espera en la partida se vuelve a mandar (js/modos/raid/adaptadores/anuncio-cola.js)
    PP_RAID_PREMIO.alCamino();   // una vez por sesión: ¿hay un premio de raid por cobrar? (js/modos/raid/adaptadores/premio.js)
    const aviso = ppPrimerosVe('raid') && (PP_RAID_ENLACE.nueva(SAVE.raidVista, lunes()) || PP_RAID_PREMIO.hay());
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'pp-lado pp-lado-raid' + (aviso ? ' pp-aviso' : '');
    b.innerHTML = `<span class="pp-lado-raid-luz"></span>${ppIcono('sl-ceo', 70, '#ffd64a')}<b>${tr('Raid')}</b>`;
    b.style.setProperty('--fase', -(Date.now() % 18000) / 1000 + 's');   // el lateral se repinta cada segundo: las animaciones siguen donde iban (css/raid.css)
    b.onclick = () => { play('select'); entra(); };
    L.appendChild(ppPrimerosLado(b, 'raid'));   // en una partida nueva, cerrada con candado hasta ganar su nivel (PP_CFG.primeros, js/comun/pantallas/primeros-pasos-juego.js)
  }
  const enCamino = () => PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa';
  const libre = () => enCamino() && $pp('#pp-modal').hidden;
  // con ?raid=1 en la dirección: cuando la portada o el camino estén libres (sin otra ventana), se abre la raid y se quita de la barra
  async function enlaceArranca() {
    if (!PP_RAID_ENLACE.pide(location.search)) return;
    await new Promise(ok => setTimeout(ok, ARRANQUE_MS));
    // si hay otra ventana delante se espera un poco; si el jugador se va a jugar (o tarda), el enlace se da por perdido: no se le abre luego por sorpresa
    for (let k = 0; k < INTENTOS && enCamino() && !libre(); k++) await new Promise(ok => setTimeout(ok, ESPERA_MS));
    history.replaceState(null, '', location.pathname + PP_RAID_ENLACE.limpia(location.search) + location.hash);
    if (libre() && ppPrimerosToca('raid')) entra();   // aún con candado: Lola dice a qué nivel se abre
  }
  const comparte = (b, copiado) => ppPedirComparte(b, PP_RAID_ENLACE.url(location.origin + location.pathname), texto(), copiado);
  // el párrafo de la raid en «Cómo se juega» (ppAyuda, js/comun/pantallas/pantallas.js): solo si ya la tienes abierta
  const ayuda = () => (ppPrimerosVe('raid') ? `<p class="pp-sub">${tr('La RAID: un tablero enorme que vaciamos entre todos en una semana. Gasta tus toques (se recargan solos), abre cofres, usa tus ayudas y vence al jefe CEO. Cuantas más burbujas hagas pop, mejor premio.')}</p>` : '');
  // un consejo de Lola de la raid (js/comun/pantallas/lola.js), solo si Lola está libre: si no, se deja para otra vez (sin apuntarlo como visto) en vez de
  // ponerlo en su cola, que solo se vacía al empezar un nivel y lo soltaría allí, fuera de sitio
  const consejo = (k, saltados) => { if (!PP_LOLA.actual && !PP_LOLA.cola.length) { ppTutorial(k); if (saltados && SAVE.sinConsejos) saltados.add(k); } };   // `saltados` (opcional): apunta los que Lola calla por tener los consejos apagados
  return Object.freeze({ disponible, lunes, boton, entra, enlaceArranca, comparte, ayuda, consejo });
})();
if (typeof module !== 'undefined') module.exports = PP_RAID_CAMINO;

;
// Fans of Pop · RAID, su puerto (adaptador; ADR 285): lo que común le puede pedir a la raid (js/comun/pantallas/modos.js) y los avisos que escucha.
// · disponible(): abierta y con su nivel ganado (el pase dorado
//   y la tienda, para la superbomba) · botonLateral(L): su botón en el lateral del camino (js/comun/tienda/ofertas.js) · atras(): el botón atrás
//   con la raid delante cierra la raid, como su X (js/comun/pantallas/atras.js).
// Escucha 'pp-ir-a' (irse a otra pantalla con la raid abierta la cierra) y 'pp-como-se-juega' (su párrafo de «Cómo se juega», si ya la tienes).
// Todo lo hace js/modos/raid/adaptadores/camino.js (PP_RAID_CAMINO) y js/modos/raid/adaptadores/pantalla.js (PP_RAID_PANTALLA).
'use strict';
PP_MODOS.apunta('raid', {
  disponible: () => PP_RAID_CAMINO.disponible(),
  botonLateral: L => PP_RAID_CAMINO.boton(L),
  atras: () => PP_RAID_PANTALLA.cierra(),
});
hook('pp-ir-a', p => { if (p !== 'raid') PP_RAID_PANTALLA.fuera(); });
hook('pp-como-se-juega', () => PP_RAID_CAMINO.ayuda());

;
// Fans of Pop · RAID, los botones del panel DEV (tarea 448, nodo n4; solo alfa y localhost): «Raid de prueba» rehace en el servidor la raid
// pequeña de pruebas (48x48 burbujas, depósito de 200 toques y jefe de 200; pide rol alfa) y la abre, y «Ver la raid de la semana» abre la de
// verdad, «Ver el jefe final» (tarea 487) deja la raid de prueba de ESTE navegador (?raid=local) casi vacía y con el jefe CEO fuera, y
// «Reiniciar mis objetos de la semana» pone a cero los objetos que has usado en ella (superbombas incluidas) para seguir probando. Se apuntan
// en UTILIDADES_JUEGO (js/dev/dev.js), que el panel DEV de core pinta detrás de «Este juego».
'use strict';
UTILIDADES_JUEGO.push({ titulo: 'Raid entre todos', atajos: [{ texto: 'Raid de prueba', hazlo: () => PP_RAID_PANTALLA.prueba() }], pinta(caja) {
  const estado = Object.assign(document.createElement('p'), { textContent: tr('Ábrela desde la portada o desde el camino. La de prueba se rehace cada vez (48x48 burbujas, 200 toques, jefe de 200).'), style: 'margin:4px 0;color:#9fd4e6' });
  const fila = document.createElement('div'); fila.className = 'fila';
  const boton = (txt, f) => fila.append(Object.assign(document.createElement('button'), { textContent: tr(txt), onclick: async () => {
    estado.textContent = tr('Abriendo…');
    const aviso = await f();
    estado.textContent = aviso || tr('Abierta: cierra este panel para verla.');
  } }));
  // «Ver el jefe final» necesita el servidor de mentira (?raid=local): si no está, recarga la página con él y hay que volver a pulsarlo
  const verJefe = () => {
    if (PP_RAID_PANTALLA.local()) return PP_RAID_PANTALLA.jefe();
    const u = new URL(location.href);
    u.searchParams.set('raid', 'local');
    location.href = u.href;
    return tr('Recargando en modo local (solo este navegador): abre otra vez el panel DEV y pulsa «Ver el jefe final».');
  };
  boton('Raid de prueba', () => PP_RAID_PANTALLA.prueba());
  boton('Ver la raid de la semana', () => PP_RAID_PANTALLA.abre(null));
  boton('Ver el jefe final', verJefe);   // tarea 487: solo en este navegador (?raid=local); la raid de todos no se toca
  boton('Reiniciar mis objetos de la semana', () => PP_RAID_PANTALLA.reinicia());   // vuelven las 5 superbombas y demás (servidor/212, tarea 460; tope de 5 desde la 470)
  caja.append(estado, fila);
} });

;
// Fans of Pop · la utilidad «Medidor por partes» del panel DEV (alfa y desarrollo): enciende el medidor (js/comun/dibujo/medidor-partes.js), enseña
// los ms de JS que se lleva cada parte del dibujo de un nivel y deja quitar partes para ver en el
// contador de fps cuál hace caer los fps en ese aparato. Lo quitado vuelve al apagar el medidor o al recargar.
'use strict';
const PP_MEDIDOR_NOMBRES = Object.freeze({ fondo: 'Fondo y flotantes', bandeja: 'Bandeja', burbujas: 'Burbujas y caritas', arcoiris: 'Burbuja arcoíris', marcador: 'Marcador y equipo', efectos: 'Partículas y ataques', cortinilla: 'Cortinilla de jefe' });
UTILIDADES_JUEGO.push({ titulo: 'Medidor por partes', pinta(caja) {
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props), M = PP_MEDIDOR;
  caja.append(el('p', { textContent: tr('Juega el nivel, el duelo o la memoria que va mal con el medidor encendido. Los ms son lo que tarda el JS de cada parte; lo que cuesta en la gráfica no sale ahí: quita partes y mira cuánto suben los fps en el contador.'), style: 'margin:4px 0;color:#9fd4e6' }));
  const fila = el('div', { className: 'fila' }), tabla = el('div', { style: 'font:12px/1.5 monospace' });
  const enciende = el('button', { onclick: () => { M.poner(!M.activo); if (!M.activo) { M.PARTES.forEach(p => M.quita(p, false)); } pinta(); } });
  fila.append(enciende); caja.append(fila, tabla);
  function linea(r) {
    const b = el('button', { textContent: r.quitada ? tr('Volver a pintar') : tr('Quitar'), onclick: () => { M.quita(r.parte, !r.quitada); pinta(); }, disabled: !M.activo });
    const d = el('div', { className: 'fila' }); d.append(el('span', { textContent: `${tr(PP_MEDIDOR_NOMBRES[r.parte])}: ${r.quitada ? tr('quitada') : r.ms.toFixed(2) + ' ms'}`, style: 'min-width:16em;display:inline-block' }), b);
    return d;
  }
  function pinta() {
    enciende.textContent = M.activo ? tr('Apagar el medidor (vuelve todo)') : tr('Encender el medidor');
    const filas = M.lee(), total = filas.reduce((s, r) => s + r.ms, 0);
    tabla.replaceChildren(...(M.activo ? [...filas.map(linea), el('div', { textContent: `${tr('Total JS:')} ${total.toFixed(2)} ms · fps: ${typeof RENDIMIENTO !== 'undefined' && RENDIMIENTO.fps ? Math.round(RENDIMIENTO.fps) : '—'}` })] : []));
  }
  pinta();
  const reloj = setInterval(() => { if (!caja.isConnected) { clearInterval(reloj); return; } pinta(); }, 1000);
} });

;
// Fans of Pop · ESCENARIOS, las reglas (dominio puro, tareas 404 y 400, ADR 247): qué escenarios juegan solas las pruebas (rendimiento,
// smoke y comparador), en qué modos, cuándo se da por acabado cada uno y en qué ronda falla la memoria. Sin reloj, azar, DOM ni partida:
// el adaptador lee la pantalla y le pasa una `vista` plana.
'use strict';
const PP_ESCENARIOS_R = (() => {
  // los equipos que se ponen en un escenario (modo Niveles, todos a 5 estrellas): el «explosivo» junta a los que más pops hacen solos
  // (Lluvia: astro, ceo y algodón; Saltito: bunny; Buen comienzo: ardilla), para medir el nivel con muchas explosiones y combos
  const EQUIPOS = Object.freeze({ explosivo: Object.freeze(['astro', 'ceo', 'algodon', 'bunny', 'ardilla']) });
  // qué se juega: tres tableros de nivel (por lado), el de lado 5 con el equipo explosivo, las dos pantallas del final (la victoria dos veces:
  // ya abierta y al abrirse), el duelo y la memoria
  const ESCENARIOS = Object.freeze([
    Object.freeze({ id: 'lado4', tipo: 'nivel', lado: 4 }),
    Object.freeze({ id: 'lado5', tipo: 'nivel', lado: 5 }),
    Object.freeze({ id: 'lado6', tipo: 'nivel', lado: 6 }),
    Object.freeze({ id: 'equipo', tipo: 'nivel', lado: 5, equipo: 'explosivo' }),
    Object.freeze({ id: 'victoria', tipo: 'victoria', lado: 5 }),
    Object.freeze({ id: 'derrota', tipo: 'derrota', lado: 5 }),
    Object.freeze({ id: 'duelo', tipo: 'duelo', lado: 0 }),
    Object.freeze({ id: 'memoria', tipo: 'memoria', lado: 0 }),
    Object.freeze({ id: 'entrada', tipo: 'entrada', lado: 5 }),   // como la victoria, pero se mide justo cuando se abre su ventana (tarea 458); la última, para no cambiar lo que juegan las demás en el comparador
  ]);
  // 'sigue': nunca acaba (la prueba de rendimiento mide sin parar); 'final': se juega hasta la pantalla de fin (smoke y comparador)
  const MODOS = Object.freeze({ sigue: 'sigue', final: 'final' });
  // la memoria que se juega: mundo y dificultad fijos y la ronda en que falla a propósito en modo 'final' (en 'sigue' no falla)
  const MEMORIA = Object.freeze({ mundo: 0, dif: 'facil', fallaEn: 3 });
  const fallaEn = modo => (modo === MODOS.final ? MEMORIA.fallaEn : null);
  // cuándo ha llegado un escenario a su fin, según lo que se ve (`vista`): { panelVictoria, modalAbierto, dueloFin (null | 'gana' | 'pierde'),
  // memoriaFase }. Solo en modo 'final'; en 'sigue' nunca (el que mueve la prueba reentra o reinicia).
  // · nivel y victoria: el panel de victoria. Un nivel que se gana lo abre; el bot lo juega resolviendo.
  // · derrota: la ventana de derrota abierta.
  // · duelo: ppDueloFin deja `fin` y abre la ventana del resultado: las dos cosas.
  // · memoria: con `limpio` no sale la ventana de seguir sino la del resultado (ppMemResultado): fase 'fin' y ventana abierta.
  const FINES = Object.freeze({
    nivel: v => v.panelVictoria,
    victoria: v => v.panelVictoria,
    entrada: v => v.panelVictoria,
    derrota: v => v.modalAbierto,
    duelo: v => v.dueloFin != null && v.modalAbierto,
    memoria: v => v.memoriaFase === 'fin' && v.modalAbierto,
  });
  const acabado = (tipo, modo, vista) => modo === MODOS.final && !!FINES[tipo] && !!FINES[tipo](vista);
  // ms entre toques del bot en cada tipo: el nivel y el duelo, tranquilos; victoria y derrota, deprisa para llegar al final; la memoria
  // toca algo más rápido que lo que dura una luz (0,34 a 0,62 s, PP_CFG.memoria) para que el reloj de la melodía no se pare esperando
  // la entrada toca cada 40 ms para ver la ventana de victoria casi en cuanto sale (su parón está en los primeros fotogramas)
  const RITMO = Object.freeze({ nivel: 400, victoria: 120, entrada: 40, derrota: 100, duelo: 400, memoria: 300 });
  const ritmo = tipo => RITMO[tipo] || RITMO.nivel;
  const de = id => ESCENARIOS.find(e => e.id === id) || null;
  return Object.freeze({ ESCENARIOS, EQUIPOS, MODOS, MEMORIA, fallaEn, RITMO, ritmo, acabado, de });
})();
if (typeof module !== 'undefined') module.exports = PP_ESCENARIOS_R;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, las reglas (dominio puro, tarea 404): qué escenarios juega sola la prueba, qué variantes mide
// en cada uno (todo, con ahorro y quitando una parte del dibujo cada vez), el plan de pasos, el resumen de fps de un paso y cómo se leen
// dos tandas (y el paso de arranque, que va aparte: no son fps): qué parte cuesta más en cada escenario y qué ha empeorado de una tanda a otra. Un escenario ruidoso (el duelo) repite
// sus variantes y se queda con la mediana; los fotogramas de más de 1 s son pausas (pantalla apagada, cambio de app) y se cuentan aparte. Sin reloj, azar, DOM ni partida:
// lo mueve js/dev/banco-juego.js y lo usa también el guion de Chrome (herramientas/pruebas/pop/banco.mjs).
'use strict';
const PP_BANCO_REGLAS = (() => {
  const ER = PP_ESCENARIOS_R;   // los escenarios, compartidos con las demás pruebas (js/dev/escenarios-reglas.js, cargado antes; en Node, con cargar-js)
  // las partes del medidor (js/comun/dibujo/medidor-partes.js) que tiene sentido quitar en cada tipo de escenario. La victoria ya no mide «sin desenfoque»:
  // su panel no lleva backdrop-filter desde la tarea 450 (css/victoria.css)
  const PARTES = Object.freeze({
    nivel: Object.freeze(['fondo', 'bandeja', 'burbujas', 'marcador', 'efectos']),
    victoria: Object.freeze(['fondo', 'efectos']),
    entrada: Object.freeze(['rayos', 'sombras', 'texto', 'confeti', 'marco', 'animaciones', 'sombra-estrellas', 'sombra-brillos', 'mueve-titulo', 'mueve-estrellas', 'mueve-brillos', 'mueve-panel', 'mueve-tarjeta']),   // adornos del HTML de la victoria, no del lienzo (js/dev/banco-adornos.js)
    derrota: Object.freeze(['fondo']),
    duelo: Object.freeze(['fondo', 'marcador', 'efectos']),
    memoria: Object.freeze(['fondo', 'marcador', 'efectos']),
  });
  // qué se mide de cada escenario de PP_ESCENARIOS_R (js/dev/escenarios-reglas.js): `toca`: el bot va tocando mientras se mide; `mide`: ms de medida si no son los de TIEMPOS; `tope`: tras `mide`, el bot para y se sigue midiendo hasta que la escena se queda quieta, como mucho hasta `tope` ms; `calienta`: ms de asentar si no son los de TIEMPOS; `repite`: cuántas vueltas se mide cada variante (por defecto 1), alternando variantes en cada vuelta
  const MEDIDA = Object.freeze({
    lado4: Object.freeze({ toca: true }),
    lado5: Object.freeze({ toca: true }),
    lado6: Object.freeze({ toca: true }),
    equipo: Object.freeze({ toca: true, mide: 8000, tope: 20000 }),   // los ataques de los compañeros llegan tarde y duran: se sigue midiendo hasta que acaban
    victoria: Object.freeze({ toca: false }),
    entrada: Object.freeze({ toca: false, calienta: 0 }),   // sin asentar: lo que se busca es el parón al abrirse la ventana (tarea 458)
    derrota: Object.freeze({ toca: false }),
    duelo: Object.freeze({ toca: true, mide: 8000, repite: 3 }),   // por turnos: en 3 s unas variantes caían en el turno del rival y otras no (tarea 453)
    memoria: Object.freeze({ toca: true, mide: 8000 }),   // se mide jugando (ADR 247): en 3 s no pasaba de la 2.ª ronda; en 8 s llega a la 3.ª
  });
  const ESCENARIOS = Object.freeze(ER.ESCENARIOS.map(e => Object.freeze(Object.assign({}, e, MEDIDA[e.id]))));
  const EQUIPOS = ER.EQUIPOS;
  const TIEMPOS = Object.freeze({ calienta: 800, mide: 3000 });   // ms de cada paso: se deja asentar y luego se mide
  const UMBRAL = Object.freeze({ fps: 50, p1: 30, peor: 0.1 });   // «va bien» desde 50 fps de media y 30 en el 1 % peor; «empeora» si baja más de un 10 %
  const ARRANQUE = 'arranque';   // el paso de lo que tarda en abrirse el juego: no es un escenario de fps, no entra en lectura ni empeora
  const UMBRAL_ARRANQUE = 0.15;   // el arranque «empeora» si la portada tarda más de un 15 % que en la tanda anterior comparable
  const PAUSA_MS = 1000;   // un fotograma más largo no es un tirón: el navegador ha dejado de pintar (pantalla apagada, otra app)

  // las variantes de un escenario: todo pintado, con ahorro, y sin cada una de sus partes (la corta, solo todo y ahorro)
  function variantes(esc, corta = false) {
    const base = [{ id: 'todo', quita: [], ahorro: false }, { id: 'ahorro', quita: [], ahorro: true }];
    return corta ? base : base.concat(PARTES[esc.tipo].map(p => ({ id: 'sin-' + p, quita: [p], ahorro: false })));
  }
  const paso = (esc, v, vuelta) => ({ escenario: esc.id, tipo: esc.tipo, lado: esc.lado, toca: esc.toca, equipo: esc.equipo || null, variante: v.id, quita: v.quita, ahorro: v.ahorro, calienta: esc.calienta == null ? TIEMPOS.calienta : esc.calienta, mide: esc.mide || TIEMPOS.mide, tope: esc.tope || null, vuelta });
  // el plan: un paso por escenario, vuelta y variante, en orden; las vueltas alternan las variantes (todo, ahorro…, todo, ahorro…) para que
  // lo que cambie con el rato (el móvil que se calienta) les toque a todas por igual
  function plan({ corta = false, solo = null } = {}) {
    const pasos = [];
    for (const esc of ESCENARIOS) {
      if (solo && !solo.includes(esc.id)) continue;
      for (let vuelta = 1; vuelta <= (esc.repite || 1); vuelta++) for (const v of variantes(esc, corta)) pasos.push(paso(esc, v, vuelta));
    }
    return pasos;
  }
  const duracion = pasos => pasos.reduce((s, p) => s + p.calienta + p.mide, 0);
  const r1 = x => Math.round(x * 10) / 10;
  // el resumen de un paso, de los ms de cada fotograma medido: fps medio, fps del 1 % peor, el peor fotograma y cuántas pausas (fotogramas de
  // más de PAUSA_MS, que no cuentan en lo demás). Sin fotogramas que contar, null
  function resumen(ms) {
    const validos = ms.filter(x => x > 0 && isFinite(x)), cuentan = validos.filter(x => x <= PAUSA_MS);
    if (!cuentan.length) return null;
    const orden = [...cuentan].sort((a, b) => a - b), suma = cuentan.reduce((s, x) => s + x, 0);
    const p99 = orden[Math.min(orden.length - 1, Math.floor(orden.length * 0.99))];
    return { fps: r1(cuentan.length * 1000 / suma), p1: r1(1000 / p99), peor: r1(1000 / orden[orden.length - 1]), fotogramas: cuentan.length, pausas: validos.length - cuentan.length };
  }
  const vale = m => !!(m && m.fps);
  // una variante medida en varias vueltas: la vuelta de fps mediano (con número par, la más baja de las dos del medio) y el fps de cada vuelta
  function mediana(buenas) {
    const orden = [...buenas].sort((a, b) => a.fps - b.fps);
    return Object.assign({}, orden[Math.floor((orden.length - 1) / 2)], { vueltas: buenas.map(m => m.fps) });
  }
  // lo que queda de una variante: su medida, la mediana de sus vueltas o, si ninguna se pudo medir, el primer fallo con su motivo
  function junta(medidas) {
    const buenas = medidas.filter(vale);
    if (!buenas.length) return { fallo: (medidas.find(m => m && m.fallo) || { fallo: 'sin-medida' }).fallo };
    return medidas.length > 1 ? mediana(buenas) : buenas[0];
  }
  // la tanda: una fila por escenario y variante, en el orden del plan, con su resumen (las que no se pudieron medir llevan `fallo`)
  function tanda(pasos, medidas) {
    const grupos = new Map();
    pasos.forEach((p, i) => {
      const k = p.escenario + '|' + p.variante;
      if (!grupos.has(k)) grupos.set(k, { escenario: p.escenario, variante: p.variante, medidas: [] });
      grupos.get(k).medidas.push(medidas[i]);
    });
    return { v: 1, pasos: [...grupos.values()].map(g => Object.assign({ escenario: g.escenario, variante: g.variante }, junta(g.medidas))) };
  }
  const medidos = t => t.pasos.filter(p => !p.fallo && p.escenario !== ARRANQUE);
  const esMs = x => typeof x === 'number' && isFinite(x) && x >= 0;
  // el paso de arranque, de los ms (desde el inicio de la navegación) de cada marca y de cuántos recursos se pidieron hasta la lista: enteros;
  // sin la marca de la lista o de la portada, lleva `fallo: 'sin marca'`. `dom` y `recursos` que falten quedan en null
  function pasoArranque({ lista, portada, dom, recursos } = {}) {
    const base = { escenario: ARRANQUE, variante: 'todo' };
    if (!esMs(lista) || !esMs(portada)) return Object.assign(base, { fallo: 'sin marca' });
    const ent = x => (esMs(x) ? Math.round(x) : null);
    return Object.assign(base, { lista: ent(lista), portada: ent(portada), dom: ent(dom), recursos: ent(recursos) });
  }
  // el paso de arranque medido de una tanda, o null (tandas de antes, o sin marca)
  const arranque = t => t.pasos.find(p => p.escenario === ARRANQUE && !p.fallo && esMs(p.portada)) || null;
  // si el arranque ha empeorado de `antes` a `ahora`: la portada tarda más de `umbral` más. { antes, ahora, sube } (ms y % de subida) o null
  function empeoraArranque(antes, ahora, umbral = UMBRAL_ARRANQUE) {
    const a = arranque(antes), n = arranque(ahora);
    if (!a || !n || !(a.portada > 0) || n.portada <= a.portada * (1 + umbral)) return null;
    return { antes: a.portada, ahora: n.portada, sube: r1((n.portada / a.portada - 1) * 100) };
  }
  const de = (t, escenario, variante) => medidos(t).find(p => p.escenario === escenario && p.variante === variante) || null;
  const vaBien = p => p.fps >= UMBRAL.fps && p.p1 >= UMBRAL.p1;
  // cómo se lee una tanda: por escenario, cómo va con todo pintado y cuántos fps se ganan con cada variante, de más a menos
  function lectura(t) {
    const ids = [...new Set(t.pasos.filter(p => p.escenario !== ARRANQUE).map(p => p.escenario))];
    return ids.map(id => {
      const todo = de(t, id, 'todo');
      const ganan = !todo ? [] : medidos(t).filter(p => p.escenario === id && p.variante !== 'todo')
        .map(p => ({ variante: p.variante, fps: p.fps, gana: r1(p.fps - todo.fps) })).sort((a, b) => b.gana - a.gana);
      return { escenario: id, todo, bien: !!todo && vaBien(todo), ganan };
    });
  }
  // qué ha empeorado de la tanda `antes` a `ahora`: los pasos medidos en las dos cuyo fps medio baja más que el umbral
  function empeora(antes, ahora, umbral = UMBRAL.peor) {
    const peores = [];
    for (const p of medidos(ahora)) {
      const a = de(antes, p.escenario, p.variante);
      if (a && p.fps < a.fps * (1 - umbral)) peores.push({ escenario: p.escenario, variante: p.variante, antes: a.fps, ahora: p.fps, baja: r1((1 - p.fps / a.fps) * 100) });
    }
    return peores.sort((x, y) => y.baja - x.baja);
  }
  return Object.freeze({ PARTES, EQUIPOS, ESCENARIOS, TIEMPOS, UMBRAL, UMBRAL_ARRANQUE, ARRANQUE, PAUSA_MS, variantes, plan, duracion, resumen, tanda, lectura, empeora, pasoArranque, arranque, empeoraArranque });
})();

;
// Fans of Pop · ESCENARIOS, el jugador automático (dominio puro, tareas 404 y 400, ADR 247): dado el estado de un tablero o de la memoria,
// qué burbuja toca el bot. Sin azar, reloj ni DOM. Lo mueven las pruebas (js/dev/banco-juego.js y las demás).
'use strict';
const PP_ESCENARIOS_BOT = (() => {
  const levantadas = (e, fila) => {
    const r = [];
    for (let i = 0; i < e.up.length; i++) if (e.mask[i] && e.up[i] && (fila === null || Math.floor(i / e.n) === fila)) r.push(i);
    return r;
  };
  // e = { n, mask, up, sol (los toques que lo resuelven), turnos (duelo o nivel por turnos: una sola fila), fila (la del turno, o null), pierde }
  // · normal: el primer toque de la solución, en su orden; `pierde`: uno de fuera, para gastar los toques sin resolver (si no hay, cualquiera).
  // · por turnos: la primera levantada de la fila del turno (o de la primera fila con alguna).
  // Devuelve el índice o -1 si no hay nada que tocar.
  function eligeToque(e) {
    const hay = levantadas(e, e.turnos ? e.fila : null);
    if (!hay.length) return -1;
    if (e.turnos) return hay[0];
    const sol = new Set(e.sol || []);
    if (e.pierde) return hay.find(i => !sol.has(i)) ?? hay[0];
    // el orden de la solución importa (cada toque cambia el tablero; con cohetes hay que tocar una hundida para levantar su fila): la
    // primera de `sol`, en su orden, aunque ya no esté levantada, y no la levantada de menor índice
    const primera = (e.sol || []).find(i => e.mask[i]);
    return primera ?? hay[0];
  }
  // ¿se puede seguir tocando un nivel normal sin resolverlo? Si solo queda el último toque, hay que volver a entrar
  const sinUltimo = sol => (sol ? sol.length : 0) > 1;
  // la memoria (js/modos/memoria/memoria.js, ppMemToque): e = { fase, sec (la melodía), paso (cuántas lleva), mask, fallaEn }. Repite la melodía; si `fallaEn`
  // es la ronda en que falla a propósito (null: nunca), cuando la melodía ya tiene esa longitud toca otra burbuja válida (la primera
  // que no es la que toca). Fuera de la fase 'toca' no hay nada que tocar. -1 si no hay burbuja que tocar
  function toqueMemoria(e) {
    if (e.fase !== 'toca') return -1;
    const bien = e.sec[e.paso];
    if (!e.fallaEn || e.sec.length < e.fallaEn) return bien;
    const i = e.mask.findIndex((v, k) => v && k !== bien);
    return i;
  }
  return Object.freeze({ eligeToque, sinUltimo, toqueMemoria });
})();
if (typeof module !== 'undefined') module.exports = PP_ESCENARIOS_BOT;

;
// Fans of Pop · ESCENARIOS, el adaptador (tareas 404 y 400, ADR 247): entrar en un escenario de js/dev/escenarios-reglas.js, dar un toque del
// bot (js/dev/escenarios-bot.js) y decir si ya acabó, leyendo la pantalla. Lo usan la prueba de rendimiento, el smoke y el comparador.
// No crea temporizadores: el ritmo lo pone quien lo mueve (`juega` recibe la `espera` de quien lo llama). Un fallo sube a quien llama.
'use strict';
const PP_ESCENARIOS = (() => {
  const R = PP_ESCENARIOS_R, B = PP_ESCENARIOS_BOT;
  const NIVEL_DE_LADO = Object.freeze({ 4: 5, 5: 10, 6: 30 });   // el nivel global que se juega para cada lado de tablero (ninguno es de duelo: el nivel 5 es el primero de 4 por 4 normal)
  let coleAntes = null, estrenosAntes, dentro = false;   // `dentro`: hay un escenario en curso (entra → sal)
  const tablero = () => PP_P && PP_P.T;
  const nivelDe = e => NIVEL_DE_LADO[e.lado];

  // el equipo de un escenario (PP_ESCENARIOS_R.EQUIPOS): todos al máximo y ese equipo en Niveles; `sal` devuelve la colección de antes
  function ponEquipo(nombre) {
    if (!nombre) return;
    coleAntes = ppCole(); estrenosAntes = SAVE.estrenos;
    SAVE.estrenos = { ...estrenosAntes, equipo: 2 };   // el escenario juega con equipo aunque la partida no lo tenga abierto
    const e = PP_COLE.todosAlMaximo(coleAntes);
    e.eq.N = [...R.EQUIPOS[nombre]];
    ppColeGuarda(e);
  }
  function quitaEquipo() { if (coleAntes) { SAVE.estrenos = estrenosAntes; ppColeGuarda(coleAntes); coleAntes = null; } }

  function entraNivel(e) {
    const g = nivelDe(e);
    if (!PP_P) ppNuevaRuta();
    PP_P.nivel = g; ppEntra(g);
    if (PP_PANT.actual !== 'sala' || !tablero()) throw new Error('sin-nivel');
  }
  // entra en el escenario `id` y lo deja listo para tocar; lanza Error con el motivo si no puede
  function entra(id) {
    const e = R.de(id);
    if (!e) throw new Error('sin-escenario-' + id);
    dentro = true; PP_AUTOMATICO.pon(true);   // mientras juega, el juego no saca compañeros escondidos (js/comun/partida/entorno.js)
    empieza(e);
    // si nada más entrar ya se ve el final (un panel o una ventana del escenario anterior), jugarlo daría un verde falso
    if (acabado(id, R.MODOS.final)) throw new Error('sigue-el-final-anterior');
  }
  function empieza(e) {
    if (e.tipo === 'duelo') { PP_P = null; ppNuevoDuelo(); return; }
    if (e.tipo === 'memoria') { PP_P = null; ppNuevaMemoria(R.MEMORIA.mundo, R.MEMORIA.dif, { limpio: true }); return; }
    ponEquipo(e.equipo);
    entraNivel(e);
  }

  const estado = (T, extra) => Object.assign({ n: T.n, mask: T.mask, up: T.up, sol: [...T.sol], turnos: false, fila: null, pierde: false }, extra);
  // un toque del bot en un nivel; `resuelve`: juega hasta ganar; si no, con el último toque a mano vuelve a entrar para no ganarlo.
  // Devuelve true si dio un toque de verdad (volver a entrar no cuenta)
  function tocaNivel(e, resuelve, extra) {
    const T = tablero();
    if (!T || T.hecho || PP_PANT.actual !== 'sala') { if (!resuelve) { ppCierra(); ppEntra(nivelDe(e)); } return false; }
    if (!resuelve && !B.sinUltimo([...T.sol])) { ppCierra(); ppEntra(nivelDe(e)); return false; }
    if (extra && extra.pierde && T.parado) return false;
    const i = B.eligeToque(estado(T, extra));
    if (i < 0) return false;
    ppToque(i);
    return true;
  }
  // el duelo es por turnos: un toque en su fila y, al siguiente latido, ¡LISTO!
  function tocaDuelo(modo) {
    const D = PP_DUELO;
    if (!D || D.fin) { if (modo === R.MODOS.sigue) { PP_P = null; ppNuevoDuelo(); } return false; }
    if (D.turno !== 'yo') return false;
    if (D.esta.length) { ppDueloListo(); return true; }
    const i = B.eligeToque({ n: D.T.n, mask: D.T.mask, up: D.T.up, sol: [], turnos: true, fila: D.fila, pierde: false });
    if (i < 0) return false;
    ppDueloToque(i);
    return true;
  }
  function tocaMemoria(modo) {
    const M = PP_MEM;
    if (!M) return false;
    if (M.fase === 'fin' && modo === R.MODOS.sigue) { PP_P = null; ppNuevaMemoria(R.MEMORIA.mundo, R.MEMORIA.dif, { limpio: true }); return false; }
    const i = B.toqueMemoria({ fase: M.fase, sec: M.sec, paso: M.paso, mask: M.T.mask, fallaEn: R.fallaEn(modo) });
    if (i < 0) return false;
    ppMemToque(i);
    return true;
  }
  // un toque del bot (o pulsar la cortinilla si está activa); true si tocó de verdad una burbuja (o el ¡LISTO! del duelo)
  function toca(id, modo) {
    const e = R.de(id);
    if (!e) throw new Error('sin-escenario-' + id);
    if (ppCortActiva()) { ppCortPulsa(); return false; }
    if (e.tipo === 'nivel') return tocaNivel(e, modo === R.MODOS.final);
    if (e.tipo === 'victoria' || e.tipo === 'entrada') return tocaNivel(e, true);
    if (e.tipo === 'derrota') return tocaNivel(e, true, { pierde: true });
    if (e.tipo === 'duelo') return tocaDuelo(modo);
    return tocaMemoria(modo);
  }
  // lo que se ve, plano, para PP_ESCENARIOS_R.acabado
  const vista = () => ({
    panelVictoria: !!document.querySelector('.pp-vic-panel'),
    modalAbierto: !$pp('#pp-modal').hidden,
    dueloFin: (PP_DUELO && PP_DUELO.fin) || null,
    memoriaFase: (PP_MEM && PP_MEM.fase) || null,
  });
  const acabado = (id, modo) => R.acabado(R.de(id).tipo, modo, vista());
  const ritmo = id => R.ritmo(R.de(id).tipo);
  // toca a su ritmo hasta que acaba o se pasan `tope` ms; `espera(ms)` (promesa) la pone quien llama. Da los ms y los `toques` de verdad
  async function juega(id, modo, { espera, tope }) {
    let ms = 0, toques = 0;
    while (!acabado(id, modo) && ms < tope) {
      if (toca(id, modo)) toques++;
      const t = ritmo(id);
      await espera(t); ms += t;
    }
    return { acabado: acabado(id, modo), ms, toques };
  }
  // todo como si nada: el equipo de antes, sin ventana ni panel de fin (se vacía la tarjeta: cerrada, el panel seguía en el DOM) y en la portada
  function sal() { dentro = false; PP_AUTOMATICO.pon(false); quitaEquipo(); ppCierra(); $pp('#pp-tarjeta').innerHTML = ''; ppIrA('titulo'); }
  return Object.freeze({ NIVEL_DE_LADO, entra, toca, vista, acabado, ritmo, juega, sal, enCurso: () => dentro });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, los fotogramas lentos (dominio puro, tarea 456 del tablero, ADR 246): de lo que apuntó js/dev/banco-traza.js
// en cada fotograma de un paso, elige los tirones (de LENTO_MS a PAUSA_MS) más largos y los deja cortos para el servidor: cuánto duró, cuándo,
// qué parte del dibujo tardó más, qué scripts y cuánto render dice el navegador (Long Animation Frames), si se liberó memoria de golpe, qué
// efectos había y cuáles salieron justo entonces, y una pista de la causa. Sin reloj, azar, DOM ni partida.
'use strict';
const PP_BANCO_LENTOS = (() => {
  const LENTO_MS = 100;        // desde aquí un fotograma es un tirón (a 60 fps son 6 fotogramas perdidos de golpe)
  const PAUSA_MS = 1000;       // lo mismo que PP_BANCO_REGLAS.PAUSA_MS: más largo no es un tirón, es que el navegador dejó de pintar
  const MAX = 2;               // tirones apuntados por paso (los más largos): con 55 pasos, la tanda sigue cabiendo en el servidor
  const MEMORIA_MB = 1;        // una bajada de la memoria de JS de al menos esto en el tirón: indicio de que el recolector (GC) liberó de golpe
  const MITAD = 0.5;           // una causa explica el tirón si se lleva al menos esta parte de su duración
  const r1 = x => Math.round(x * 10) / 10;
  const suma = lista => lista.reduce((s, x) => s + x, 0);

  // ¿es un tirón? (los de más de PAUSA_MS son pausas y van aparte en el resumen)
  const esTiron = ms => ms >= LENTO_MS && ms <= PAUSA_MS;
  // lo que hay de más en `ahora` frente a `antes`: los efectos que salieron en ese fotograma (solo los que suben)
  function nuevas(antes, ahora) {
    const r = {};
    for (const k of Object.keys(ahora || {})) { const d = ahora[k] - ((antes && antes[k]) || 0); if (d > 0) r[k] = d; }
    return r;
  }
  const sinCeros = o => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v > 0));
  // las partes del dibujo de más a menos ms, solo las que llegan a 1 ms y como mucho 3
  const partes = p => Object.entries(p || {}).filter(([, ms]) => ms >= 1).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([parte, ms]) => ({ parte, ms: r1(ms) }));
  // de dónde viene un script del navegador: archivo (sin carpetas ni ?v=) y función, y qué lo lanzó (un fotograma, un temporizador, un toque…)
  const nombreArchivo = url => String(url || '').split('?')[0].split('/').pop() || '?';
  const script = s => ({ de: nombreArchivo(s.archivo) + (s.funcion ? ':' + s.funcion : ''), por: String(s.lanza || '').slice(0, 40), ms: r1(s.ms) });
  // lo que dice el navegador de los fotogramas largos que caen dentro del tirón: ms de scripts, de render (estilos, maquetación y pintado) y los 3 scripts más largos
  function navegador(largos) {
    if (!largos || !largos.length) return null;
    const scripts = largos.flatMap(l => l.scripts || []).sort((a, b) => b.ms - a.ms);
    return { js: r1(suma(scripts.map(s => s.ms))), render: r1(suma(largos.map(l => l.render || 0))), scripts: scripts.slice(0, 3).map(script) };
  }
  // la pista: qué se lleva al menos la mitad del tirón; si nada, «memoria» con indicio de GC y, si no, «fuera» (fuera del JS que se ve: GPU, el sistema)
  function pista(ms, dibujo, nav, liberaMb) {
    const tope = ms * MITAD;
    if (dibujo.length && dibujo[0].ms >= tope) return 'dibujo:' + dibujo[0].parte;
    if (nav && nav.js >= tope) return 'script';
    if (nav && nav.render >= tope) return 'render';
    if (liberaMb >= MEMORIA_MB) return 'memoria';
    return nav ? 'fuera' : 'sin-datos';
  }
  // un tirón apuntado, corto: { ms, en (ms desde que empezó a medir), pista, dibujo, nav, libera (MB), fx, nuevas }
  function anota(f) {
    const dibujo = partes(f.partes), nav = navegador(f.largos);
    const libera = typeof f.memoriaAntes === 'number' && typeof f.memoriaDespues === 'number' ? r1(Math.max(0, f.memoriaAntes - f.memoriaDespues)) : null;
    return { ms: r1(f.ms), en: Math.round(f.en), pista: pista(f.ms, dibujo, nav, libera || 0), dibujo, nav, libera, fx: sinCeros(f.fx), nuevas: nuevas(f.fxAntes, f.fx) };
  }
  // de todos los fotogramas apuntados de un paso: cuántos tirones hubo y los MAX más largos, anotados y en el orden en que pasaron
  function elige(fotogramas, max = MAX) {
    const tirones = (fotogramas || []).filter(f => f && esTiron(f.ms));
    const largos = [...tirones].sort((a, b) => b.ms - a.ms).slice(0, max).sort((a, b) => a.en - b.en);
    return { tirones: tirones.length, lentos: largos.map(anota) };
  }
  return Object.freeze({ LENTO_MS, PAUSA_MS, MAX, MEMORIA_MB, esTiron, nuevas, anota, elige });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_LENTOS;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, qué pasaba en cada fotograma lento (adaptador, tarea 456 del tablero, ADR 246): mientras js/dev/banco-juego.js
// mide un paso, apunta de cada fotograma de LENTO_MS o más (un tirón) los ms de cada parte del dibujo (el medidor por partes,
// js/comun/dibujo/medidor-partes.js), los efectos que había y los que salieron (PP_FX y PP_ATAQUE_FX), la memoria de JS (performance.memory, solo Chrome) y
// lo que cuenta el navegador de sus fotogramas largos (PerformanceObserver de 'long-animation-frame': scripts, quién los lanzó y render; Chrome
// 123 o más; si no lo hay, el tirón va sin esa parte). Al acabar el paso, js/dev/banco-lentos.js elige y deja cortos los tirones más largos.
// Solo lee: no cambia nada del juego. El medidor se enciende mientras mide y se deja como estaba.
'use strict';
const PP_BANCO_TRAZA = (() => {
  const L = PP_BANCO_LENTOS;
  let fotos = [], largos = [], obs = null, inicio = 0, medidorAntes = false, midiendo = false;
  let partesAntes = {}, fxAntes = {}, memoriaAntes = null;

  const conLargos = () => typeof PerformanceObserver !== 'undefined' && (PerformanceObserver.supportedEntryTypes || []).includes('long-animation-frame');
  const memoria = () => (performance.memory && performance.memory.usedJSHeapSize ? performance.memory.usedJSHeapSize / 1048576 : null);
  // cuántos efectos hay ahora mismo en pantalla, por clase
  function fx() {
    const a = PP_ATAQUE_FX.estado;
    return { vuelos: PP_FX.vuelos.length, chispas: PP_FX.parts.length, ondas: PP_FX.ondas.length, textos: PP_FX.textos.length, saltos: PP_FX.saltos.length,
      combos: PP_FX.comboCola.length + (PP_FX.combo ? 1 : 0), cositas: a.parts.length, puntos: a.puntos.length, golpes: a.golpes.length, brillos: a.brillos.length };
  }
  // los ms de cada parte del dibujo desde la lectura anterior
  const partes = () => Object.fromEntries(PP_MEDIDOR.lee().map(p => [p.parte, p.ms]));
  // el orden de las llamadas de un fotograma (el juego antes o después que la prueba) no se sabe: de cada parte, lo más que tardó en los dos de alrededor del tirón
  const mayor = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, Math.max(a[k] || 0, b[k] || 0)]));
  // un fotograma largo del navegador, con lo que usa js/dev/banco-lentos.js
  function largo(e) {
    const fin = e.startTime + e.duration;
    // render: desde que empiezan estilos y maquetación hasta el final (pintado incluido); lo de renderStart a styleAndLayoutStart son las
    // llamadas de requestAnimationFrame, que ya salen en los scripts
    return { desde: e.startTime, hasta: fin, render: e.styleAndLayoutStart ? fin - e.styleAndLayoutStart : 0,
      scripts: (e.scripts || []).map(s => ({ archivo: s.sourceURL, funcion: s.sourceFunctionName, lanza: s.invoker, ms: s.duration })) };
  }

  // al empezar a medir un paso
  function empieza() {
    para();
    fotos = []; largos = []; inicio = performance.now(); midiendo = true;
    medidorAntes = PP_MEDIDOR.activo; PP_MEDIDOR.poner(true);
    partesAntes = {}; fxAntes = fx(); memoriaAntes = memoria();
    if (!conLargos()) return;
    obs = new PerformanceObserver(lista => { largos.push(...lista.getEntries().map(largo)); });
    obs.observe({ type: 'long-animation-frame', buffered: false });
  }
  // en cada fotograma medido, con su principio y su final (marcas de requestAnimationFrame)
  function fotograma(antes, ahora) {
    if (!midiendo) return;
    const p = partes(), f = fx(), m = memoria(), ms = ahora - antes;
    if (L.esTiron(ms)) fotos.push({ ms, en: antes - inicio, desde: antes, hasta: ahora, partes: mayor(partesAntes, p), fx: f, fxAntes, memoriaAntes, memoriaDespues: m });
    partesAntes = p; fxAntes = f; memoriaAntes = m;
  }
  // al acabar el paso: { tirones, lentos } (js/dev/banco-lentos.js), con los fotogramas largos del navegador que caen dentro de cada tirón
  function termina() {
    if (obs) largos.push(...obs.takeRecords().map(largo));
    const conSusLargos = fotos.map(f => Object.assign({}, f, { largos: largos.filter(l => l.desde < f.hasta && l.hasta > f.desde) }));
    para();
    return L.elige(conSusLargos);
  }
  // deja de apuntar y devuelve el medidor a como estaba (también si el paso falla a medias)
  function para() {
    if (obs) { obs.disconnect(); obs = null; }
    if (midiendo) { PP_MEDIDOR.poner(medidorAntes); midiendo = false; }
  }
  return Object.freeze({ empieza, fotograma, termina, para });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, los adornos de la ventana de victoria que se pueden quitar (tarea 458 del tablero): como el medidor
// por partes (js/comun/dibujo/medidor-partes.js) quita partes del lienzo, esto quita partes del HTML de la victoria con una hoja de estilo propia, para
// medir en el móvil cuál congela la pantalla al abrirse. Solo lo usa js/dev/banco-juego.js mientras mide; al acabar cada paso se quita todo.
// `css` (qué reglas lleva una lista de adornos quitados) no toca el DOM; `quita` y `limpia`, sí.
'use strict';
const PP_BANCO_ADORNOS = (() => {
  const G = '.pp-tarjeta.pp-gana';
  // cada adorno y la regla que lo quita: rayos que giran, sombras difuminadas (filter), sombras de texto, confeti, marco del mundo y animaciones
  const REGLAS = Object.freeze({
    rayos: '.pp-vic-rayos { display: none !important; }',
    sombras: `${G} *, .pp-vic-fiesta * { filter: none !important; }`,
    texto: `${G} *, .pp-fiesta-toques * { text-shadow: none !important; }`,
    confeti: '.pp-vic-fiesta { display: none !important; }',
    marco: '.pp-vic-marco-img, .pp-vic-adorno { display: none !important; }',
    animaciones: `${G}, ${G} *, .pp-vic-fiesta *, .pp-fiesta-toques * { animation: none !important; }`,
    // las mismas sombras y animaciones, pieza a pieza (tarea 458, 1-12-2026): en el móvil pesan «sombras» y «animaciones», y en la nube
    // no se reproduce (allí el lienzo es por CPU y pesa el confeti); así se ve en el móvil qué pieza es
    'sombra-estrellas': '.pp-vic .pp-est, .pp-vic .pp-est img { filter: none !important; }',
    'sombra-brillos': '.pp-vic-brillos i, .pp-vic-slime i { filter: none !important; }',
    'mueve-titulo': `${G} .pp-vic h2, ${G} .pp-vic h2::after { animation: none !important; }`,
    'mueve-estrellas': '.pp-vic .pp-est, .pp-vic .pp-est img { animation: none !important; }',
    'mueve-brillos': '.pp-vic-brillos i { animation: none !important; }',
    'mueve-panel': `${G} .pp-vic-panel, ${G} .pp-vic-panel *, ${G} .pp-vic-datos, ${G} .pp-vic-datos * { animation: none !important; }`,
    'mueve-tarjeta': `${G} { animation: none !important; }`,
  });
  const PARTES = Object.freeze(Object.keys(REGLAS));
  const quitados = new Set();
  let hoja = null;
  // las reglas de una lista de adornos quitados, en el orden de PARTES (los que no existen no cuentan)
  const css = lista => PARTES.filter(p => lista.includes(p)).map(p => REGLAS[p]).join('\n');
  function pinta() {
    if (!hoja) { hoja = document.createElement('style'); hoja.id = 'pp-banco-adornos'; document.head.append(hoja); }
    hoja.textContent = css([...quitados]);
  }
  // quita (o vuelve a poner) un adorno; false si no es un adorno de aquí
  function quita(parte, si) {
    if (!PARTES.includes(parte)) return false;
    if (si) quitados.add(parte); else quitados.delete(parte);
    pinta();
    return true;
  }
  function limpia() { quitados.clear(); if (hoja) hoja.textContent = ''; }
  return Object.freeze({ PARTES, css, quita, limpia });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_ADORNOS;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, el juego solo (tarea 404; aplicación y adaptador): con ?banco=1&nube=0 Pop recorre el plan de
// js/dev/banco-reglas.js: para cada paso entra en su escenario (js/dev/escenarios-reglas.js) (un nivel de cada lado, la victoria, la derrota, el duelo o la memoria), aplica
// la variante (quita partes del dibujo o enciende el ahorro), espera a que se asiente y mide los ms de cada
// fotograma. Un bot va tocando mientras se mide: entrar y tocar lo hace PP_ESCENARIOS (js/dev/escenarios-juego.js, ADR 247). Al acabar guarda la tanda con los datos del aparato y vuelve a la
// dirección normal de Pop, donde js/dev/banco-vista.js la enseña. La partida es de usar y tirar (js/dev/banco-url.js): la real no se toca.
// Lo único de fuera que se cambia es «Ahorro de batería» (AHORRO, de core): se devuelve a como estaba al acabar o al cerrar la página.
// El envío al servidor lo hace js/dev/banco-envio.js con hook('pop-banco') (lo dispara PP_BANCO_VISTA.alVolver, js/dev/banco-vista.js).
'use strict';
const PP_BANCO = (() => {
  const P = PP_BANCO_URL.parametros(location.search), K = PP_BANCO_URL.CLAVES;
  const ESPERA_MAX = 20000;   // lo más que se espera a que salga el panel de victoria o la ventana de derrota
  const espera = ms => new Promise(r => setTimeout(r, ms));
  let bot = null, ahorroInicial = false, rotulo = null;

  // el rótulo pequeño de arriba: no tapa el juego y no recibe toques
  function pintaRotulo(n, total) {
    if (!rotulo) {
      rotulo = document.createElement('div');
      rotulo.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99999;padding:2px 8px;border-radius:10px;background:rgba(20,10,40,.72);color:#fff;font:11px/1.4 sans-serif;pointer-events:none';
      document.body.append(rotulo);
    }
    rotulo.textContent = tr('Prueba de rendimiento · paso {n} de {N}', { n, N: total });
  }
  // todo como si nada: partes pintadas, sin ventanas, sin ahorro y sin bot
  function limpia() {
    paraBot();
    PP_ESCENARIOS.sal();
    PP_MEDIDOR.PARTES.forEach(p => PP_MEDIDOR.quita(p, false));
    PP_BANCO_ADORNOS.limpia();
    AHORRO.poner(false);
  }
  function aplica(paso) {
    for (const parte of paso.quita) if (!PP_BANCO_ADORNOS.quita(parte, true)) PP_MEDIDOR.quita(parte, true);   // un adorno de la victoria o una parte del lienzo
    AHORRO.poner(paso.ahorro);
  }
  const paraBot = () => { if (bot) { clearInterval(bot); bot = null; } };
  const arrancaBot = (f, ms) => { paraBot(); bot = setInterval(() => { try { f(); } catch (e) { paraBot(); console.error('banco: el bot ha fallado', e); } }, ms); };
  // entra en el escenario del paso; si lleva bot (`toca`) lo arranca, y victoria y derrota se juegan hasta su pantalla de fin
  async function entra(paso) {
    PP_ESCENARIOS.entra(paso.escenario);
    if (paso.tipo === 'victoria' || paso.tipo === 'entrada' || paso.tipo === 'derrota') {
      const r = await PP_ESCENARIOS.juega(paso.escenario, PP_ESCENARIOS_R.MODOS.final, { espera, tope: ESPERA_MAX });
      if (!r.acabado) throw new Error('sin-' + paso.tipo);
    } else if (paso.toca) arrancaBot(() => PP_ESCENARIOS.toca(paso.escenario, PP_ESCENARIOS_R.MODOS.sigue), PP_ESCENARIOS.ritmo(paso.escenario));
  }

  // --- medir ---
  // los ms de cada fotograma mientras sigue(ms desde el principio) diga que sí, y lo que pasaba en los tirones (js/dev/banco-traza.js):
  // { medidas, tirones, lentos }
  function mideFotogramas(sigue) {
    return new Promise(listo => {
      const medidas = []; let antes = null; const inicio = performance.now();
      PP_BANCO_TRAZA.empieza();
      const paso = ahora => {
        if (antes !== null) { medidas.push(ahora - antes); PP_BANCO_TRAZA.fotograma(antes, ahora); }
        antes = ahora;
        if (sigue(ahora - inicio)) requestAnimationFrame(paso); else listo(Object.assign({ medidas }, PP_BANCO_TRAZA.termina()));
      };
      requestAnimationFrame(paso);
    });
  }
  // ¿queda algo moviéndose? vuelos y ataques de los compañeros, chispas, ondas y letreros de combo
  function escenaQuieta() {
    const a = PP_ATAQUE_FX.estado;
    return !PP_FX.vuelos.length && !PP_FX.parts.length && !PP_FX.ondas.length && !PP_FX.combo && !PP_FX.comboCola.length
      && !a.parts.length && !a.golpes.length && !a.brillos.length;
  }
  const QUIETA_MS = 600;   // tan quieta durante este rato: los compañeros que actúan con retraso aún llegan
  // un paso sin tope mide `mide` ms; con tope, al llegar a `mide` el bot para y se sigue hasta que la escena lleva QUIETA_MS quieta (o hasta el tope)
  function mideDe(paso) {
    if (!paso.tope) return mideFotogramas(t => t < paso.mide);
    let quietaDesde = null;
    return mideFotogramas(t => {
      if (t < paso.mide) return true;
      paraBot();
      if (!escenaQuieta()) quietaDesde = null; else if (quietaDesde === null) quietaDesde = t;
      return t < paso.tope && (quietaDesde === null || t - quietaDesde < QUIETA_MS);
    });
  }
  // un paso entero: entra, aplica la variante, espera y mide; si algo falla, lo apunta con su motivo y sigue. Con tirones, el resumen lleva
  // cuántos hubo y los más largos con lo que pasaba (`tirones` y `lentos`, js/dev/banco-lentos.js)
  async function medida(paso) {
    try {
      limpia();
      aplica(paso);   // antes de entrar: en la entrada de la victoria, el adorno ya está quitado cuando se abre la ventana
      await entra(paso);
      await espera(paso.calienta);
      const { medidas, tirones, lentos } = await mideDe(paso);
      const r = PP_BANCO_REGLAS.resumen(medidas);
      return !r ? { fallo: 'sin-fotogramas' } : tirones ? Object.assign(r, { tirones, lentos }) : r;
    } catch (e) {
      return { fallo: String((e && e.message) || e) };
    } finally {
      paraBot();
      PP_BANCO_TRAZA.para();
    }
  }
  const aparato = corta => ({
    ancho: innerWidth, alto: innerHeight, dpr: window.devicePixelRatio || 1, nucleos: navigator.hardwareConcurrency || 0,
    memoria: navigator.deviceMemory || 0, version: typeof VERSION !== 'undefined' ? String(VERSION) : '0', corta: !!corta, origen: typeof NUCLEO !== 'undefined' && NUCLEO.nativa ? 'app' : P.origen, cpu: P.cpu,
  });
  // guarda la tanda; devuelve null si cabe o, si no, el motivo
  function guarda(tanda) {
    const texto = JSON.stringify(tanda);
    try { localStorage.setItem(K.resultado, texto); return null; } catch (e) { console.error('banco: no se pudo guardar el resultado', e); }
    // sin sitio: la partida de usar y tirar ya no hace falta, se quita y se prueba otra vez
    try { localStorage.removeItem(K.partida); localStorage.setItem(K.resultado, texto); return null; } catch (e) { return `${(e && e.name) || 'Error'}: ${(e && e.message) || e} · ${ocupado()}`; }
  }
  // cuánto ocupa el almacenamiento de la web (lo comparten todos los juegos) y sus 3 claves más grandes, para saber quién lo llena
  function ocupado() {
    try {
      const claves = Object.keys(localStorage).map(k => [k, (localStorage.getItem(k) || '').length]).sort((a, b) => b[1] - a[1]);
      const kb = n => Math.round(n / 1024) + ' KB';
      return kb(claves.reduce((s, c) => s + c[1], 0)) + ' (' + claves.slice(0, 3).map(c => c[0] + ' ' + kb(c[1])).join(', ') + ')';
    } catch (e) { return 'sin leer el almacén'; }
  }
  // el arranque de ESTA página (?banco=1 la arranca entera desde la copia guardada: una segunda visita): las marcas que pone js/principal.js
  // (pp-lista, pp-portada) y lo que cuenta el navegador (DOMContentLoaded, recursos pedidos hasta la portada). Las cuentas, en PP_BANCO_REGLAS.pasoArranque
  function arranque() {
    try {
      const marca = n => { const m = performance.getEntriesByName(n, 'mark')[0]; return m ? m.startTime : null; };
      const nav = performance.getEntriesByType('navigation')[0], lista = marca('pp-lista');
      const recursos = lista == null ? null : performance.getEntriesByType('resource').filter(r => r.startTime <= lista).length;
      return PP_BANCO_REGLAS.pasoArranque({ lista, portada: marca('pp-portada'), dom: nav ? nav.domContentLoadedEventEnd : null, recursos });
    } catch (e) { console.error('banco: no se pudo leer el arranque', e); return PP_BANCO_REGLAS.pasoArranque({}); }
  }
  const restauraAhorro = () => { try { AHORRO.poner(ahorroInicial); } catch (e) { console.error('banco: no se pudo devolver el ahorro', e); } };

  async function ejecuta() {
    const pasos = PP_BANCO_REGLAS.plan({ corta: P.corta, solo: P.solo }), medidas = [];
    ahorroInicial = AHORRO.activo();
    window.addEventListener('pagehide', restauraAhorro);   // si se cierra a medias, el ahorro vuelve a como lo tenía la persona
    ppLolaSalta();   // sin consejos de Lola: la partida es de usar y tirar
    for (let i = 0; i < pasos.length; i++) { pintaRotulo(i + 1, pasos.length); medidas.push(await medida(pasos[i])); }
    limpia(); restauraAhorro();
    const tanda = Object.assign(PP_BANCO_REGLAS.tanda(pasos, medidas), { aparato: aparato(P.corta), fecha: Date.now() });
    tanda.pasos.unshift(arranque());   // aparte de los escenarios (no son fps, js/dev/banco-reglas.js); el primero, para que el recorte del envío no lo quite
    const noGuarda = guarda(tanda);
    if (noGuarda) apuntaFallo('no se pudo guardar el resultado: ' + noGuarda);
    location.replace(PP_BANCO_URL.urlNormal(location.href));
  }
  // si la prueba se rompe entera: se apunta y se vuelve a la dirección normal (la partida real sigue intacta)
  // por qué no hay tanda: lo enseña y lo apunta js/dev/banco-vista.js al volver (aquí la cuenta está apagada y no se puede apuntar en ERRORES)
  function apuntaFallo(motivo) { try { localStorage.setItem(K.fallo, JSON.stringify({ motivo: String(motivo).slice(0, 200), fecha: Date.now() })); } catch (e) { console.error('banco: no se pudo apuntar el fallo', e); } }
  function vuelve(e) { console.error('banco: la prueba ha fallado', e); apuntaFallo((e && (e.stack || e.message)) || e); restauraAhorro(); location.replace(PP_BANCO_URL.urlNormal(location.href)); }
  // lo llama js/principal.js al arrancar: en modo banco, empieza cuando la portada ya se ve; si no, enseña el resultado pendiente
  function arranca() {
    if (!P.activo || !ppBancoPuede()) { PP_BANCO_VISTA.alLlegar(); return; }   // en la release, ?banco=1 no hace nada (solo alfa, desarrollo y la app: ppBancoPuede)
    const mira = () => { if (PP_ESCENARIO.style.visibility === '') ejecuta().catch(vuelve); else setTimeout(mira, 200); };
    mira();
  }
  return Object.freeze({ arranca, activo: P.activo });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, lo que se ve al volver (tarea 404; adaptador): si hay una tanda guardada por js/dev/banco-juego.js,
// enseña una ventana cerrable con la lectura (js/dev/banco-reglas.js): por escenario, fps medio y del 1 % peor con todo, si va bien y qué
// variante gana más fps; y, si había una tanda anterior, qué ha empeorado. Luego avisa a quien quiera
// enviarla: PP_BANCO_VISTA.alVolver(tanda) dispara hook('pop-banco', tanda) (el envío al servidor se engancha ahí, nunca aquí) y quien envía
// cuenta en la ventana qué pasó con PP_BANCO_VISTA.envio(texto) y, con un final, PP_BANCO_VISTA.termina(tanda) la guarda como «anterior».
// Si la ventana falla, la tanda se envía igual.
'use strict';
const PP_BANCO_VISTA = (() => {
  const K = PP_BANCO_URL.CLAVES;
  const leer = clave => { try { return JSON.parse(localStorage.getItem(clave)); } catch (e) { console.error('banco: no se pudo leer ' + clave, e); return null; } };
  const quitar = clave => { try { localStorage.removeItem(clave); } catch (e) { console.error('banco: no se pudo borrar ' + clave, e); } };
  const poner = (clave, v) => { try { localStorage.setItem(clave, JSON.stringify(v)); } catch (e) { console.error('banco: no se pudo guardar ' + clave, e); } };
  const valida = t => !!t && t.v === 1 && Array.isArray(t.pasos);
  // los nombres que se leen: cada frase entera, para que lleve su inglés
  const ESCENARIOS = () => ({ lado4: tr('Nivel de 4'), lado5: tr('Nivel de 5'), lado6: tr('Nivel de 6'), equipo: tr('Equipo explosivo'), victoria: tr('Victoria'), derrota: tr('Derrota'), duelo: tr('Duelo'), memoria: tr('Memoria') });
  const VARIANTES = () => ({
    ahorro: tr('Ahorro de batería'), 'sin-fondo': tr('Sin fondo'), 'sin-bandeja': tr('Sin bandeja'), 'sin-burbujas': tr('Sin burbujas'),
    'sin-marcador': tr('Sin marcador'), 'sin-efectos': tr('Sin efectos'),
    'sin-desenfoque': tr('Sin desenfoque'),   // solo sale en tandas de antes de la tarea 450, cuando el panel de victoria llevaba desenfoque
  });
  const nombre = (tabla, id) => tabla[id] || id;
  const celda = (tag, texto, estilo = '') => { const c = document.createElement(tag); c.textContent = texto; c.style.cssText = 'padding:3px 6px;text-align:left;' + estilo; return c; };
  const fila = celdas => { const f = document.createElement('tr'); f.append(...celdas); return f; };
  function filaLectura(l, esc, vars) {
    if (!l.todo) return fila([celda('td', nombre(esc, l.escenario)), celda('td', tr('Sin medida'), 'color:#f88;'), celda('td', ''), celda('td', ''), celda('td', '')]);
    const g = l.ganan[0], mejor = g && g.gana > 0 ? `${nombre(vars, g.variante)} +${g.gana} fps` : '—';
    return fila([celda('td', nombre(esc, l.escenario)), celda('td', String(l.todo.fps)), celda('td', String(l.todo.p1)),
      celda('td', l.bien ? tr('Sí') : tr('No'), l.bien ? 'color:#7ddc8b;' : 'color:#f88;'), celda('td', mejor)]);
  }
  function tabla(lectura) {
    const esc = ESCENARIOS(), vars = VARIANTES(), t = document.createElement('table');
    t.style.cssText = 'border-collapse:collapse;font:12px/1.4 sans-serif;width:100%';
    t.append(fila([tr('Escenario'), tr('fps medio'), tr('fps 1 % peor'), tr('Va bien'), tr('Lo que más gana')].map(x => celda('th', x))));
    lectura.forEach(l => t.append(filaLectura(l, esc, vars)));
    return t;
  }
  // el arranque, aparte de los escenarios: «Arranque: portada a 2,1 s (lista a 1,8 s, 64 archivos)»
  const seg = ms => { const t = String(Math.round(ms / 100) / 10); return NUCLEO.idioma === 'es' ? t.replace('.', ',') : t; };
  function textoArranque(tanda) {
    const a = PP_BANCO_REGLAS.arranque(tanda), p = document.createElement('p');
    p.style.cssText = 'font:12px/1.5 sans-serif;margin:8px 0 0';
    p.textContent = !a ? tr('Arranque: sin medir')
      : tr('Arranque: portada a') + ` ${seg(a.portada)} s (` + tr('lista a') + ` ${seg(a.lista)} s` + (a.recursos == null ? '' : `, ${a.recursos} ` + tr('archivos')) + ')';
    return p;
  }
  function textoEmpeora(peores) {
    const esc = ESCENARIOS(), vars = VARIANTES(), p = document.createElement('p');
    p.style.cssText = 'font:12px/1.5 sans-serif;margin:8px 0 0';
    if (!peores) { p.textContent = tr('Sin tanda anterior con la que comparar.'); return p; }
    if (!peores.length) { p.textContent = tr('Nada ha empeorado respecto a la tanda anterior.'); return p; }
    p.textContent = tr('Ha empeorado respecto a la tanda anterior:') + ' ' + peores.slice(0, 5).map(x => `${nombre(esc, x.escenario)} · ${x.variante === 'todo' ? tr('Todo') : nombre(vars, x.variante)} ${x.antes} → ${x.ahora} fps`).join('; ');
    return p;
  }
  // la línea que dice qué pasó con el envío: la rellena quien envía (js/dev/banco-envio.js) con PP_BANCO_VISTA.envio(texto)
  const estado = document.createElement('p');
  const envio = texto => { estado.textContent = tr('Envío al servidor:') + ' ' + texto; };
  // qué ha empeorado; una «anterior» que no se puede comparar (de otra versión) cuenta como que no hay anterior
  function comparaCon(anterior, tanda) {
    if (!valida(anterior)) return null;
    try { return PP_BANCO_REGLAS.empeora(anterior, tanda); } catch (e) { console.error('banco: la tanda anterior no se puede comparar', e); return null; }
  }
  // la ventana: una capa por encima de todo con su título, lo que se le pase y su botón de cerrar
  function capaCon(...partes) {
    const capa = document.createElement('div'), caja = document.createElement('div'), titulo = document.createElement('h2'), cerrar = document.createElement('button');
    capa.style.cssText = 'position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;background:rgba(10,5,25,.6);padding:12px';
    caja.style.cssText = 'max-width:560px;width:100%;max-height:90vh;overflow:auto;background:#241446;color:#fff;border-radius:14px;padding:14px;box-sizing:border-box';
    titulo.textContent = tr('Prueba de rendimiento'); titulo.style.cssText = 'font:bold 16px sans-serif;margin:0 0 8px';
    cerrar.textContent = tr('Cerrar'); cerrar.style.cssText = 'margin-top:10px;padding:6px 14px;font:bold 13px sans-serif;border-radius:10px;border:0;background:#ff6ec7;color:#fff';
    cerrar.onclick = () => capa.remove();
    caja.append(titulo, ...partes, cerrar);
    capa.append(caja); document.body.append(capa);
    return capa;
  }
  function muestra(tanda, anterior) {
    const peores = comparaCon(anterior, tanda);
    estado.textContent = tr('Envío al servidor: no se ha intentado'); estado.style.cssText = 'font:12px/1.5 sans-serif;margin:8px 0 0;opacity:.85';
    return capaCon(tabla(PP_BANCO_REGLAS.lectura(tanda)), textoArranque(tanda), textoEmpeora(peores), estado);
  }
  // la prueba se rompió entera: el aviso con el motivo (corto) para poder contarlo
  function muestraFallo(motivo) {
    const p = document.createElement('p'), m = document.createElement('p');
    p.textContent = tr('La prueba de rendimiento ha fallado y no hay tanda.'); p.style.cssText = 'font:13px/1.5 sans-serif;margin:0';
    m.textContent = motivo.split('\n')[0].slice(0, 160); m.style.cssText = 'font:11px/1.4 monospace;margin:8px 0 0;opacity:.8;word-break:break-word';
    return capaCon(p, m);
  }
  // el punto donde se engancha el envío de la tanda al servidor (el nodo que lo haga: hook('pop-banco', fn))
  const alVolver = tanda => { if (typeof fire === 'function') fire('pop-banco', tanda); };
  // la tanda ya tiene su final (enviada, o un no que no cambia al reintentar): pasa a ser la «anterior» y deja de estar pendiente. Lo llama quien envía;
  // hasta entonces sigue guardada, y si la página se va antes (p. ej. core recarga para traer la partida de la nube), se enseña y se envía al volver
  function termina(tanda) { poner(K.anterior, tanda); quitar(K.resultado); }
  // la prueba se rompió entera (js/dev/banco-juego.js apunta el motivo): se dice y se apunta en ERRORES para encontrarlo después
  function miraFallo() {
    const f = leer(K.fallo);
    if (!f) return;
    quitar(K.fallo);
    const motivo = String(f.motivo || '?');
    if (typeof ERRORES !== 'undefined') ERRORES.registrar('js', 'banco/prueba', motivo);
    muestraFallo(motivo);
  }
  // al llegar a la dirección normal: si hay tanda guardada, se enseña y se avisa a quien la envía
  function mira() {
    miraFallo();
    const tanda = leer(K.resultado);
    if (!valida(tanda)) { if (tanda) quitar(K.resultado); return; }
    const anterior = leer(K.anterior);
    // si la ventana falla (p. ej. una «anterior» de otra versión), se apunta y la tanda se envía igual
    try { muestra(tanda, anterior); } catch (e) { console.error('banco: no se pudo enseñar la tanda', e); if (typeof ERRORES !== 'undefined') ERRORES.registrar('js', 'banco/muestra', e && e.message); }
    alVolver(tanda);
  }
  // la portada tarda en salir (splash de core): se espera a verla
  function alLlegar() { const m = () => { if (PP_ESCENARIO.style.visibility === '') mira(); else setTimeout(m, 300); }; m(); }
  return Object.freeze({ alLlegar, alVolver, muestra, envio, termina });
})();

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, lo que se manda al servidor (tarea 404; dominio puro): de una tanda guardada por js/dev/banco-juego.js monta
// el p_datos de enviar_rendimiento_tanda (servidor/203-rendimiento-tandas.sql): recorta los pasos a lo que cabe (primero lo apuntado de los tirones), deja en null lo que se sale de rango
// (el servidor rechaza la tanda entera por un solo dato fuera de rango) y elige origen. Sin DOM, reloj ni red: la plataforma y alfa se las da js/dev/banco-envio.js.
'use strict';
const PP_BANCO_ENVIO_DATOS = (() => {
  const ORIGENES = Object.freeze(['guion', 'panel', 'app']);   // quién lanzó la tanda: el guion de Chrome, el botón del panel DEV o la app de Android
  const MAX_PASOS = 30000;   // caracteres de los pasos como texto (lo que admite el servidor)
  const enRango = (v, min, max) => (typeof v === 'number' && isFinite(v) && v >= min && v <= max ? v : null);
  const cabe = lista => JSON.stringify(lista).length <= MAX_PASOS;
  // los pasos que caben: primero se quita lo apuntado de los tirones (`lentos`, js/dev/banco-lentos.js) empezando por los últimos pasos (se queda
  // cuántos hubo), y si aún no entra, se quitan los últimos pasos
  function recorta(pasos) {
    const lista = Array.isArray(pasos) ? pasos.slice() : [];
    for (let i = lista.length - 1; i >= 0 && !cabe(lista); i--) {
      if (lista[i] && lista[i].lentos) { const { lentos, ...resto } = lista[i]; lista[i] = resto; }
    }
    while (lista.length && !cabe(lista)) lista.pop();
    return lista;
  }
  const entero = (v, min, max) => { const n = enRango(v, min, max); return n === null ? null : Math.round(n); };
  // { juego:'pop', version, alfa, origen, corta, plataforma, ancho, alto, dpr, nucleos, memoria, cpu_frenada, pasos } o null si la tanda no vale
  function datos(tanda, { alfa, plataforma }) {
    if (!tanda || tanda.v !== 1 || !Array.isArray(tanda.pasos) || !tanda.pasos.length) return null;
    const a = tanda.aparato || {}, pasos = recorta(tanda.pasos);
    if (!pasos.length) return null;
    return {
      juego: 'pop', version: String(a.version == null ? '' : a.version).slice(0, 24), alfa: !!alfa, origen: ORIGENES.includes(a.origen) ? a.origen : 'panel',
      corta: !!a.corta, plataforma: plataforma === 'movil' ? 'movil' : 'pc',
      ancho: entero(a.ancho, 100, 10000), alto: entero(a.alto, 100, 10000), dpr: enRango(a.dpr, 0.5, 10),
      nucleos: entero(a.nucleos, 1, 256), memoria: enRango(a.memoria, 0, 999.99), cpu_frenada: entero(a.cpu, 1, 20), pasos,
    };
  }
  return Object.freeze({ MAX_PASOS, recorta, datos });
})();
if (typeof module !== 'undefined') module.exports = PP_BANCO_ENVIO_DATOS;

;
// Fans of Pop · PRUEBA DE RENDIMIENTO, el envío al servidor (tarea 404; adaptador): cuando js/dev/banco-vista.js avisa con hook('pop-banco'), manda la
// tanda a enviar_rendimiento_tanda por el mismo camino que core usa para el rendimiento normal (CUENTA.rpc, core/js/sistema/rendimiento.js).
// Solo en alfa, desarrollo y la app de Android (ppBancoPuede) y solo con «Datos de partida anónimos» encendido (DATOS.activo()).
// Las del guion de Chrome (origen 'guion') no se mandan: el guion corta la red y guarda en local (docs/guia/herramientas/pop-banco.md).
// Sin conexión, la tanda sigue pendiente y se reintenta al volver a abrir el juego; con cualquier otro final, no. Lo que pase (enviada, o por qué no) se cuenta en la ventana de la tanda y, si falla, se apunta en ERRORES. Lo que se monta está en js/dev/banco-envio-datos.js.
'use strict';
const PP_BANCO_ENVIO = (() => {
  // la misma regla de plataforma que core/js/sistema/rendimiento.js
  const plataforma = () => (/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) ? 'movil' : 'pc');
  // por qué no se envía (null: se puede). Cada motivo es una frase entera para que lleve su inglés.
  function impide(tanda) {
    if (!ppBancoPuede()) return tr('no, solo en la alfa');
    if (typeof CUENTA === 'undefined' || !CUENTA.activa) return tr('no, sin cuenta en esta dirección');
    if (typeof DATOS === 'undefined' || !DATOS.activo()) return tr('no, «Datos de partida anónimos» está apagado');
    if (tanda && tanda.aparato && tanda.aparato.origen === 'guion') return tr('no, las del guion se guardan en local');
    return null;
  }
  const cuenta = texto => { if (typeof PP_BANCO_VISTA !== 'undefined') PP_BANCO_VISTA.envio(texto); };
  // un final: la tanda deja de estar pendiente. Sin conexión no es un final: se reintenta la próxima vez que se abra el juego
  const termina = tanda => { if (typeof PP_BANCO_VISTA !== 'undefined') PP_BANCO_VISTA.termina(tanda); };
  const falla = (texto, detalle) => { console.error('banco: ' + texto, detalle); if (typeof ERRORES !== 'undefined') ERRORES.registrar('js', 'banco/envio', texto + ' ' + (detalle || '')); cuenta(texto); return false; };
  async function envia(tanda) {
    const no = impide(tanda);
    if (no) { cuenta(no); termina(tanda); return false; }
    const d = PP_BANCO_ENVIO_DATOS.datos(tanda, { alfa: !!NUCLEO.alfa, plataforma: plataforma() });
    if (!d) { termina(tanda); return falla(tr('no, la tanda no es válida')); }
    cuenta(tr('enviando…'));
    try {
      const r = await CUENTA.rpc('enviar_rendimiento_tanda', { p_datos: d });
      termina(tanda);
      if (!r || r.ok !== true) return falla(tr('no, el servidor no la ha aceptado'), r && r.motivo);
      cuenta(tr('enviada'));
      return true;
    } catch (e) { return falla(tr('no, no se pudo conectar; se reintenta al volver a abrir el juego'), e && e.message); }
  }
  hook('pop-banco', tanda => { envia(tanda); });
  return Object.freeze({ envia });
})();

;
// Fans of Pop · la utilidad «Prueba de rendimiento» del panel DEV (tarea 404; alfa y desarrollo): lanza la prueba que juega Pop solo
// (js/dev/banco-juego.js) navegando a ?banco=1&nube=0, completa o corta (&corta=1). Al acabar vuelve y enseña la tabla (js/dev/banco-vista.js).
'use strict';
UTILIDADES_JUEGO.push({ titulo: 'Prueba de rendimiento', pinta(caja) {
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const lanza = corta => { location.href = PP_BANCO_URL.urlBanco(location.href, corta); };
  caja.append(el('p', { textContent: tr('Pop se juega solo y mide los fps de cada escenario (niveles, victoria, derrota, duelo y memoria), con todo, con ahorro y quitando una parte cada vez. La completa dura unos 7 minutos; la corta, unos 50 segundos. Usa una partida de usar y tirar con la cuenta apagada: la tuya no se toca.'), style: 'margin:4px 0;color:#9fd4e6' }));
  const fila = el('div', { className: 'fila' });
  fila.append(el('button', { textContent: tr('Prueba completa'), onclick: () => lanza(false) }), el('button', { textContent: tr('Prueba corta'), onclick: () => lanza(true) }));
  caja.append(fila);
} });

;
// Fans of Pop · RENDIMIENTO, las reglas (dominio puro, tarea #339): qué cuenta como «estar jugando» para medir los fps y qué hacer
// con el medidor de core al cambiar de pantalla, de tablero o de momento. Un resumen por cada momento de cada nivel, duelo o memoria
// (sin empezar, jugando, victoria, derrota o fin), para ver si la bajada es del tablero o de la pantalla del final; fuera de ellos no se mide.
'use strict';
const PP_REND_REGLAS = (() => {
  const PANTALLAS = Object.freeze(['sala', 'duelo', 'memoria']);
  const FINES = Object.freeze(['gana', 'pierde', 'fin']);
  // el momento de la partida: `fin` ('gana', 'pierde' o 'fin', la memoria, que no se gana ni se pierde) o, sin él, si ya se ha tocado
  const momento = ({ fin, empezado }) => (FINES.includes(fin) ? fin : empezado ? 'juega' : 'espera');
  // lo que se está jugando: la pantalla, su tablero (otro tablero es otra partida) y el momento; null en portada, camino o sin tablero
  const enJuego = (pantalla, tablero, cuando = 'juega') => (PANTALLAS.includes(pantalla) && tablero ? { pantalla, tablero, momento: cuando } : null);
  const misma = (a, b) => a.pantalla === b.pantalla && a.tablero === b.tablero && a.momento === b.momento;
  // qué hacer al pasar de `antes` a `ahora`: 'sigue', 'empieza', 'para' o 'cambia' (parar el resumen de antes y empezar otro)
  function paso(antes, ahora) {
    if (!antes) return ahora ? 'empieza' : 'sigue';
    if (!ahora) return 'para';
    return misma(antes, ahora) ? 'sigue' : 'cambia';
  }
  return { PANTALLAS, FINES, momento, enJuego, paso };
})();

;
// Fans of Pop · RENDIMIENTO de la partida (tarea #339): avisa al medidor de core (RENDIMIENTO, core/js/sistema/rendimiento.js) de cuándo
// empieza y acaba cada momento de cada nivel, duelo o memoria (sin empezar, jugando, victoria, derrota o fin) y le da lo que ayuda a leer
// una bajada de fps: pantalla, momento, nivel jugado con su mundo y su modo, tablero, efectos, cortinilla y qué compañeros han actuado.
// Core mide y manda el resumen solo si el jugador deja encendido «Datos de partida anónimos» (DATOS.activo()); aquí no se envía nada.
// El contador de fps solo se ve en la alfa y en desarrollo. Lo llama el bucle (ppFotograma, js/principal.js) en cada fotograma.
'use strict';
const PP_RENDIMIENTO = (() => {
  let actual = null, ultimoDato = 0, actuan = {};
  // el de un nivel; el del duelo del menú y el de Memoria los da su modo (js/comun/pantallas/modos.js); otra pantalla, ninguno
  const tableroDe = p => (p === 'sala' ? PP_P && PP_P.T : PP_MODOS.pide(p, 'tablero') || null);
  // cómo va la partida de cada pantalla, para PP_REND_REGLAS.momento: el nivel acaba ganado con el tablero limpio (o el duelo del nivel
  // ganado) y perdido si acaba sin limpiarlo; el duelo del menú, con su D.fin; la memoria no se gana ni se pierde: acaba
  function finSala(T) {
    if (T.nim) return T.nim.fin || null;
    return ppResuelto(T) ? 'gana' : T.hecho ? 'pierde' : null;
  }
  function estadoDe(p, T) {
    if (p === 'sala') return { fin: finSala(T), empezado: !!T.tocado };
    return PP_MODOS.pide(p, 'estado', T);   // el duelo del menú, con su fin; la memoria no se gana ni se pierde: acaba
  }
  // el nivel que de verdad se juega (no por el que se va), su mundo y su modo: difícil (dif 1) o pesadilla (dif 2), duelo del nivel, duelo sorpresa
  function describeNivel(T) {
    const d = T.d || {};
    RENDIMIENTO.dato('nivel_jugado', (d.g || 0) + 1); RENDIMIENTO.dato('mundo', (d.mundo || 0) + 1); RENDIMIENTO.dato('dif', d.dif || 0);
    RENDIMIENTO.dato('jefe', T.tipo === 'jefe' ? 1 : 0); RENDIMIENTO.dato('nim', T.nim ? 1 : 0); RENDIMIENTO.dato('sorpresa', d.esc ? 1 : 0);
  }
  // en qué se juega: pantalla y momento (extra.sala y extra.juega = 1, por ejemplo), lado del tablero, densidad del lienzo y, en los niveles, cuál
  function describe(j) {
    RENDIMIENTO.dato(j.pantalla, 1);
    RENDIMIENTO.dato(j.momento, 1);
    RENDIMIENTO.dato('lado', j.tablero.n);
    RENDIMIENTO.dato('lienzo', PP_V.dpr * 100);   // la densidad con la que pinta el lienzo (x100): la del aparato o la del ahorro (js/comun/partida/ahorro-juego.js)
    if (j.pantalla === 'sala') describeNivel(j.tablero);
    for (const id in actuan) RENDIMIENTO.dato('comp_' + id, actuan[id]);   // cuántas veces ha actuado cada compañero en este resumen
  }
  // una vez por segundo: qué se juega (otra vez, porque core empieza otro resumen al cambiar el ahorro, ADR 218) y los máximos de lo que más pinta
  function apunta(j, ahora) {
    if (ahora - ultimoDato < 1000) return;
    ultimoDato = ahora;
    describe(j);
    RENDIMIENTO.dato('particulas', PP_FX.parts.length);
    RENDIMIENTO.dato('efectos', PP_FX.saltos.length + PP_FX.textos.length + PP_FX.vuelos.length + PP_FX.ondas.length);
    RENDIMIENTO.dato('cortinilla', ppCortActiva() ? 1 : 0);
  }
  function mira(ahora) {
    const p = PP_PANT.actual, T = tableroDe(p), R = PP_REND_REGLAS;
    const j = R.enJuego(p, T, T ? R.momento(estadoDe(p, T)) : undefined), que = R.paso(actual, j);
    if (que === 'para' || que === 'cambia') RENDIMIENTO.parar();
    if (que === 'empieza' || que === 'cambia') { RENDIMIENTO.activar({ mostrar: !!(NUCLEO.alfa || NUCLEO.desarrollo) }); ultimoDato = -Infinity; actuan = {}; }
    actual = j;
    if (actual) apunta(actual, ahora);
  }
  // un compañero actúa (ppFxHabilidad, js/comun/dibujo/efectos.js): se cuenta en el resumen que se está midiendo
  function actua(id) { if (actual && id) actuan[id] = (actuan[id] || 0) + 1; }
  if (typeof hook === 'function') {
    hook('ahorro', () => { ultimoDato = -Infinity; actuan = {}; });   // el resumen nuevo que empieza core al cambiar el ahorro, ya descrito en el fotograma siguiente
    hook('pp-companero', actua);
  }
  return { mira, actua };
})();

;
// Fans of Pop · ATRÁS, la regla: qué hace el botón atrás del móvil según lo que hay en pantalla (tarea 446, Pepins 27-11-2026; ADR 242).
// Ventana abierta: la pausa (o su «¿Salir del nivel?») sigue jugando, nuestra pregunta de salir se cierra, una con X hace lo de su X
// y una sin X no hace nada (nunca acepta nada por ti). Sin ventana: en un nivel, duelo o Memoria, la pausa de siempre; en el camino,
// a la portada; en la raid, la cierra como su X; en la portada, «¿Salir de Fans of Pop?». La presentación de un mundo se cierra como con un toque (tarea 973).
// Con la cortinilla de un jefe o el nivel ya
// acabado (ganado o sin toques, mientras llega su ventana), nada.
// Dominio puro: recibe una foto de la pantalla y devuelve el nombre de lo que toca. Lo conecta js/comun/pantallas/atras.js.
'use strict';
const PP_ATRAS_REGLA = (() => {
  const JUGANDO = new Set(['sala', 'duelo', 'memoria']);
  // e: { pantalla, ventana, pausa, pregunta (nuestra «¿Salir?»), conX, presenta (la presentación de un mundo), encima (cortinilla), fin (nivel acabado) }
  function que(e) {
    if (e.ventana) {
      if (e.pregunta) return 'cierra';
      if (e.pausa) return 'sigue';
      return e.conX ? 'x' : 'nada';
    }
    if (e.presenta) return 'presenta';
    if (e.encima || e.fin) return 'nada';
    if (JUGANDO.has(e.pantalla)) return 'pausa';
    if (e.pantalla === 'mapa') return 'portada';
    if (e.pantalla === 'raid') return 'raid';
    if (e.pantalla === 'relax') return 'relax';
    if (e.pantalla === 'crea') return 'crea';
    if (e.pantalla === 'diario') return 'diario';
    if (e.pantalla === 'pareja') return 'pareja';
    if (e.pantalla === 'titulo') return 'pregunta';
    return 'nada';
  }
  return Object.freeze({ que });
})();
if (typeof module !== 'undefined') module.exports = PP_ATRAS_REGLA;

;
// Fans of Pop · ATRÁS: engancha Pop al botón atrás de core (core/js/sistema/atras.js, hook 'atras'; tarea 446, ADR 242).
// Saca la foto de la pantalla, pregunta a la regla (js/comun/pantallas/atras-regla.js) y hace lo que toca: cerrar, pulsar la X, la pausa, la portada
// o preguntar si salir. Así atrás ya no te saca del juego a mitad de nivel ni cuesta un corazón al volver.
'use strict';
const PP_ATRAS = (() => {
  const CLASE = 'pp-atras-salir';
  const tarjeta = () => $pp('#pp-tarjeta');
  // el aviso «Cargando dibujos…» puesto (no el de fallo, que se quita recargando; js/comun/partida/carga-dibujos.js)
  const ppEsperaVisible = () => { const e = $pp('#pp-espera'); return !!e && !e.hidden && !e.classList.contains('pp-espera-falla'); };
  function foto() {
    const t = tarjeta(), T = PP_P && PP_P.T;
    return {
      pantalla: PP_PANT.actual, ventana: !$pp('#pp-modal').hidden, pausa: PP_PANT.pausa,
      pregunta: !!t && t.classList.contains(CLASE),
      conX: !!(t && t.querySelector(':scope > .pp-cab .pp-cerrar')),
      presenta: ppPresentaAbierta(),
      encima: ppCortActiva(),
      fin: !!(T && (T.hecho || T.parado)),   // nivel ganado (su fiesta) o sin toques: en un momento sale su ventana
    };
  }
  // en la portada: ¿salir de verdad? NO te deja en Pop; SÍ sale (core: a la página de antes o, en la app, la cierra)
  function pregunta() {
    const t = ppAbre(`<h2>${tr('¿Salir de Fans of Pop?')}</h2>`);
    t.classList.add(CLASE);
    const col = document.createElement('div'); col.className = 'pp-columna'; t.appendChild(col);
    col.appendChild(ppBoton(tr('NO, SEGUIR JUGANDO'), 'pp-btn', ppCierra));
    col.appendChild(ppBoton(tr('SÍ, SALIR'), 'pp-btn2 pp-volver', () => { ppCierra(); ATRAS.sal(); }));
  }
  const hace = {
    cierra: () => ppCierra(),
    sigue: () => ppQuitaPausa(),
    x: () => tarjeta().querySelector(':scope > .pp-cab .pp-cerrar').click(),
    pausa: () => ppPausa(),
    presenta: () => $pp('#pp-presenta').click(),
    portada: () => { ppGuardaCamino(); PP_P = null; ppIrA('titulo'); },
    raid: () => { PP_MODOS.pide('raid', 'atras'); },   // como la X de la raid (js/modos/raid/adaptadores/puerto.js)   // como INICIO en la barra del camino (js/comun/camino/camino-barra.js)
    relax: () => { PP_MODOS.pide('relax', 'salir'); },
    crea: () => { PP_MODOS.pide('crea', 'salir'); },
    diario: () => { PP_MODOS.pide('diario', 'salir'); },
    pareja: () => { PP_MODOS.pide('pareja', 'salir'); },
    pregunta,
    nada: () => {},
  };
  // con el aviso de espera puesto, atrás lo quita y cancela lo que se iba a abrir, antes que cualquier otra cosa
  function pulsa() {
    if (ppEsperaVisible()) { PP_CARGA.cancela(); return 'cancela'; }
    if (typeof ppVideoAtras === 'function' && ppVideoAtras()) return 'cierra el vídeo';   // tarea 962
    const que = PP_ATRAS_REGLA.que(foto()); hace[que](); return que;
  }
  return Object.freeze({ foto, pulsa, CLASE });
})();
hook('atras', () => PP_ATRAS.pulsa());   // devuelve lo que hizo: lo oye el chivato del panel DEV en la app (core ATRAS.alPulsar, tarea 682)

;
// Fans of Pop · EL LIENZO: el <canvas> del juego (PP_CV y su contexto PP_CTX), el escenario que lo contiene (PP_ESCENARIO), la capa HTML de
// encima (PP_UI) y cómo se pasa un toque de la pantalla a coordenadas del juego (ppLogico: 540 de ancho). El tamaño lo pone ppAjusta (js/principal.js).
'use strict';
const PP_CV = document.getElementById('cv'), PP_CTX = PP_CV.getContext('2d');
const PP_ESCENARIO = document.getElementById('stage'), PP_UI = document.getElementById('pp-ui');
function ppLogico(e) { const r = PP_CV.getBoundingClientRect(); return [(e.clientX - r.left) / PP_V.sc, (e.clientY - r.top) / PP_V.sc]; }

;
// Fans of Pop · LO APAISADO EN EL JUEGO (adaptador, tarea 939): pregunta a la disposición qué forma toca en la pantalla de ahora, viste
// #pp-ui cuando es apaisada (css/apaisado.css) y, al cambiar de forma, limpia lo que guardaba sitios del lienzo de antes. El tamaño del
// lienzo lo sigue poniendo ppAjusta (js/principal.js).
'use strict';
const PP_APAISADO = (() => {
  let vertical = false;   // mientras se graba el vídeo de la jugada, que es vertical (js/comun/victoria/video-graba.js)
  let puestas = [];       // las variables CSS que hay puestas en #pp-ui
  const ahora = () => (vertical ? 'vertical' : PP_DISPOSICION.forma({
    ancho: document.body.clientWidth, alto: document.body.clientHeight, app: typeof NUCLEO !== 'undefined' && !!NUCLEO.nativa,
    pantalla: PP_PANT.actual,
  }));
  // al cambiar de pantalla (ppIrA): el lienzo solo se toca si cambia la forma
  function mira() { if (ahora() !== PP_V.forma) ppAjusta(); }
  // las variables de la forma apaisada. Las ventanas siguen midiendo 960 de alto y se encogen enteras al alto del lienzo
  function variables() {
    const k = PP_V.H / 960;
    return { ...ppSitios(3).css, ...(typeof ppCamino === 'function' ? ppCamino().css : null), ...ppPortadaSitios().css, '--pp-vent': String(k), '--pp-vent-w': PP_V.W / k + 'px' };
  }
  // ppAjusta, tras medir el lienzo: viste o desviste #pp-ui (en vertical y sin nada puesto, no toca nada)
  function viste() {
    const si = PP_V.forma === 'apaisada';
    if (!si && !puestas.length) return;
    for (const v of puestas) PP_UI.style.removeProperty(v);
    const nuevas = si ? variables() : {};
    puestas = Object.keys(nuevas);
    for (const v of puestas) PP_UI.style.setProperty(v, nuevas[v]);
    PP_UI.classList.toggle('pp-horizontal', si);
    PP_ESCENARIO.classList.toggle('pp-horizontal', si);
  }
  // lo que guardaba sitios del lienzo de antes: chispas, textos, vuelos y ondas fuera; el gesto a medias se suelta y el zoom se recoloca.
  // El tablero, los toques y el estado del nivel no se tocan
  function limpia() {
    Object.assign(PP_FX, { parts: [], textos: [], saltos: [], vuelos: [], ondas: [], combo: null, comboCola: [] });
    if (PP_FX.bola) PP_FX.bola = null;   // la Bola de nieve apunta a sitios de antes del giro
    PP_ATAQUE_FX.limpia();
    PP_VISTA.cancela(); PP_ZOOM.cancela(); PP_ZOOM.recoloca();
    if (typeof PP_MAPA !== 'undefined') PP_MAPA.toque = null;   // el arrastre del camino a medias
    ppExplicaCierra();
    const T = PP_P && PP_P.T;
    if (T && T.nim && T.nim.arrastre) ppDcCancela(T);
  }
  // al cambiar el tamaño de la ventana; los botones de encima de «Tu equipo» van en píxeles del lienzo y hay que volver a colocarlos
  function redimensiona() {
    const antes = PP_V.forma;
    ppAjusta();
    if (antes === 'apaisada' || PP_V.forma === 'apaisada') ppBarraAyudas();
  }
  function fijaVertical(si) { vertical = si; mira(); }
  hook('pp-cambia-pantalla', mira);
  return Object.freeze({ ahora, mira, viste, limpia, redimensiona, fijaVertical });
})();

;
// Fans of Pop · LOS FONDOS ANCHOS (tarea 939): para jugar en horizontal, cada fondo de mundo tiene otro dibujo con sus lados pintados
// (img-ancho/<fondo>.webp; los hace herramientas/comfyui/pop/pedidos_fondos_anchos.py). Se piden solo al pintar ese fondo en apaisado:
// de pie y en la app no se baja ninguno. Son opcionales: mientras no llega (o si falla), los lados salen difuminados (fondo-apaisado.js).
'use strict';
const PP_FONDO_ANCHO = (() => {
  const pedidos = new Set();
  const clave = fondo => 'ancho-' + fondo;
  // el dibujo ancho de `fondo` ('fondo-jardin-dificil'), o null mientras no está; la primera vez lo pide
  function de(fondo) {
    if (!pedidos.has(fondo)) { pedidos.add(fondo); ppCargaUna(clave(fondo), ppRuta(`img-ancho/${(typeof PP_FONDOS_PRESTADOS === 'object' && PP_FONDOS_PRESTADOS[fondo]) || fondo}.webp`), () => new Image()); }
    return PP_IMG[clave(fondo)] || null;
  }
  return Object.freeze({ de });
})();

;
// Fans of Pop · EL FONDO EN APAISADO (tarea 939): el dibujo vertical del mundo, nítido y centrado, sobre su dibujo ancho, que lleva los
// lados pintados (js/comun/dibujo/fondo-ancho.js); mientras ese no llega, sobre él mismo ampliado y difuminado. La unión es suave en los
// dos casos. Se compone UNA vez por dibujo y tamaño en un lienzo aparte; en cada fotograma solo se copia. Lo pide ppPintaFondo (fondo.js).
'use strict';
const PP_FONDO_APAISADO = (() => {
  let hecho = null;   // { im, ancho, w, h, lienzo }
  const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  // el nítido, con los dos costados fundidos en transparente
  function nitido(im, w, h, funde, liso) {
    const cv = lienzo(w, h), g = cv.getContext('2d'), parte = funde / w;
    g.imageSmoothingEnabled = liso;
    g.drawImage(im, 0, 0, w, h);
    const velo = g.createLinearGradient(0, 0, w, 0);
    for (const [p, a] of [[0, 0], [parte, 1], [1 - parte, 1], [1, 0]]) velo.addColorStop(p, `rgba(0,0,0,${a})`);
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = velo; g.fillRect(0, 0, w, h);
    return cv;
  }
  // `im` difuminado sin `filter`, que Safari no tiene en el lienzo: se encoge a mitades hasta quedar en nada y se vuelve a ampliar a dobles
  function borroso(im) {
    const pasa = (de, w, h) => {
      const cv = lienzo(Math.max(1, Math.round(w)), Math.max(1, Math.round(h))), g = cv.getContext('2d');
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(de, 0, 0, cv.width, cv.height);
      return cv;
    };
    let cv = im;
    while (cv.width > 40) cv = pasa(cv, cv.width / 2, cv.height / 2);
    while (cv.width < 320) cv = pasa(cv, cv.width * 2, cv.height * 2);
    return cv;
  }
  function pintaDifuminado(g, im, w, h) {
    const amplia = Math.max(w / im.width, h / im.height) * 1.1;   // algo más: los costados no repiten el nítido a la misma escala
    const aw = im.width * amplia, ah = im.height * amplia;
    g.drawImage(borroso(im), (w - aw) / 2, (h - ah) / 2, aw, ah);
  }
  // `f`: { im, ancho, liso } y los sitios de PP_DISPOSICION.fondo · w x h: los píxeles del lienzo de verdad; k: píxeles por unidad de diseño
  function compone(f, w, h, k) {
    const cv = lienzo(w, h), g = cv.getContext('2d'), nw = Math.round(f.w * k), l = f.lados;
    g.imageSmoothingEnabled = !l || f.liso; g.imageSmoothingQuality = 'high';
    if (l) g.drawImage(f.ancho, l.x * k, l.y * k, l.w * k, l.h * k);
    else pintaDifuminado(g, f.im, w, h);
    g.drawImage(nitido(f.im, nw, Math.round(f.h * k), Math.min(48 * k, nw / 6), f.liso), Math.round(f.x * k), Math.round(f.y * k));
    return cv;
  }
  function pinta(c, f) {
    const w = PP_CV.width, h = PP_CV.height, { im, ancho } = f;
    if (!hecho || hecho.im !== im || hecho.ancho !== ancho || hecho.w !== w || hecho.h !== h) hecho = { im, ancho, w, h, lienzo: compone(f, w, h, w / PP_V.W) };
    c.imageSmoothingEnabled = true;
    c.drawImage(hecho.lienzo, 0, 0, PP_V.W, PP_V.H);
  }
  return Object.freeze({ pinta });
})();

;
// Fans of Pop · EMPEZAR: JUGAR y SEGUIR de la portada (y el enlace de corazones): limpia lo pintado, sigue el camino guardado o empieza uno
// nuevo y va al camino; en una partida nueva entra directo en el nivel 1 (tarea #140).
'use strict';
function ppEmpieza(seguir) {
  ppCargaSonidos(); play('select');
  PP_PORTADA.T = null; PP_FX.celdas = {}; PP_FX.parts = []; PP_FX.saltos = []; PP_FX.textos = []; PP_MAPA.m = null;
  if (!(seguir && ppSigueCamino())) ppNuevaRuta();
  if (PP_PRIMEROS.directo(ppPrimeros()) && ppHayCorazon()) { ppEntra(); return; }   // partida nueva: JUGAR entra directo en el nivel 1 (tarea #140)
  ppIrA('mapa');
}

;
// Fans of Pop · RATÓN Y TECLADO, las reglas (dominio puro, tarea 939): qué hace cada tecla y la rueda en la forma apaisada. Sin DOM ni
// estado: recibe una foto de la pantalla y devuelve el nombre de lo que toca. Lo conecta js/comun/entrada/raton-teclado.js.
'use strict';
const PP_TECLAS_REGLA = Object.freeze((() => {
  const FLECHAS = Object.freeze({ ArrowLeft: 'antes', ArrowRight: 'despues' });
  const LINEA = 40;   // lo que vale, en píxeles, una línea de la rueda de algunos ratones

  // lo que hace Escape: cerrar lo de arriba y, en un nivel sin nada encima, la pausa; en el camino sin nada encima, nada. 'atras' es lo mismo
  // que el botón atrás del móvil; la ficha de un nivel no tiene X (atrás no la toca) y Escape sí la cierra, como AHORA NO
  function escape(e) {
    if (e.ventana && e.ficha) return 'cierra';
    return e.ventana || e.presenta || e.globo || e.pantalla === 'sala' ? 'atras' : null;
  }
  const flecha = (tecla, e) => (e.pantalla === 'mapa' && !e.ventana && !e.presenta ? FLECHAS[tecla] || null : null);

  // e: { tecla, activo (apaisada y con puntero fino), escribiendo, combinada (Ctrl, Alt o Meta), pantalla, ventana, ficha, presenta, globo }
  function que(e) {
    if (!e.activo || e.escribiendo || e.combinada) return null;
    return e.tecla === 'Escape' ? escape(e) : flecha(e.tecla, e);
  }
  // cuántos niveles corre un giro de rueda (manda el eje que más se mueve); `enLineas`: el ratón mide en líneas, no en píxeles
  function rueda(dx, dy, enLineas, paso) {
    const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    return (d * (enLineas ? LINEA : 1)) / paso;
  }
  // en un nivel, ¿esa burbuja se pulsa ahora? Sin duelo (`nim` null), las de arriba. En un duelo, solo antes de empezar mientras eliges
  // una que quitar o en tu turno; con `hueco` (Regalito o la llegada del Teletransporte) se pulsa donde ya hizo pop
  function seToca(nim, arriba) {
    if (!nim || (nim.previa && nim.previa.eligiendo)) return arriba;
    if (nim.fin || nim.turno !== 'yo') return false;
    const hueco = !!((nim.habD && nim.habD.modo === 'dRegalo') || (nim.habD3 && nim.habD3.modo === 'dTele' && nim.habD3.desde !== null));
    return hueco !== arriba;
  }
  return { que, rueda, seToca };
})());
if (typeof module !== 'undefined') module.exports = PP_TECLAS_REGLA;

;
// Fans of Pop · RATÓN Y TECLADO (adaptador, tarea 939): solo en la forma apaisada y con puntero fino. Cursor de mano y un realce suave sobre
// lo que se pulsa en el lienzo, la rueda y las flechas recorren el camino y Escape cierra lo de arriba o abre la pausa. Las reglas, en
// js/comun/entrada/teclas-regla.js. En el móvil y la app no hace nada.
'use strict';
const PP_RATON = (() => {
  const R = PP_TECLAS_REGLA, FINO = window.matchMedia('(pointer: fine)');
  let raton = null;   // dónde está el ratón sobre el lienzo, en sus coordenadas
  const activo = () => PP_V.forma === 'apaisada' && FINO.matches;
  const ventana = () => !$pp('#pp-modal').hidden;
  const enCamino = () => PP_PANT.actual === 'mapa' && PP_MAPA.m !== null;

  // qué se pulsaría en (x, y): { x, y, r } o { caja }, o null
  function sobreMapa(x, y) {
    const en = ppMapaEn(x, y);
    if (!en) return null;
    if (en.boton) return en.boton;
    return { x: en.nodo.x, y: en.nodo.y, r: en.nodo.r - 18 };
  }
  function sobreSala(x, y) {
    const T = PP_P && PP_P.T;
    if (!T || PP_PANT.pausa || !ppExplicaVale() || ppCortActiva() || (T.nim && T.nim.arrastre)) return null;
    const k = ppHayPanelEquipo(PP_P, !!T.nim) ? ppExplicaHuecoEn(x, y) : -1;
    if (k >= 0) { const [hx, hy] = ppHuecoEquipo(k, T.n); return { x: hx, y: hy, r: 40 * ppEscalaEquipo() }; }
    const g = ppGeom(T.n), i = ppCeldaEn(g, x, y);
    if (i < 0 || (T.mask && !T.mask[i]) || !R.seToca(T.nim, !!T.up[i]) || ppCeldaEn(ppGeomBase(T.n), x, y) < 0) return null;
    const [cx, cy] = ppCentro(g, i);
    return { x: cx, y: cy, r: g.celda * 0.48 };
  }
  // en la portada, las burbujas del pop-it de muestra
  function sobrePortada(x, y) { const i = ppPortadaCelda(x, y); return i >= 0 ? ppPortadaCentro(i) : null; }
  function sobre() {
    if (!raton || !activo() || ventana() || ppPresentaAbierta()) return null;
    if (PP_PANT.actual === 'sala') return sobreSala(...raton);
    if (PP_PANT.actual === 'titulo') return sobrePortada(...raton);
    return enCamino() && !(PP_MAPA.toque && PP_MAPA.toque.movido) ? sobreMapa(...raton) : null;
  }
  function brillo(c, s) {
    c.save();
    if (s.caja) { c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.roundRect(...s.caja, 18); c.fill(); }
    else {
      const g = c.createRadialGradient(s.x, s.y, s.r * 0.3, s.x, s.y, s.r * 1.1);
      g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.8, 'rgba(255,255,255,0.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r * 1.1, 0, Math.PI * 2); c.fill();
    }
    c.restore();
  }
  // arrastrando: el camino o, en un duelo de tramo, el dedo por las burbujas (js/comun/nim/duelo-cruz.js)
  const arrastra = () => (PP_PANT.actual === 'mapa' && !!PP_MAPA.toque && PP_MAPA.toque.movido)
    || (PP_PANT.actual === 'sala' && !!(PP_P && PP_P.T && PP_P.T.nim && PP_P.T.nim.arrastre));
  const cursor = s => (activo() && arrastra() ? 'grabbing' : s ? 'pointer' : '');
  // al final de cada fotograma (js/principal.js): el realce encima de lo pintado y el cursor que toca
  function pinta(c) {
    const s = sobre(), k = cursor(s);
    if (PP_CV.style.cursor !== k) PP_CV.style.cursor = k;
    if (s) brillo(c, s);
  }

  // corre el camino `niveles` (la rueda, con decimales; las flechas, de uno en uno)
  function corre(niveles) {
    PP_MAPA.obj = clamp(PP_MAPA.obj + niveles, 0, PP_MUNDOS[PP_MAPA.m].niveles - 1);
  }
  const HACE = {
    atras: () => { const globo = $pp('#pp-lateral-globo'); if (globo && !ventana()) PP_LATERAL.cierra(); else PP_ATRAS.pulsa(); },
    cierra: () => ppCierra(),
    antes: () => { PP_MAPA.obj = Math.round(PP_MAPA.obj); corre(-1); },
    despues: () => { PP_MAPA.obj = Math.round(PP_MAPA.obj); corre(1); },
  };
  const escribe = el => !!el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
  function tecla(e) {
    if (e.key === 'Escape' && e.repeat) return;
    const que = R.que({
      tecla: e.key, activo: activo(), escribiendo: escribe(e.target), combinada: e.ctrlKey || e.altKey || e.metaKey,
      pantalla: PP_PANT.actual, ventana: ventana(), ficha: $pp('#pp-tarjeta').classList.contains('pp-ficha'), presenta: ppPresentaAbierta(), globo: !!$pp('#pp-lateral-globo'),
    });
    if (!que || ((que === 'antes' || que === 'despues') && !enCamino())) return;
    e.preventDefault(); HACE[que]();
  }
  function rueda(e) {
    if (e.ctrlKey || e.metaKey) return;   // Ctrl + rueda y el pellizco del panel táctil son el zoom del navegador
    if (!activo() || !enCamino() || ventana() || ppPresentaAbierta()) return;
    e.preventDefault();
    corre(R.rueda(e.deltaX, e.deltaY, e.deltaMode === 1, PP_PASO));
  }

  PP_CV.addEventListener('pointermove', e => { raton = e.pointerType === 'mouse' ? ppLogico(e) : null; });
  PP_CV.addEventListener('pointerleave', () => { raton = null; });
  // con el ratón, el arrastre del camino sigue aunque el puntero salga del lienzo o pase por encima de un botón
  PP_CV.addEventListener('pointerdown', e => { if (activo() && enCamino() && e.pointerType === 'mouse') PP_CV.setPointerCapture(e.pointerId); });
  PP_CV.addEventListener('wheel', rueda, { passive: false });
  document.addEventListener('keydown', tecla);
  return Object.freeze({ activo, pinta });
})();

;
// Fans of Pop · PRINCIPAL (la composición): el tamaño del lienzo (el lienzo es de js/comun/dibujo/lienzo.js), los toques (una burbuja en la sala, el duelo o Memoria, un nodo en el mapa), el teclado,
// el bucle de cada fotograma y el arranque.
'use strict';

function ppAjusta() {
  const forma = PP_APAISADO.ahora(), bw = document.body.clientWidth, bh = document.body.clientHeight, estrecho = bw < 600;
  const pad = estrecho || forma === 'apaisada' ? 0 : 24;   // apaisado llena la ventana: sin margen ni marco de móvil
  const { W: LW, H: LH } = PP_DISPOSICION.lienzo({ forma, estrecho, bw, bh });   // lo que mide el lienzo (js/comun/disposicion/disposicion-reglas.js)
  const cambia = forma !== PP_V.forma || (forma === 'apaisada' && (LW !== PP_V.W || LH !== PP_V.H));
  PP_V.forma = forma;
  let w = bw - pad * 2, h = (w * LH) / LW;
  if (h > bh - pad * 2) { h = bh - pad * 2; w = (h * LW) / LH; }
  w = Math.max(200, Math.floor(w)); h = Math.floor((w * LH) / LW);
  PP_ESCENARIO.style.width = w + 'px'; PP_ESCENARIO.style.height = h + 'px';
  PP_V.W = LW; PP_V.H = LH; PP_V.sc = w / LW; PP_V.dpr = PP_AHORRO.densidad(Math.min(window.devicePixelRatio || 1, 3));   // con «Ahorro de batería», 1,5 como mucho (js/comun/partida/ahorro-juego.js)
  PP_CV.width = Math.round(w * PP_V.dpr); PP_CV.height = Math.round(h * PP_V.dpr);
  PP_UI.style.setProperty('--pp-ancho', LW + 'px'); PP_UI.style.height = LH + 'px'; PP_UI.style.transform = `scale(${w / LW})`;
  PP_UI.style.setProperty('--pp-bajo-tablero', ppSitios(3).ayudas.y + 'px');   // el borde de abajo del tablero, para las ayudas (tareas #129 y #269)
  PP_UI.classList.toggle('pp-crea-corto', LH < 1080);   // en pantallas cortas, más juntos
  PP_UI.style.setProperty('--pp-bajo-tarjeta', ppCortTarjetaY(LH) + PP_CORT_TARJETA_ALTO + 24 + 'px');   // ¡A JUGAR!, pegado bajo «Así se gana» (tarea #269)
  PP_APAISADO.viste();
  if (cambia) PP_APAISADO.limpia();
}
/* ---------- los toques ---------- */
PP_CV.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (!$pp('#pp-modal').hidden) return;
  ppCargaSonidos();
  const [lx, ly] = ppLogico(e);
  if (ppExplicaToque(lx, ly)) return;   // un compañero de «Tu equipo»: su bocadillo (js/comun/coleccion/equipo-explica.js); si no, lo cierra
  if (PP_PANT.actual === 'titulo') { ppPortadaToque(lx, ly); return; }
  if (ppCortActiva()) { ppCortCompleta(); return; }   // la cortinilla de duelo solo se quita con su botón (ADR 100); un toque la completa (#181)
  if (PP_PANT.actual === 'duelo' && PP_DUELO) { ppDueloToque(ppCeldaEn(ppGeom(PP_DUELO.T.n), lx, ly)); return; }
  if (PP_PANT.actual === 'memoria' && PP_MEM) { ppMemToque(ppCeldaEn(ppGeom(PP_MEM.T.n), lx, ly)); return; }
  if (PP_PANT.actual === 'relax' && PP_RELAX) { ppRelaxToque(lx, ly); return; }
  if (PP_PANT.actual === 'crea' && PP_CREA) { ppCreaAbajo(lx, ly, e.pointerId, e.timeStamp); return; }
  if (PP_PANT.actual === 'pareja') { ppParejaToque(lx, ly); return; }
  if (PP_PANT.actual === 'diario' && PP_DIA) { ppDiarioToque(lx, ly); return; }
  if (!PP_P) return;
  if (PP_PANT.actual === 'sala' && PP_P.T) {
    if (!PP_ZOOM.enLupa(lx, ly) && PP_TABLERO_VIDA.toca(lx, ly)) return;   // mundo píxel: las cositas del fondo, la tubería y el compañero (js/comun/dibujo/tablero-vida.js)
    if (PP_VISTA.abajo(e.pointerId, lx, ly)) return;   // Satelitín en Pesadilla: el dedo sobre una burbuja enseña qué cambiaría (js/comun/mundos/pesadilla-vista.js)
    if (PP_ZOOM.abajo(e.pointerId, lx, ly, e.timeStamp)) return;   // 8x8 o más: toca, arrastra o pellizca al soltar (js/comun/zoom/zoom-tablero.js)
    const i = ppCeldaEn(ppGeom(PP_P.T.n), lx, ly);
    if (i >= 0) ppToque(i);
  } else if (PP_PANT.actual === 'mapa') ppMapaAbajo(lx, ly);
});
// el mapa se arrastra para ver los niveles pasados; se elige al soltar sin haber arrastrado
// en el jefe con 'tramo' (js/comun/nim/duelo-cruz.js) se desliza el dedo por burbujas seguidas y la jugada sale al soltar
const ppTramoT = () => (PP_PANT.actual === 'sala' && PP_P && PP_P.T && PP_P.T.nim && PP_P.T.nim.arrastre ? PP_P.T : null);
PP_CV.addEventListener('pointermove', e => {
  const [lx, ly] = ppLogico(e), T = ppTramoT();
  if (PP_PANT.actual === 'crea') { ppCreaMueve(lx, ly, e.pointerId); return; }
  if (PP_VISTA.mueve(e.pointerId, lx, ly) || PP_ZOOM.mueve(e.pointerId, lx, ly)) return;
  if (T) ppDcArrastra(T, ppCeldaEn(ppGeom(T.n), lx, ly)); else if (PP_PANT.actual === 'mapa') ppMapaMueve(lx, ly);
});
// si el navegador cancela el gesto (llamada, gesto del sistema), el tramo a medias se descarta sin reventar nada
window.addEventListener('pointercancel', () => { PP_CREA_ZOOM.cancela(); ppCreaArriba(); PP_VISTA.cancela(); PP_ZOOM.cancela(); const T = ppTramoT(); if (T) ppDcCancela(T); });
window.addEventListener('pointerup', e => {
  if (PP_PANT.actual === 'crea') { ppCreaArriba(e.pointerId, e.timeStamp); return; }
  if (PP_VISTA.arriba(e.pointerId) || PP_ZOOM.arriba(e.pointerId, e.timeStamp)) return;
  const T = ppTramoT(); if (T) { ppDcSuelta(T); return; }
  if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) ppMapaArriba(); else PP_MAPA.toque = null;
});
PP_CV.addEventListener('wheel', e => { const [lx, ly] = ppLogico(e); if (PP_PANT.actual === 'crea' ? PP_CREA_ZOOM.rueda(lx, ly, e.deltaY) : PP_ZOOM.rueda(lx, ly, e.deltaY)) e.preventDefault(); }, { passive: false });   // en el ordenador, la rueda acerca
document.addEventListener('keydown', e => {   // apaisado y con ratón, el teclado es de js/comun/entrada/raton-teclado.js
  if (e.key !== 'Escape' || PP_RATON.activo() || PP_PANT.actual === 'titulo' || PP_PANT.actual === 'mapa' || PP_PANT.actual === 'raid') return;   // en el camino no hay pausa (tarea #272)
  if (PP_PANT.actual === 'relax') { ppSalRelax(); return; }
  if (PP_PANT.actual === 'diario') { ppSalDiario(); return; }
  if (PP_PANT.actual === 'crea') { ppCreaSal(); return; }
  if (PP_PANT.actual === 'pareja') { ppParejaSalPregunta(); return; }
  if (PP_PANT.pausa) ppQuitaPausa(); else ppPausa();   // Esc abre y cierra la pausa (las demás ventanas se cierran con sus botones)
});
/* ---------- el bucle ---------- */
let PP_ULT = 0;
function ppFotograma(ahora) {
  requestAnimationFrame(ppFotograma);
  const real = (ahora - PP_ULT) / 1000 || 0.016, dt = Math.min(0.05, real); PP_ULT = ahora;   // la cortinilla va por reloj (`real`, tarea #181)
  const t = ahora / 1000, c = PP_CTX;
  ppMusicaBucle(ppMundoEnPantalla(), ppFondoEventoEnPantalla()); ppAdnMira(); PP_RENDIMIENTO.mira(ahora);   // la fila de pegatinas del duelo (js/modos/duelo/duelo-adornos.js) y los fps de cada nivel, duelo o memoria (js/comun/partida/rendimiento-partida.js)
  c.setTransform(PP_V.sc * PP_V.dpr, 0, 0, PP_V.sc * PP_V.dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  PP_MEDIDOR.empieza();   // el medidor por partes del panel DEV (js/comun/dibujo/medidor-partes.js): cada fotograma empieza a contar aquí, pinte la pantalla que pinte
  if (PP_PANT.actual === 'sala' && PP_P && PP_P.T) { if (ppFotogramaSala(c, t, dt, real)) return; }
  else if (PP_PANT.actual === 'mapa' && PP_P) ppPintaMapa(c, t);
  else if (PP_PANT.actual === 'duelo' && PP_DUELO) ppFotogramaDuelo(c, t, dt, real);
  else if (PP_PANT.actual === 'memoria' && PP_MEM) { if (!PP_PANT.pausa) { ppFxAvanza(dt); if (!PP_LOLA.actual) ppMemAvanza(dt); } ppPintaMemoria(c, t); }   // la melodía espera a que Lola acabe de explicar
  else if (PP_PANT.actual === 'relax' && PP_RELAX) { if (!PP_PANT.pausa) { ppFxAvanza(dt); ppRelaxAvanza(dt); } ppPintaRelax(c, t); }
  else if (PP_PANT.actual === 'pareja' && PP_PAREJA) { ppFxAvanza(dt); ppPintaPareja(c, t); }
  else if (PP_PANT.actual === 'crea' && PP_CREA) { if (!PP_PANT.pausa) ppFxAvanza(dt); ppPintaCrea(c, t); }
  else if (PP_PANT.actual === 'diario' && PP_DIA) { if (!PP_PANT.pausa) ppFxAvanza(dt); ppPintaDiario(c, t); }
  else if (PP_PANT.actual === 'raid') PP_RAID_PANTALLA.pinta(c, t, dt);   // la raid entre todos (js/modos/raid/adaptadores/pantalla.js, tarea 448)
  else ppPintaPortada(c, t, dt);
  PP_RATON.pinta(c);   // el realce y el cursor, encima de lo pintado (js/comun/entrada/raton-teclado.js)
}
// un fotograma de la sala de un nivel: avanza (si no hay pausa) y pinta; la cortinilla de jefe va encima (js/comun/dibujo/pintar-cortinilla.js) y el
// medidor DEV cuenta su parte (js/comun/dibujo/medidor-partes.js). true si la tapa de la victoria se queda con el fotograma
function ppFotogramaSala(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppVictoriaReloj(PP_P.T, dt); ppDcReloj(PP_P.T, dt); }   // la barra de estrellas del duelo (js/comun/nim/duelo-cruz.js)
  if (ppVictoriaTapa()) return true;
  ppPintaSala(c, t);
  PP_VIDEO.pinta(c);   // el título del vídeo de la mejor jugada, mientras se repite para grabarla (tarea 962)
  if (PP_MEDIDOR.pinta('cortinilla')) ppPintaCortinilla(c, t);
  PP_MEDIDOR.marca('cortinilla');
  return false;
}
// un fotograma del duelo contra el CEO de la portada (js/modos/duelo/duelo.js), con su cortinilla encima
function ppFotogramaDuelo(c, t, dt, real) {
  if (!PP_PANT.pausa) { ppFxAvanza(dt); ppCortAvanza(real); ppAdnAvanza(dt); }
  ppPintaDuelo(c, t);
  if (PP_MEDIDOR.pinta('cortinilla')) ppPintaCortinilla(c, t);
  PP_MEDIDOR.marca('cortinilla');
}
// el mundo cuyos dibujos pinta la pantalla de ahora (null si no es de un mundo): lo que mira PP_CARGA.vigila
function ppMundoEnPantalla() {
  const p = PP_PANT.actual;
  if (p === 'sala' && PP_P && PP_P.T && PP_P.T.d) return PP_P.T.d.mundo;
  if (p === 'mapa') return PP_MAPA.m;
  if (p === 'relax' && PP_RELAX) return PP_RELAX.mundo;
  if (p === 'diario' && PP_DIA) return PP_DIA.mundo;
  if (p === 'crea') return 0;
  if (p === 'pareja' && ppParejaJugando()) return PP_PAREJA.T.d.mundo;
  return p === 'memoria' && PP_MEM ? PP_MEM.mundo : null;
}
// el fondo del nivel de mundo evento que se está jugando (trae su propia canción), o null
function ppFondoEventoEnPantalla() {
  if (PP_PANT.actual === 'crea' && PP_CREA) return ppCreaCancion();   // la elegida al decorar (js/modos/crea/crea-deco.js)
  const d = PP_PANT.actual === 'sala' && PP_P && PP_P.T ? PP_P.T.d : null;
  return d && d.evento ? d.fondo : null;
}
function ppArranque() {
  ppDibujosCssPon();   // los dibujos del CSS, con su huella, antes de abrir ninguna ventana (js/comun/dibujo/dibujos-css.js)
  const salio = ppRevisaDentro();   // si se cerró el juego a media partida (después de tocar), se pierde ese corazón
  const imagenes = PP_CARGA.arranca();   // la primera tanda de dibujos, que ya va en marcha desde js/comun/partida/carga-dibujos.js; la segunda sigue por detrás (tarea 153)
  ppAjusta();
  window.addEventListener('resize', PP_APAISADO.redimensiona);
  if (typeof hook === 'function') hook('ahorro', ppAjusta);   // «Ahorro de batería» en caliente: el lienzo se rehace con su densidad
  $pp('#pp-jugar').onclick = () => ppEmpieza(false);
  $pp('#pp-seguir').onclick = () => ppEmpieza(true);
  $pp('#pp-duelo').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('duelos')) return; PP_P = null; ppVentanaDuelos(); };   // CEO, amigo o al azar (js/modos/duelo/pvp.js)
  $pp('#pp-memoria').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('memoria')) return; PP_P = null; ppEligeMemoria(); };   // antes de jugar, el mundo y la dificultad (js/modos/memoria/memoria-elige.js, tarea #141)
  $pp('#pp-relax').onclick = () => { ppCargaSonidos(); play('select'); PP_P = null; ppNuevoRelax(); };   // js/modos/relax/relax.js (tarea 964)
  $pp('#pp-diario').onclick = () => { ppCargaSonidos(); play('select'); PP_P = null; ppNuevoDiario(); };   // js/modos/diario/diario.js (tarea 963)
  $pp('#pp-cort-jugar').onclick = ppCortPulsa;
  $pp('#pp-listo').onclick = () => { if (ppCortActiva()) return; play('select'); if (PP_PANT.actual === 'sala') ppNimListo(); else ppDueloListo(); };
  $pp('#pp-lola-vale').onclick = () => { play('select'); const f = PP_LOLA.actual; ppLolaSiguiente(); if (f && f.alVale) f.alVale(); };   // alVale: ¡Estrenar! (tarea 729)
  $pp('#pp-lola-saltar').onclick = () => { play('select'); if (PP_LOLA.actual && PP_LOLA.actual.luego) ppLolaSiguiente(); else ppLolaSalta(); };   // «Saltar»: sin consejos (js/comun/pantallas/lola.js); «Luego»: solo cierra el globo
  PP_UI.addEventListener('pointerdown', e => { if (e.target === PP_UI) ppLolaSacude(); });   // un toque en lo oscuro (la capa de css/lola.css): ¡VALE! salta (tarea #248)
  $pp('#pp-pausa').onclick = () => { play('select'); ppPausa(); };
  $pp('#pp-tienda').onclick = () => { ppCargaSonidos(); play('select'); ppTienda(null, 'ofertas'); };
  $pp('#pp-opciones').onclick = () => { ppCargaSonidos(); play('select'); ppOpciones(); };
  $pp('#pp-ranking').onclick = () => { ppCargaSonidos(); play('select'); if (ppPrimerosToca('ranking')) ppVentanaRanking(); };   // js/comun/amigos/ranking.js
  $pp('#pp-perfil').onclick = () => { ppCargaSonidos(); play('select'); if (!ppPrimerosToca('perfil')) return; PP_SRV.arranca(); ppVentanaPerfil(); };   // js/comun/coleccion/pantalla-perfil.js
  $pp('#pp-amigos').onclick = () => { ppCargaSonidos(); play('select'); ppAmigosAbre(); };   // js/comun/amigos/pantalla-amigos-ventana.js (tarea #145)
  $pp('#pp-companeros').onclick = () => { ppCargaSonidos(); play('select'); ppVentanaCompaneros('album'); };   // js/comun/coleccion/pantalla-album.js (tarea #142)
  setTimeout(() => { ppPerfilBoton(); ppCompanerosBoton(); ppAmigosBoton(); if (PP_PANT.actual === 'titulo') ppPrimerosPortada(); PP_SRV.arranca(); ppRecogeCompras(); ppTarjetaMira(); ppProbadorRevisa(); }, 2500);   // con los flags ya leídos: los botones PERFIL, COMPAÑEROS y AMIGOS y el monedero de perlas del servidor (tareas #41 y #142) y lo comprado por recoger (ADR 362)
  setTimeout(ppSubeMarcas, 3000);   // lo que aún no esté en el ranking mundial
  if (typeof SALAS !== 'undefined' && SALAS.codigoUrl()) setTimeout(() => ppPvpEntraCodigo(SALAS.codigoUrl()), 1500);   // un enlace de reto de un amigo
  ppCorazonEnlaceArranca();   // un enlace de corazón de un amigo (?corazon=, js/comun/amigos/pantalla-corazones-enlace.js)
  ppAmigosEnlaceArranca();   // un enlace de amigo (?amigo=, js/comun/amigos/pantalla-amigos-regalos.js)
  ppCreaEnlaceArranca();   // un reto de «Crea tu nivel» (?nivel=, js/modos/crea/crea-reto.js, tarea 958)
  ppParejaEnlaceArranca();   // un enlace para jugar en pareja (?pareja=, js/modos/pareja/pareja.js, tarea 967)
  PP_RAID_CAMINO.enlaceArranca();   // un enlace de la raid (?raid=1, js/modos/raid/adaptadores/camino.js)
  ppIrA('titulo');
  // la portada sale cuando ha llegado la primera tanda de dibujos (portada, camino y el mundo del jugador), sin tope de tiempo: hasta entonces
  // la tapa la splash de core (esperaListo en index.html, ADR 091), y así no asoman los de repuesto del primer boceto. Si alguno no llega ni
  // al segundo intento, la splash se queda con «No se ha podido cargar» y su botón «Reintentar» (tarea #130). El resto de dibujos llega por
  // detrás y quien los necesita espera con su aviso (ADR 262)
  PP_ESCENARIO.style.visibility = 'hidden';
  imagenes.then(faltan => {
    PP_ESCENARIO.style.visibility = ''; const carga = $pp('#carga'); if (carga) carga.remove();
    if (!faltan.length) NUCLEO.listo();
    performance.mark('pp-lista');   // el arranque que mide la prueba de rendimiento (js/dev/banco-juego.js): la portada ya se ve…
    requestAnimationFrame(() => { performance.mark('pp-portada'); PP_CARGA.trasPortada(); });   // …y su primer fotograma pintado (se pide tras el de ppFotograma, que ya está pedido); con la portada pintada empieza, en reposo, la segunda tanda de dibujos
    if (salio) ppVentanaSalioAMedias();   // y se dice por qué falta un corazón (tarea #185)
    else if (faltan.length && typeof SPLASH !== 'undefined') SPLASH.falla('pop/img-liso/' + faltan[0] + '.png');
  });
  requestAnimationFrame(ppFotograma);
  setInterval(() => PP_CARGA.vigila(ppMundoEnPantalla()), 200);   // la red de js/comun/partida/carga-dibujos.js: un mundo sin sus dibujos no se enseña
  setInterval(() => { if (PP_PANT.actual === 'mapa' && $pp('#pp-modal').hidden) { ppPintaLateral(); ppPintaCaminoAyudas(); } }, 1000);   // los relojes de las ofertas y cuántas ayudas tienes
  setInterval(ppBuzonVigila, 5000);   // el buzón de corazones de los amigos: al llegar al camino y cada minuto (js/comun/amigos/pantalla-buzon.js)
  setInterval(ppAmigosVigila, 5000);   // la pestaña Amigos: en la portada o el camino, al llegar y cada 45 s (js/comun/amigos/pantalla-amigos.js)
}
ppArranque();
PP_BANCO.arranca();   // la prueba de rendimiento (?banco=1&nube=0) o su resultado pendiente (js/dev/banco-juego.js, tarea 404)
