// Fans Of Tapas · adaptador · EL CUCHILLO SE MUEVE: acecha debajo del pez enseñando la hoja, se levanta cuando se acerca una bola, cae de golpe,
// se queda clavado temblando y vuelve a acechar. Nunca pasa por encima del pez. `donde()` dice dónde está ahora; la esquiva puede bajarlo un
// poco (`tajo.y`) si el pez no cabe doblándose.
'use strict';
FT.creaCuchillo = ({ grupo, hoja, caida, brilla, pon }, reloj) => {
  const { cl, lerp, sm } = FT, ENTRA = 0.055, CLAVADO = 0.2, FUERA = 0.38, ENSENA = 1.12;   // segundos; y lo tumbado que se le ve al acechar
  const tajo = { x: 1.2, y: -4.4, t: -9, modo: null, lado: 1, desde: 1 };   // desde: 1 entra por abajo, -1 por arriba
  let amenaza = 0, destello = 2;
  const acecho = () => ({ x: cl(tajo.x, -3.4, 3.4), y: lerp(-6.1, -5.35, amenaza) - hoja.top + 4.05, z: 1.5 + 0.5 * amenaza });
  function donde() {
    const d = reloj.t - tajo.t, s = tajo.desde;
    if (d < ENTRA) { const k = 1 - (d / ENTRA) ** 2; return { x: tajo.x, y: tajo.y - 2.6 * k * s, z: 1.5 * k }; }
    if (d < CLAVADO) return { x: tajo.x, y: tajo.y, z: 0 };
    const baja = sm(cl((d - CLAVADO) / (FUERA - CLAVADO))), a = acecho();
    const vuelve = sm(cl((d - FUERA) / 0.3));
    // desde arriba se va por arriba y vuelve a acechar por abajo: nunca cruza por encima del pez
    if (s < 0) return baja < 1 ? { x: tajo.x, y: tajo.y + 7 * baja, z: 1.3 * baja } : { x: lerp(tajo.x, a.x, vuelve), y: lerp(a.y - 3, a.y, vuelve), z: a.z };
    if (baja < 1) return { x: tajo.x, y: tajo.y - 3.6 * baja, z: 1.3 * baja };
    return { x: lerp(tajo.x, a.x, vuelve), y: lerp(tajo.y - 3.6, a.y, vuelve), z: lerp(1.3, a.z, vuelve) };
  }
  // en la portada: la punta delante de la cara del pez, y cada poco un destello por el filo
  function posa(dt) {
    const T = 0.16, k = 0.05 * Math.sin(reloj.t * 1.3), a = T + k;
    destello = destello > 5 ? 0 : destello + dt / 0.6; brilla(destello);
    grupo.position.set(-3.55 - Math.sin(a) * hoja.top, -0.35 - Math.cos(a) * hoja.top, 0.9);
    grupo.rotation.set(0, ENSENA, -a);
  }
  return {
    posa,
    hoja, tajo, donde, pon,
    edad: () => reloj.t - tajo.t,
    ver(si) { grupo.visible = si; },
    clava(x, punta, desde = 1) { Object.assign(tajo, { x: x - (hoja.x0 + hoja.x1) / 2, y: punta - desde * hoja.top, t: reloj.t, modo: null, desde }); amenaza = 0; destello = 2; },
    // falta: pulsos hasta la próxima bola (Infinity si no hay). Al levantarse, un destello le recorre el filo
    paso(dt, falta) {
      const d = reloj.t - tajo.t, c = donde(), alza = d > FUERA && falta < 1.3;
      if (alza && amenaza < 0.05) destello = 0;
      amenaza += ((alza ? 1 : 0) - amenaza) * Math.min(1, dt * 11);
      destello += dt / 0.42; brilla(destello);
      const ensena = sm(cl((d - 0.26) / 0.3)), tiembla = d < CLAVADO ? 0.045 * Math.sin(d * 105) * (1 - d / CLAVADO) : 0;
      grupo.position.set(c.x, c.y, c.z);
      const vuelta = tajo.desde < 0 && d < FUERA ? Math.PI : 0;
      grupo.rotation.set(0, lerp(caida, ENSENA, ensena), vuelta + tiembla - 0.16 * ensena + 0.012 * amenaza * Math.sin(reloj.t * 38));
    },
  };
};
