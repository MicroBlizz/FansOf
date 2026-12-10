// Fans Of · core · CUENTA_ALMACEN (adaptador): la partida de ESTE aparato en el almacenamiento del navegador, tal como la lee y la escribe cuenta.js:
// su texto, escribirla, borrarla y la partida apartada (la de una cuenta con cambios sin subir que se deja aparte al entrar con otra; ADR 385).
// Ningún método lanza: sin almacenamiento, lleno o bloqueado, dan false o null y quien llama decide. El almacén (localStorage) llega por parámetro.
//   CUENTA_ALMACEN.crea({ almacen, clave }) devuelve:
//     texto()              el texto de la partida guardada, o null si no hay
//     hay()                true si hay partida guardada
//     escribe(texto)       true si se pudo guardar; borra() true si se pudo borrar; restaura(texto) escribe, o borra si texto es null
//     aparta(meta, texto)  guarda aparte (una sola, clave + '-apartada') la partida y su nota; true si se pudo
//     apartada()           { meta, texto } de la partida apartada, o null
//     quitaApartada()      olvida la apartada
//     ultimoError()        el último error del almacén (lleno, bloqueado), o null
'use strict';
const CUENTA_ALMACEN = (() => {
  function crea({ almacen, clave }) {
    const claveApartada = clave + '-apartada';
    const lee = k => { try { return almacen.getItem(k); } catch (e) { return null; } };   // sin almacenamiento: como si no hubiera nada
    let fallo = null;   // el último error del almacén, para que quien llama lo apunte
    const pon = (k, v) => { try { almacen.setItem(k, v); return true; } catch (e) { fallo = e; return false; } };   // lleno o bloqueado: lo dice quien llama
    const quita = k => { try { almacen.removeItem(k); return true; } catch (e) { fallo = e; return false; } };   // bloqueado: no se pudo, y se dice
    const texto = () => { const t = lee(clave); return typeof t === 'string' ? t : null; };
    const escribe = t => pon(clave, t), borra = () => quita(clave);
    const restaura = t => (t === null ? borra() : escribe(t));
    const aparta = (meta, t) => typeof t === 'string' && pon(claveApartada, JSON.stringify({ meta, texto: t }));
    function apartada() {
      try { const o = JSON.parse(lee(claveApartada)); return o && o.meta && typeof o.texto === 'string' ? o : null; } catch (e) { return null; }   // texto roto: no hay apartada
    }
    return Object.freeze({ texto, hay: () => !!texto(), escribe, borra, restaura, aparta, apartada, quitaApartada: () => quita(claveApartada), ultimoError: () => fallo });
  }
  return Object.freeze({ crea });
})();
