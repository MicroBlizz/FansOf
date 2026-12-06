// Fans of Pop · CARRERA DE GLOBOS (datos; tarea 125, ADR 309): los empleados del CEO que corren contra ti, sus excusas graciosas
// cuando se paran y lo que narra Lola. Solo datos: las reglas están en carrera-reglas.js y carrera-rivales.js; el inglés, en idioma/en-carrera.js.
'use strict';
const PP_CARRERA_DATOS = Object.freeze((() => {
  const f = Object.freeze;
  // id, nombre y dibujo (img-liso/sl-<dibujo>.png). Todos trabajan para el CEO: salen con la chapa «CEO»
  const e = (id, nombre, dibujo) => f({ id, nombre, dibujo });
  const EMPLEADOS = f([
    e('becario', 'El Becario', 'becario'),
    e('slimebote', 'Slimebote', 'slimebote'),
    e('capi', 'Capi del Café', 'capibara'),
    e('grapas', 'Sra. Grapas', 'pinguino'),
    e('excelito', 'Excelito', 'mapache'),
    e('fax', 'Don Fax', 'pato'),
    e('ventas', 'Zorro de Ventas', 'zorro'),
    e('rrhh', 'Osito de RRHH', 'osito'),
    e('medusa', 'Medusa Becaria', 'medusa'),
    e('contable', 'Castor Contable', 'castor'),
    e('recepcion', 'Suri de Recepción', 'suricata'),
    e('informatico', 'Erizo Informático', 'erizo'),
  ]);
  // lo que dice un empleado cuando se para en una vuelta (frases cortas, sin nombre: el globo ya dice quién es)
  const EXCUSAS = f([
    '¡Se me escapa el café!',
    'Tengo reunión. Otra vez.',
    'Estoy haciendo una foto.',
    'Se ha atascado la impresora.',
    'Contestando un correo del CEO.',
    'He perdido la grapadora.',
    'Pausa para el bocadillo.',
    'Reiniciando el ordenador.',
    'Firmando papeles.',
    'Buscando mis gafas.',
    'Me he dormido en la silla.',
    'Atendiendo el teléfono.',
  ]);
  return f({ EMPLEADOS, EXCUSAS });
})());
