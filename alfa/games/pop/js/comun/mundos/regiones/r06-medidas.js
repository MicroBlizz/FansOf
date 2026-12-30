// Fans of Pop · TABLA DE MEDIDAS de la región 6 (la escribe herramientas/pruebas/pop/medidas-r6.mjs: NO se edita a mano; ver js/comun/mundos/regiones/elecciones.js, ppMedida).
// Clave 0 fácil y 1 difícil; una cadena por mundo (51 a 52) con sus 20 niveles separados por un espacio: «<elección><mínimo>/<límite>/<% que lo pasa>» (elección: cifra = intento
// de ppConstruye, letra = forma de ppFormasNuevo) o «-» si es un duelo. Siempre con equipo (la nueva dificultad). ppNivelMedido (regiones/limite.js) arma solo ese tablero.
'use strict';
PP_ELECCIONES.r6 = {
  0: [
    '039/47/100 051/60/100 164/72/70 061/67/67 267/73/70 155/60/80 056/62/70 065/71/70 363/72/70 142/47/70 049/54/83 160/65/70 048/52/70 157/65/67 067/75/67 446/50/77 044/48/67 558/62/67 068/75/67 -',
    '049/57/100 055/66/100 054/59/67 358/64/70 162/67/70 161/65/77 365/70/67 376/85/67 158/65/63 076/81/67 265/72/77 164/74/67 171/77/67 373/78/67 570/75/67 074/81/77 570/80/67 169/78/67 069/75/67 -',
  ],   // fácil
  1: [
    '260/64/57 076/80/50 377/83/47 454/57/50 - 253/59/57 158/61/47 054/59/47 563/67/47 - 573/76/53 2101/106/50 188/93/47 472/77/47 - 259/64/57 261/62/47 365/68/47 290/93/47 -',
    '181/87/53 063/67/47 283/89/50 271/76/47 - 274/80/53 276/81/47 283/86/47 079/83/47 - 070/74/53 088/93/47 5103/110/43 292/98/47 - 099/105/53 071/77/47 4110/116/47 5112/119/47 -',
  ],   // difícil
};
