// Fans of Pop · LOS EQUIPOS DE CADA MUNDO (tarea 780): para cada mundo (del 1 al 30), varios equipos de 3 compañeros de los mundos ya pasados con los que el
// generador pone los toques (regiones/limite.js, ppQuienEs): el límite deja pasar con todos, así que cada nivel tiene varias maneras de ganarse. El primero es el que más ayuda.
// La escribe herramientas/pruebas/balance/pop/equipos-mundo.mjs: NO se edita a mano. Datos fijos, sin lógica.
'use strict';
const PP_EQUIPOS_MUNDO = Object.freeze([
  [[]],   // mundo 1
  [['bunny', 'becario']],   // mundo 2
  [['ceo', 'bunny', 'becario']],   // mundo 3
  [['ceo', 'bunny', 'copito'], ['ceo', 'copito', 'becario'], ['ceo', 'bunny', 'becario'], ['bunny', 'copito', 'becario']],   // mundo 4
  [['ceo', 'bunny', 'copito'], ['ceo', 'medusa', 'becario'], ['ceo', 'copito', 'medusa'], ['ceo', 'bunny', 'medusa'], ['ceo', 'copito', 'becario']],   // mundo 5
  [['algodon', 'ceo', 'copito'], ['algodon', 'bunny', 'medusa'], ['ceo', 'bunny', 'becario'], ['copito', 'becario', 'medusa'], ['algodon', 'ceo', 'bunny']],   // mundo 6
  [['algodon', 'ceo', 'copito'], ['algodon', 'bunny', 'medusa'], ['ceo', 'bunny', 'becario'], ['ceo', 'medusa', 'nubecita'], ['copito', 'medusa', 'becario']],   // mundo 7
  [['algodon', 'ceo', 'bunny'], ['algodon', 'copito', 'becario'], ['ceo', 'copito', 'medusa'], ['algodon', 'hada', 'medusa'], ['bunny', 'copito', 'hada']],   // mundo 8
  [['algodon', 'copito', 'ceo'], ['algodon', 'hada', 'bunny'], ['algodon', 'medusa', 'sirena'], ['ceo', 'hada', 'becario'], ['copito', 'bunny', 'becario']],   // mundo 9
  [['algodon', 'ceo', 'copito'], ['algodon', 'hada', 'bunny'], ['algodon', 'sirena', 'medusa'], ['ceo', 'hada', 'sirena'], ['ceo', 'bunny', 'medusa']],   // mundo 10
  [['astro', 'algodon', 'ceo'], ['astro', 'bunny', 'copito'], ['astro', 'medusa', 'sirena'], ['algodon', 'bunny', 'medusa'], ['algodon', 'copito', 'sirena']],   // mundo 11
  [['astro', 'algodon', 'copito'], ['astro', 'ceo', 'pulguita'], ['algodon', 'ceo', 'bunny'], ['algodon', 'pulguita', 'medusa'], ['astro', 'bunny', 'medusa']],   // mundo 12
  [['astro', 'algodon', 'zorroguadana'], ['astro', 'copito', 'ceo'], ['astro', 'pulguita', 'bunny'], ['algodon', 'copito', 'pulguita'], ['zorroguadana', 'ceo', 'pulguita']],   // mundo 13
  [['astro', 'algodon', 'copito'], ['astro', 'zorroguadana', 'gatitollovido'], ['astro', 'ceo', 'pulguita'], ['algodon', 'zorroguadana', 'pulguita'], ['algodon', 'ceo', 'gatitollovido']],   // mundo 14
  [['astro', 'algodon', 'zorroguadana'], ['astro', 'copito', 'ceo'], ['astro', 'gatitollovido', 'pulguita'], ['algodon', 'copito', 'gatitollovido'], ['zorroguadana', 'copito', 'pulguita']],   // mundo 15
  [['astro', 'zorroguadana', 'algodon'], ['astro', 'gatitollovido', 'ceo'], ['astro', 'pulguita', 'bunny'], ['zorroguadana', 'gatitollovido', 'pulguita'], ['zorroguadana', 'becario', 'ceo']],   // mundo 16
  [['astro', 'algodon', 'becario'], ['astro', 'ceo', 'gatitollovido'], ['astro', 'pulguita', 'copito'], ['algodon', 'ceo', 'pulguita'], ['algodon', 'gatitollovido', 'copito']],   // mundo 17
  [['astro', 'algodon', 'ceo'], ['astro', 'hada', 'zorroguadana'], ['algodon', 'zorroguadana', 'pulguita'], ['algodon', 'hada', 'zombifresa'], ['zorroguadana', 'ceo', 'bunny']],   // mundo 18
  [['algodon', 'zorroguadana', 'astro'], ['nubeolimpica', 'ceo', 'astro'], ['algodon', 'ceo', 'bunny'], ['zorroguadana', 'ceo', 'gatitollovido'], ['nubeolimpica', 'algodon', 'hada']],   // mundo 19
  [['algodon', 'zorroguadana', 'astro'], ['nubeolimpica', 'pocioncita', 'astro'], ['nubeolimpica', 'zorroguadana', 'copito'], ['nubeolimpica', 'algodon', 'ceo'], ['zorroguadana', 'ceo', 'pocioncita']],   // mundo 20
  [['reyconejo', 'astro', 'zorroguadana'], ['reyconejo', 'algodon', 'ceo'], ['astro', 'algodon', 'bunny'], ['reyconejo', 'bunny', 'copito'], ['zorroguadana', 'algodon', 'copito']],   // mundo 21
  [['reyconejo', 'astro', 'zorroguadana'], ['reyconejo', 'algodon', 'becario'], ['astro', 'algodon', 'bunny'], ['reyconejo', 'bunny', 'ceo'], ['zorroguadana', 'algodon', 'ceo']],   // mundo 22
  [['reyconejo', 'astro', 'zorroguadana'], ['reyconejo', 'algodon', 'copito'], ['astro', 'algodon', 'pocioncita'], ['reyconejo', 'pocioncita', 'bunny'], ['zorroguadana', 'algodon', 'bunny']],   // mundo 23
  [['pocioncita', 'reyconejo', 'astro'], ['reyconejo', 'zorroguadana', 'algodon'], ['nubeolimpica', 'hada', 'reyconejo'], ['zorroguadana', 'ceo', 'astro'], ['nubeolimpica', 'astro', 'algodon']],   // mundo 24
  [['dinogominola', 'reyconejo', 'zorroguadana'], ['nubeolimpica', 'reyconejo', 'astro'], ['zorroguadana', 'pocioncita', 'astro'], ['dinogominola', 'astro', 'algodon'], ['reyconejo', 'pocioncita', 'algodon']],   // mundo 25
  [['dinogominola', 'reyconejo', 'astro'], ['dinogominola', 'zorroguadana', 'becario'], ['nubeolimpica', 'zorroguadana', 'reyconejo'], ['hada', 'reyconejo', 'becario'], ['zorroguadana', 'hada', 'astro']],   // mundo 26
  [['nubeolimpica', 'reyconejo', 'astro'], ['dinogominola', 'reyconejo', 'zorroguadana'], ['reyconejo', 'hada', 'algodon'], ['dinogominola', 'astro', 'algodon'], ['hada', 'astro', 'zorroguadana']],   // mundo 27
  [['dinogominola', 'nubeolimpica', 'reyconejo'], ['dinogominola', 'ceo', 'astro'], ['nubeolimpica', 'pocioncita', 'astro'], ['pocioncita', 'ceo', 'reyconejo'], ['algodon', 'astro', 'reyconejo']],   // mundo 28
  [['dinogominola', 'aprendizmago', 'reyconejo'], ['nubeolimpica', 'zorroguadana', 'reyconejo'], ['dinogominola', 'nubeolimpica', 'astro'], ['aprendizmago', 'zorroguadana', 'astro'], ['dinogominola', 'zorroguadana', 'hada']],   // mundo 29
  [['dinogominola', 'aprendizmago', 'reyconejo'], ['dinogominola', 'nubeolimpica', 'astro'], ['nubeolimpica', 'zorroguadana', 'reyconejo'], ['aprendizmago', 'zorroguadana', 'astro'], ['dinogominola', 'hada', 'zorroguadana']],   // mundo 30
].map(equipos => Object.freeze(equipos.map(e => Object.freeze(e)))));
