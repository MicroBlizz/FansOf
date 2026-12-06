// Fans of Rouflage · TU ESCENARIO: el estado de Mi escenario (MIESC), cuál es el tuyo, lo que tiene dentro (escenarioSala, hecho de
// SAVE.escenario) y cómo se guarda (escGuarda: { v: 2, id, m: [[mueble, x, y, variante, volteado]], p o pz: la pintura, lz, g, yo }). Lo usan
// el editor (modos/editor/escenario.js), la tienda, el armario, la guía y la sala; el editor es quien lo abre y lo cambia.
'use strict';

const MIESC = { abierto: false, modo: 'decorar', tab: 'muebles', sala: null, sel: null, poner: null, drag: null, sucio: true, vista: { ox: 0, oy: 0, k: 1, dpr: 1 },
  cam: { x: 0, y: 0, z: 1, sigue: true }, yo: null, camino: null, teclas: new Set(), ropa: null, t: 0, ult: 0, puntero: null, avisoT: 0, pops: [], chispas: [], cerca: false, alArmario: false };

const escTiene = (cat, id) => { const it = arItem(cat, id); return !!it && arTiene(cat, it); };
function escenarioActual() { const s = SAVE.escenario; return s && ESCENARIOS[s.id] && escTiene('escenarios', s.id) ? s.id : 'oficina'; }
// lo de dentro (para dibujar y editar), hecho de SAVE.escenario; lo que ya no es tuyo no sale. Lo de la sala pequeña de antes se pasa al mapa grande
function escenarioSala() {
  if (MIESC.sala) return MIESC.sala;
  const s = SAVE.escenario || {}, viejo = s.v !== 2 && ((s.m && s.m.length) || s.p);
  const d = salaDeDatos({ v: s.v, e: escenarioActual(), m: s.m || [], p: s.p, pz: s.pz, lz: s.lz, g: s.g }) || { id: 'oficina', muebles: [], pint: null, ver: 0 };
  if (escBase(d.id) === 'lienzo') d.id = lzMio();      // el lienzo propio se edita como 'lienzo~mio' (escenario-lienzo.js)
  d.muebles = d.muebles.filter(m => escTiene('muebles', m.id));
  d.pint = !d.pint ? pinturaNueva() : d.pint.r === SALA.PR ? d.pint : pinturaRemuestra(d.pint, SALA.PR);
  MIESC.sala = d;
  if (viejo) escGuarda();
  return d;
}
const escMundoAct = () => escMundo(escenarioSala().id);
function escGuarda() {
  const sala = escenarioSala(), yo = MIESC.yo;
  // la pintura, comprimida si así ocupa menos (escenario-comprime.js); la partida no engorda: como mucho ~30 KB de pintura
  const pinta = r => { const t = pinturaCodifica(r ? pinturaRemuestra(sala.pint, r) : sala.pint), z = escComprime(t); return z && z.length < t.length ? { pz: z } : { p: t }; };
  let p = pinta(0);
  for (const r of [4, 8, 12]) if ((p.pz || p.p).length > 30000) p = pinta(r);
  SAVE.escenario = Object.assign({ v: 2, id: escBase(sala.id), m: sala.muebles.map(m => [m.id, Math.round(m.x), Math.round(m.y), m.v || 0, m.f ? 1 : 0]) }, p);
  const lz = lzMioTexto(); if (lz) SAVE.escenario.lz = lz;
  if (sala.peg && sala.peg.length) SAVE.escenario.g = pegADatos(sala.peg);      // las pegatinas (escenario-pegatinas.js)      // la forma de tu lienzo se guarda aunque ahora uses otro escenario
  if (yo) SAVE.escenario.yo = [Math.round(yo.x), Math.round(yo.y)];
  guardaPartida();
}
// algo de los muebles ha cambiado: el camino y lo que se enseña se recalculan
function escCambio() { const s = escenarioSala(); s.ver = (s.ver || 0) + 1; s._centro = null; MIESC.sucio = true; }
const escenarioAbierto = () => MIESC.abierto;
