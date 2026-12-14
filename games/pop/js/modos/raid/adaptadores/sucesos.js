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
