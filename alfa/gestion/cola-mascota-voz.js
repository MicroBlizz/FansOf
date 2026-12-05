// Fans Of · /gestion: la VOZ de Semaforín (tarea 590, Pepins 05-12: «voz del móvil»). Lee en voz alta lo que dice con la voz en español
// del dispositivo (speechSynthesis del navegador); con el semaforito encogido, voz de pito. Se apaga en Ajustes > Semaforín (mascota-ajustes.js)
// y no habla con la cinta en la boca (cola-mascota.js). Los navegadores no dejan hablar a una página hasta el primer toque en ella.
'use strict';
const COLA_MASCOTA_VOZ = (() => {
  const CALLADA = 'fansof.gestion.mascota.voz';   // localStorage: '0' si se ha apagado la voz
  const hay = () => typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  let apagadaAqui = false;   // sin localStorage, apagarla vale hasta recargar
  /** ¿Habla? (hay voz en el navegador y no se ha apagado) */
  function activa() {
    if (!hay() || apagadaAqui) return false;
    try { return localStorage.getItem(CALLADA) !== '0'; } catch (e) { return true; }   // sin localStorage: encendida
  }
  /** La enciende o la apaga (y, al apagarla, calla lo que estuviera diciendo). */
  function pon(encendida) {
    apagadaAqui = !encendida;
    try { if (encendida) localStorage.removeItem(CALLADA); else localStorage.setItem(CALLADA, '0'); }
    catch (e) { console.warn('Semáforo con ojos: este navegador no deja guardar; la voz vale hasta recargar.', e); }
    if (!encendida && hay()) speechSynthesis.cancel();
  }
  // la voz en español: la de España si la hay, si no cualquier español; sin ninguna, la del navegador con el idioma puesto
  const voz = () => { const vs = speechSynthesis.getVoices(); return vs.find(v => v.lang === 'es-ES') || vs.find(v => /^es/i.test(v.lang)) || null; };
  /** Dice `texto` en voz alta (corta lo anterior). `pito`: voz aguda de semaforito encogido. */
  function di(texto, pito) {
    if (!activa() || !texto) return;
    const u = new SpeechSynthesisUtterance(String(texto).replace(/[«»]/g, ''));
    const v = voz(); if (v) u.voice = v;
    u.lang = v ? v.lang : 'es-ES'; u.rate = 1.05; u.pitch = pito ? 2 : 1.3;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  return { hay, activa, pon, di };
})();
