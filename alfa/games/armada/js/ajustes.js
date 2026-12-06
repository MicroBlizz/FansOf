// Fans of Armada · AJUSTES: el nombre del juego para core y TODAS las cifras del juguete (mapa, turno, multiplicadores de daño, armas y
// cascos). Se carga antes de lo común. Calibrar Armada es tocar solo este archivo. Son suposiciones de partida (docs/armada/PLAN.md).
'use strict';
const AJUSTES = {
  // sin `id` a propósito: la cuenta de core queda apagada y la partida del juguete vive solo en este navegador
  id: '',
  nombre: 'Fans of Armada',
  guardado: 'for-armada-v1',
  sinFeedback: true,
};
const ARMADA = {
  mapa: { ancho: 1600, alto: 900, margen: 40 },
  // un turno: se planifica sin límite (el temporizador llega con el cooperativo) y se ejecutan 6 segundos en pasos de una décima
  turno: { duracion: 6, paso: 0.1, regenEscudo: 0.15 },
  // el movimiento, con inercia. Una nave ha llegado a su orden cuando está a menos de `llegada`, casi parada (`parada`, unidades por
  // segundo) y mirando adonde debe (`angulo`, grados). `previstos`: cuántos turnos se prevén al planificar; `inmediato`: a partir de
  // cuántos se avisa de que la orden tarda. `ayudaLateral`: qué parte de la propulsión lateral ayuda al giroscopio a girar la nave.
  // `margenGiro`: con cuánta holgura empieza el giro final (1 = justo a tiempo). `comparados`: hasta cuántos turnos se simula cada forma de
  // viajar para quedarse con la que llega antes
  movimiento: { llegada: 12, parada: 6, angulo: 3, previstos: 6, inmediato: 2, ayudaLateral: 0.3, margenGiro: 1.2, comparados: 12 },
  // el ciclo de daño: cada tipo es fuerte contra una capa, débil contra otra y normal contra la tercera. Nunca cero
  multiplicadores: {
    energia: { escudo: 1.5, blindaje: 0.5, casco: 1 },
    cinetica: { escudo: 1, blindaje: 1.5, casco: 0.5 },
    explosiva: { escudo: 0.5, blindaje: 1, casco: 1.5 },
  },
  // daño por disparo, segundos de recarga y alcance en unidades del mapa
  armas: {
    canon: { nombre: 'Cañón', tipo: 'cinetica', dano: 22, recarga: 3, alcance: 480 },
    canonPesado: { nombre: 'Cañón pesado', tipo: 'cinetica', dano: 40, recarga: 6, alcance: 560 },
    proyector: { nombre: 'Proyector', tipo: 'energia', dano: 16, recarga: 2, alcance: 400 },
    obus: { nombre: 'Obús', tipo: 'explosiva', dano: 30, recarga: 4, alcance: 440 },
    lanzador: { nombre: 'Lanzador ligero', tipo: 'explosiva', dano: 10, recarga: 2.5, alcance: 260 },
  },
  // velocidad máxima en unidades por segundo. La maniobra sale de la masa y de la propulsión: cada motor da su empuje entre la masa
  // como aceleración (principal: hacia delante; retro: hacia atrás, la que frena; lateral: de lado), y el giro en grados por segundo es
  // (giroscopio + ayudaLateral × lateral) entre la masa. Cuanto más pesa una nave, peor maniobra; mejorar un motor es subir su cifra.
  // El escudo es por sector (proa, estribor, popa, babor).
  // Cada torre: hacia dónde mira montada (0 = proa, 180 = popa), medio arco en grados y su arma
  cascos: {
    corbeta: {
      nombre: 'Corbeta', largo: 46, velocidad: 70, masa: 10,
      propulsion: { principal: 300, retro: 120, lateral: 150, giroscopio: 355 },
      escudo: 20, blindaje: 20, casco: 90,
      torres: [{ montaje: 0, arco: 135, arma: 'canon' }, { montaje: 0, arco: 180, arma: 'lanzador' }],
    },
    fragata: {
      nombre: 'Fragata', largo: 64, velocidad: 50, masa: 25,
      propulsion: { principal: 450, retro: 180, lateral: 225, giroscopio: 560 },
      escudo: 35, blindaje: 60, casco: 140,
      torres: [{ montaje: 0, arco: 135, arma: 'canon' }, { montaje: 180, arco: 135, arma: 'proyector' }, { montaje: 0, arco: 180, arma: 'lanzador' }],
    },
    acorazado: {
      nombre: 'Acorazado', largo: 92, velocidad: 32, masa: 60,
      propulsion: { principal: 540, retro: 216, lateral: 270, giroscopio: 760 },
      escudo: 45, blindaje: 160, casco: 220,
      torres: [{ montaje: 0, arco: 135, arma: 'canonPesado' }, { montaje: 0, arco: 135, arma: 'obus' },
        { montaje: 180, arco: 135, arma: 'canonPesado' }, { montaje: 180, arco: 135, arma: 'proyector' }],
    },
  },
  // el duelo del juguete: dónde sale cada bando y qué casco lleva el enemigo. Salen a unas 600 unidades, casi a tiro: en el primer
  // turno ya hay disparos
  duelo: { jugador: { x: 520, y: 560, orientacion: -20 }, enemigo: { x: 1080, y: 340, orientacion: 160, casco: 'fragata' } },
  // la IA busca esta fracción de su mayor alcance y rodea al blanco este ángulo por turno
  ia: { distancia: 0.7, rodeo: 35 },
};
