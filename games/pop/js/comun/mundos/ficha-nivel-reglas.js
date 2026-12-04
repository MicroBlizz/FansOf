// Fans of Pop · FICHA DE NIVEL, la regla (tarea 447, Pepins 30-11-2026): dónde se coloca la cámara del camino, qué pasa al tocar un
// nivel (abierto: su ficha; cerrado: un aviso), cuándo sale el botón MI NIVEL, qué objetivo enseña la ficha y qué ficha se abre sola
// tras ¡SIGUIENTE!. Dominio puro: recibe números y devuelve decisiones; lo conecta js/comun/mundos/ficha-nivel.js.
'use strict';
const PP_FICHA_REGLA = (() => {
  // tu nivel en un mundo de N niveles donde vas por `va` (N o más: el mundo está acabado y se mira el último)
  const tuNivel = (va, N) => Math.max(0, Math.min(va, N - 1));
  // la cámara al entrar en el camino: un nivel por debajo del tuyo, y sube sola hasta él
  function camara(va, N) { const obj = tuNivel(va, N); return Object.freeze({ cam: Math.max(0, obj - 1), obj }); }
  // tocar el nivel i: hasta el tuyo, su ficha; más allá, cerrado
  const toque = (i, va) => (i <= va ? 'ficha' : 'cerrado');
  // MI NIVEL: hacia dónde queda tu nivel si su burbuja (altura y) está fuera de la franja visible [arriba, abajo]; null si se ve
  function miNivel(y, arriba, abajo) { if (y < arriba) return 'arriba'; if (y > abajo) return 'abajo'; return null; }
  // lo que pide el nivel d (de ppNivel): un duelo contra su rival, o hacer pop en todas con `toques`; `amigo` si hay uno atrapado.
  // `extra`: los toques que se suman al empezar (racha y Nubecita, ppMargenAlEmpezar), salvo en los tutoriales y en Pesadilla
  function objetivo(d, primera, extra = 0) {
    if (d.nim) return Object.freeze({ tipo: 'duelo', rival: d.nim.rival });
    const mas = d.tutorial || d.lo ? 0 : extra;
    return Object.freeze({ tipo: 'pop', toques: d.limite + mas, amigo: !!(primera && d.amigos) });
  }
  // tras ¡SIGUIENTE!, la ficha del nivel que te toca en ese mundo; ninguna si ya lo tienes acabado
  const tras = (va, N) => (va < N ? va : null);
  return Object.freeze({ tuNivel, camara, toque, miNivel, objetivo, tras });
})();
if (typeof module !== 'undefined') module.exports = PP_FICHA_REGLA;
