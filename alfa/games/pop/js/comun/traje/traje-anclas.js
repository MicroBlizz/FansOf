// Fans of Pop · DÓNDE TIENE LA CABEZA cada compañero (tarea 965, ADR 462): [x, y] del centro de lo alto de su cabeza dentro de su
// cuadro (0 a 1), sacado de su dibujo de img-liso/ (la primera fila con un tramo opaco de al menos un tercio del ancho: se salta orejas
// y antenas). Un compañero nuevo sin apuntar lleva el gorro en el centro, arriba; si queda mal, se apunta aquí.
'use strict';
const PP_TRAJE_ANCLAS = Object.freeze({
  bunny: [0.5, 0.2], becario: [0.5, 0.12], lola: [0.4, 0.05], cofre: [0.51, 0.13], ceo: [0.5, 0.03], copito: [0.41, 0.23],
  medusa: [0.43, 0.19], algodon: [0.49, 0.12], nubecita: [0.52, 0.1], hada: [0.51, 0.22], sirena: [0.47, 0.03],
  maneki: [0.48, 0.11], astro: [0.51, 0.04], ardilla: [0.34, 0.11], castor: [0.5, 0.09], capibara: [0.6, 0.12],
  pinguino: [0.53, 0.09], pato: [0.5, 0.19], cangrejo: [0.51, 0.21], osito: [0.63, 0.08], mariquita: [0.5, 0.19],
  zorro: [0.28, 0.15], suricata: [0.46, 0.03], mapache: [0.46, 0.08], pulpito: [0.62, 0.11], mariposa: [0.5, 0.28],
  luciernaga: [0.52, 0.22], erizo: [0.55, 0.14], huron: [0.57, 0.12], pezglobo: [0.54, 0.13], caballito: [0.52, 0.06],
  panda: [0.68, 0.12], mechavaca: [0.5, 0.09], pulguita: [0.5, 0.09], zorroguadana: [0.6, 0.1], gatitollovido: [0.33, 0.06],
  zombifresa: [0.5, 0.19], foquito: [0.35, 0.09], ambrosia: [0.5, 0.09], templete: [0.5, 0.06], nubeolimpica: [0.45, 0.07],
  pocioncita: [0.47, 0.1], reyconejo: [0.47, 0.19], conejomuralla: [0.52, 0.24], latitaturbo: [0.48, 0.19],
  vigilante: [0.54, 0.03], slimebote: [0.42, 0.04], castorartillero: [0.52, 0.1], suricatavidente: [0.55, 0.12],
  suricatamalojo: [0.52, 0.03], botiquinete: [0.49, 0.11], relojeterno: [0.5, 0.03], satelitin: [0.52, 0.25],
  minerito: [0.49, 0.14], tucanloco: [0.3, 0.12], cactuspinchudo: [0.5, 0.19], dinogominola: [0.43, 0.04],
  bolitanieve: [0.5, 0.1], piratapeque: [0.52, 0.04], juguetecuerda: [0.53, 0.19], aprendizmago: [0.48, 0.21],
  gamerjoystick: [0.5, 0.03], caballerito: [0.51, 0.19], telescopito: [0.41, 0.16], lagui: [0.51, 0.02], encogidin: [0.48, 0.1],
  chipito: [0.5, 0.06], consolita: [0.52, 0.15], camaritaojo: [0.5, 0.18], teletorrecita: [0.5, 0.09], cartuchito: [0.49, 0.03],
  torrecitargb: [0.42, 0.15], cargandito: [0.29, 0.05], nebulin: [0.47, 0.08], anillin: [0.5, 0.18], meteorin: [0.5, 0.1],
  cadete: [0.51, 0.14], cometin: [0.5, 0.18], gominolo: [0.5, 0.18], gemelin: [0.46, 0.07], galaxin: [0.5, 0.03],
  estrellin: [0.31, 0.12], constelin: [0.5, 0.13], progamerdorado: [0.5, 0.03], cupidodorado: [0.5, 0.22],
  truenodorado: [0.54, 0.04], recreativadorada: [0.41, 0.05], marinedorado: [0.51, 0.13], campeondorado: [0.53, 0.04],
  muneco: [0.5, 0.16],
});
