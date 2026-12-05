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
