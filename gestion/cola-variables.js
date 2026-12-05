// Fans Of · /gestion, pestaña COLA, vista «Configuración»: el apartado «Variables de Actions». Lista las variables del repo que cambian cómo corren los workflows
// (en qué runner salen la alfa y los workflows de Yoshi, la pausa de generar recursos) y pinta un botón por valor posible. Solo pinta: los botones los atiende cola.js (data-var y data-valor)
// y la API de GitHub la llaman COLA_CONTROL y COLA_REGISTRO (el rastro de los cambios; se cargan antes). Una variable nueva se añade a VARIABLES. Guía: docs/guia/herramientas/runner.md.
'use strict';
const COLA_VARIABLES = (() => {
  const VARIABLES = [
    { nombre: 'ALFA_RUNNER', titulo: 'Runner de la alfa', defecto: 'ubuntu-latest',
      texto: 'Dónde corre alfa.yml en cada subida a main. En GitHub gasta cerca de 1 minuto de la cuota por subida; en Yoshi no gasta, pero si Yoshi está apagado la alfa espera (hasta 24 h).',
      opciones: [['ubuntu-latest', 'GitHub (gasta minutos)'], ['yoshi-alfa', 'Yoshi']] },
    // Los runners de Yoshi que también pueden ir a GitHub mientras Yoshi está caído (ADR 172). Sin fijar, Yoshi: no gastan minutos.
    ...[['SMOKE_TEST_RUNNER', 'yoshi-smoke-test', 'Runner del smoke-test', 'smoke-test.yml en cada subida a main: el árbol de pruebas (unitarios, integración y smoke; las marcas «smoke-test» y «tests» de la release). En GitHub gasta unos 20-30 minutos por subida.'],
      ['LANGUAGE_CHECK_RUNNER', 'yoshi-language-check', 'Runner del idioma', 'language-check.yml en cada subida a main. En GitHub gasta unos 3 minutos por subida.'],
      ['BALANCE_RUNNER', 'yoshi-balance', 'Runner del balance', 'balance.yml, a mano. En GitHub gasta lo que dure la tanda (hasta 2 h).'],
      ['ANDROID_RUNNER', 'yoshi-android', 'Runner de las APK', 'android.yml, miércoles y viernes. En GitHub gasta unos 5-10 minutos por juego que haya que compilar.'],
      ['PLAY_STORE_RUNNER', 'yoshi-play-store', 'Runner de Google Play', 'android-play.yml (AAB, miércoles y viernes) y los manuales de la ficha, los productos y los avisos. En GitHub, unos 5 minutos por AAB.'],
    ].map(([nombre, yoshi, titulo, que]) => ({ nombre, titulo, defecto: yoshi,
      texto: que + ' En Yoshi no gasta, pero si Yoshi está apagado espera (hasta 24 h).', opciones: [[yoshi, 'Yoshi'], ['ubuntu-latest', 'GitHub (gasta minutos)']] })),
    { nombre: COLA_CONTROL.VARIABLE, titulo: 'Pausa de generar recursos', defecto: '0',
      texto: 'La misma pausa de la barra de arriba. En pausa, los runners de generar recursos no cogen más pedidos.',
      opciones: [['0', 'En marcha'], ['1', 'En pausa']] },
  ];
  const escapa = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const valorDe = (v, valores) => (valores && valores[v.nombre] !== undefined ? valores[v.nombre] : v.defecto);

  /** La etiqueta de Yoshi de una variable de runner (su opción que no es GitHub), o '' si no tiene. */
  const yoshiDe = nombre => { const v = VARIABLES.find(x => x.nombre === nombre), o = v && v.opciones.find(x => !COLA_REGISTRO.aGitHub(x[0])); return o ? o[0] : ''; };
  /** ¿Pasar a este valor pide motivo? Solo ubuntu-latest en una variable de runner (no la pausa). */
  const pideMotivo = (nombre, valor) => COLA_REGISTRO.aGitHub(valor) && nombre !== COLA_CONTROL.VARIABLE;

  /** El formulario en línea para pasar una variable a GitHub. `p`: { nombre, motivo, yoshi (true|false|null|undefined si aún se mira) }. */
  function formulario(p, ocupado) {
    const et = yoshiDe(p.nombre);
    const aviso = p.yoshi === true ? `<p class="aviso">Yoshi tiene el runner ${escapa(et)} en línea: espera a que acabe la cola en vez de pasar a GitHub.</p>`
      : p.yoshi === null ? '<p class="aviso">No sé si Yoshi está encendido.</p>' : '';
    return `<div class="cl-pide"><p class="aviso"><b>GitHub es solo para cuando Yoshi está caído.</b> Gasta minutos de la cuota.</p>${aviso}`
      + `<label>Motivo (mínimo 10 letras)<textarea id="cl-motivo" rows="2" style="width:100%">${escapa(p.motivo || '')}</textarea></label>`
      + `<div class="cl-bar"><button type="button" id="cl-pasa" data-pasa="${p.nombre}"${ocupado || !COLA_REGISTRO.motivoValido(p.motivo) ? ' disabled' : ''}>Pasar a GitHub</button>`
      + '<button type="button" id="cl-pasa-no" data-pasa-no="1">Cancelar</button></div></div>';
  }
  const fechaCorta = cuando => escapa(String(cuando || '').slice(0, 16).replace('T', ' '));
  /** «Últimos cambios»: las 5 entradas más nuevas del registro (valor de RUNNERS_REGISTRO), con un aviso si el JSON está roto. */
  function ultimosCambios(texto) {
    const r = COLA_REGISTRO.leer(texto);
    const filas = r.lista.slice(0, 5).map(x => `<li><span class="meta">${fechaCorta(x.cuando)} UTC</span> · <b>${escapa(x.quien)}</b> · ${escapa(x.variable)}: ${escapa(x.de)} → ${escapa(x.a)}${x.motivo ? ' · ' + escapa(x.motivo) : ''}</li>`).join('');
    return '<h4>Últimos cambios</h4>' + (r.roto ? `<p class="aviso">El registro (${COLA_REGISTRO.VARIABLE}) está roto y no se puede leer.</p>` : '')
      + (filas ? `<ul>${filas}</ul>` : '<p class="meta">Ninguno anotado.</p>');
  }
  /** Una variable: título, texto, un botón por valor y, si está abierto, el formulario de GitHub. */
  function fila(v, e) {
    const actual = e.valores ? valorDe(v, e.valores) : null, fija = !e.valores || e.valores[v.nombre] !== undefined;
    const botones = v.opciones.map(([valor, texto]) => `<button type="button" data-var="${v.nombre}" data-valor="${valor}" class="${valor === actual ? 'on' : ''}"`
      + `${e.ocupado || e.sinMandos || e.valores === null || valor === actual ? ' disabled' : ''}>${texto}</button>`).join('');
    const form = e.pide && e.pide.nombre === v.nombre ? formulario(e.pide, e.ocupado) : '';
    return `<div class="cl-var"><b>${v.titulo}</b> <span class="meta">(${v.nombre}${fija ? '' : ' · sin fijar, vale ' + v.defecto})</span><p class="meta">${v.texto}</p><div class="cl-bar">${botones}</div>${form}</div>`;
  }

  /** El apartado. `e`: { valores ({NOMBRE: valor} o null si no se han leído), fallo (texto si no se pudieron leer), ocupado, sinMandos, pide (formulario abierto o null) }. */
  function html(e) {
    const pie = e.sinMandos ? '<p class="meta">Con este token (solo lectura) se pueden ver, no cambiar.</p>' : '';
    return `<section class="caja cl-cfg"><h3>Variables de Actions</h3>`
      + (e.fallo ? `<p class="aviso">${escapa(e.fallo)}</p>` : e.valores === null ? '<p class="meta">Leyendo…</p>' : '') + VARIABLES.map(v => fila(v, e)).join('') + pie
      + (e.valores ? ultimosCambios(e.valores[COLA_REGISTRO.VARIABLE]) : '') + '</section>';
  }
  return { VARIABLES, valorDe, yoshiDe, pideMotivo, html };
})();
