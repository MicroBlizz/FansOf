// Fans of Squish · dominio · RETO DEL HUERTO: cuál toca en cada ronda. Los puzles del huerto son demasiado grandes para crearlos en el móvil, así
// que salen de un banco (datos/reto-huerto-*.js) en cuatro escalones: uno cada cuatro rondas. El azar llega de fuera.
'use strict';
SQ.RONDAS_POR_ESCALON = 4;
// la ronda i (la primera es la 0); `jugados`, los que ya han salido en esta partida: no repite hasta gastar el escalón
SQ.rondaHuerto = (i, jugados, azar) => {
  const banco = SQ.RETO_HUERTO[Math.min(SQ.RETO_HUERTO.length - 1, Math.floor(i / SQ.RONDAS_POR_ESCALON))];
  const nuevos = banco.filter(l => !jugados.includes(l)), donde = nuevos.length ? nuevos : banco;
  return donde[Math.min(donde.length - 1, Math.floor(azar() * donde.length))];
};
