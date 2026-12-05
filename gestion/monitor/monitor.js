// Fans Of · /gestion, pestaña MONITORIZACIÓN: el único objeto global de la sección. Cada archivo de dominio/ cuelga de él sus piezas
// (MONITOR.REGLAS, MONITOR.dificultad, MONITOR.resumen…) en vez de soltar variables globales. Dominio puro: sin reloj (la fecha «ahora» entra por parámetro),
// sin pantalla, sin red. Contrato de los datos y reglas del semáforo: tarea 545 y ADR 289.
'use strict';
const MONITOR = {};
