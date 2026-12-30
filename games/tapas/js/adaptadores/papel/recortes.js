// Fans Of Tapas · adaptador · RECORTES DE PAPEL: farolillos colgados arriba y sevillanas con su palito abajo, que van saliendo según avanza
// la canción y bailan al compás, y el confeti. Se dibujan en la capa de encima.
'use strict';
// `parejas`: los bailaores (bailaores.js), por el nombre de su sevillana; sin ellos, bailan solas
FT.creaRecortes = (figuras, tam, parejas = null) => {
  const { lerp, sm, atras, PI } = FT, COLORES = ['#d3261c', '#ffc62e', '#1f7fb8', '#2f9a4a', '#ff8a1f', '#fff3d6'];
  const farol = (x, dibujo) => ({ farol: true, x, alto: 0.17, dibujo, sale: 0, v: 0 }), sevillana = (x, alto, dibujo) => ({ farol: false, x, alto, dibujo, sale: 0, v: 0 });
  // en el orden en que salen
  const lista = [farol(0.24, 'farolRojo'), sevillana(0.055, 0.34, 'roja'), farol(0.76, 'farolVerde'), farol(0.5, 'farolRojo'), sevillana(0.945, 0.34, 'amarilla'), farol(0.37, 'farolVerde'),
    farol(0.63, 'farolRojo'), sevillana(0.145, 0.29, 'azul'), farol(0.89, 'farolRojo'), farol(0.305, 'farolRojo'), sevillana(0.855, 0.29, 'roja'), farol(0.695, 'farolVerde'), farol(0.435, 'farolVerde'), farol(0.565, 'farolVerde')];
  // las figuras nuevas traen sus farolillos en orden (`faroles`) y dos posturas por bailaora, que cambian cada dos pulsos
  if (figuras.faroles) lista.filter(s => s.farol).forEach((s, i) => { s.papel = figuras.faroles[i % figuras.faroles.length]; });
  const postura = (dibujo, turno) => (Array.isArray(dibujo) ? dibujo[(turno >> 1) & 1] : dibujo);
  // la primera de cada traje tiene pareja; `sitio`: dónde baila ella con los bailaores fuera; `el`: el suyo, con su sitio. Pegados, se juntan en medio
  function emparejadas(sevillanas) {
    const SITIOS = { roja: [0.05, 0.13], amarilla: [0.95, 0.87], azul: [0.215, 0.285] };
    sevillanas.forEach((s, i) => {
      const primera = sevillanas.findIndex(q => q.dibujo === s.dibujo) === i;
      s.sitio = primera ? SITIOS[s.dibujo][0] : 0.79;
      if (primera) s.el = { x: SITIOS[s.dibujo][1], sale: 0, v: 0 };
    });
  }
  const azar = () => Math.random() - 0.5;
  if (parejas) emparejadas(lista.filter(s => !s.farol));
  let confeti = [], color = 0, junta = 0;

  function papelito(i, lados) {
    const s = i % 2 ? 1 : -1, comun = { c: COLORES[color++ % COLORES.length], r: 4 + Math.random() * 5, t: 0, redondo: i % 3 === 0 };
    if (lados) return { ...comun, x: s < 0 ? -5 : tam.ancho + 5, y: tam.alto * (0.55 + 0.4 * Math.random()), vx: -s * (120 + Math.random() * 420), vy: -(260 + Math.random() * 420), a: Math.random() * 6, w: azar() * 14 };
    return { ...comun, x: Math.random() * tam.ancho, y: -10 - Math.random() * 90, vx: azar() * 60, vy: 40 + Math.random() * 80, a: 0, w: azar() * 12 };
  }
  function pintaFarol(g, s, i, b, animo) {
    const h = tam.alto * s.alto;
    g.translate(tam.ancho * s.x, -h * 1.15 * (1 - s.sale) - 4);
    g.rotate(Math.sin((b * PI) / 2 + i * 1.3) * 0.13 * animo);
    g.drawImage(s.papel || figuras[s.dibujo], -h / 2, -h * 0.06, h, h);
  }
  // hacia dónde mira y cuánto se le ve: una vez cada 8 pulsos le dan la vuelta al palito
  function cara(turno, enPulso) {
    const lado = Math.floor(turno / 8) % 2 ? -1 : 1, c = lado * (turno % 8 === 7 ? Math.cos(PI * sm(Math.min(1, enPulso * 1.25))) : 1);
    return Math.abs(c) < 0.06 ? 0.06 : c;
  }
  // como un papel pegado a un palo que mueves con la mano: tirón al empezar cada pulso y luego quieto
  function pintaMarioneta(g, { x, alto, sale }, dibujo, i, b, animo) {
    const h = tam.alto * alto, palo = h * 0.58, pulso = Math.floor(b), enPulso = b - pulso, lado = (((pulso + i) % 2) + 2) % 2 ? 1 : -1;
    g.translate(tam.ancho * x, tam.alto + h * 0.12 + h * 1.7 * (1 - sale) - Math.sin(Math.min(1, enPulso * 2) * PI) * h * 0.12 * animo);
    g.rotate(lerp(-lado, lado, atras(Math.min(1, enPulso * 3.2))) * 0.13 * animo);
    g.fillStyle = '#8a5526'; g.fillRect(-3.5, -palo - h * 0.45, 7, palo + h * 0.6);
    g.fillStyle = '#d9a566'; g.fillRect(-2, -palo - h * 0.45, 3, palo + h * 0.6);
    g.translate(0, -palo - h * 0.36);
    g.scale(cara((((pulso + i * 2) % 16) + 16) % 16, enPulso), 1);
    g.drawImage(postura(dibujo, pulso + i), -h / 2, -h / 2, h, h);
  }
  // Ella y, si ya ha salido, él: detrás y con el mismo aire. `junta`, de 0 (cada uno en su sitio) a 1 (pegados)
  function pintaSevillana(g, s, i, b, animo) {
    if (!s.el || s.el.sale < 0.01) return pintaMarioneta(g, s, figuras[s.dibujo], i, b, animo);
    const pulso = Math.floor(b), lado = cara((((pulso + i * 2) % 16) + 16) % 16, b - pulso), medio = (s.x + s.el.x) / 2, brazo = (0.19 * s.alto * tam.alto * lado) / tam.ancho, [suelto, otro, pegado] = parejas[s.dibujo];
    g.save(); pintaMarioneta(g, { x: lerp(s.el.x, medio + brazo, junta), alto: s.alto * 1.05, sale: s.el.sale }, junta > 0.5 ? pegado : [suelto, otro], i, b, animo); g.restore();
    pintaMarioneta(g, { x: lerp(s.x, medio - brazo, junta), alto: s.alto, sale: s.sale }, figuras[s.dibujo], i, b, animo);
  }
  const muelle = (q, meta, dt) => { q.v += ((meta - q.sale) * 110 - q.v * 14) * dt; q.sale += q.v * dt; };
  function mueveConfeti(c, i, dt) {
    c.t += dt; c.vy = Math.min(150, c.vy + 620 * dt); c.vx *= 1 - 1.4 * dt;
    c.x += c.vx * dt + Math.sin(c.t * 5 + i) * 0.7; c.y += c.vy * dt; c.a += c.w * dt;
    return c.y <= tam.alto + 12 && c.t <= 6;
  }
  function pintaConfeti(g, c, i) {
    g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.scale(1, Math.cos(c.t * 7 + i)); g.fillStyle = c.c;
    if (c.redondo) { g.beginPath(); g.arc(0, 0, c.r * 0.7, 0, 7); g.fill(); } else g.fillRect(-c.r, -c.r * 0.5, c.r * 2, c.r);
    g.restore();
  }
  return {
    total: lista.length,
    confeti(n, lados = true) { for (let i = 0; i < n && confeti.length < 170; i++) confeti.push(papelito(i, lados)); },
    limpia() { confeti = []; },
    // cuantos: los que asoman; b: el compás en pulsos; fiesta: de 0 a 1, cuánto se mueven; baile: 0 ellas solas, 1 con los bailaores y 2 pegados
    pinta(g, dt, cuantos, b, fiesta, baile = 0) {
      const poco = Math.min(1, dt * 5);
      junta += ((baile > 1 ? 1 : 0) - junta) * poco;
      const animo = lerp(0.8, 1.2, fiesta);
      lista.forEach((s, i) => {
        muelle(s, i < cuantos ? 1 : 0, dt);
        if (parejas && !s.farol) { s.casa = s.casa || s.x; s.x += ((baile ? s.sitio : s.casa) - s.x) * poco; }
        if (s.el) muelle(s.el, baile && i < cuantos ? 1 : 0, dt);
        if (s.sale < 0.01 && i >= cuantos) return;
        g.save(); (s.farol ? pintaFarol : pintaSevillana)(g, s, i, b, animo); g.restore();
      });
      confeti = confeti.filter((c, i) => mueveConfeti(c, i, dt));
      confeti.forEach((c, i) => pintaConfeti(g, c, i));
    },
  };
};
