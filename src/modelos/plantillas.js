// Plantillas de rol por servicio. Se copian a cada empresa al crearla.
export const PLANTILLAS = {
  base: {
    admin: ["*"],
  },
  tobt: {
    mesero: [
      "estacion:creacion",
      "estacion:carta",
      "documento:crear",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:leer",
      "cliente:crear",
      "cliente:cuenta",
      "fidelizacion:canjear",
    ],
    cocina: [
      "estacion:cocina",
      "documento:leer",
      "documento:editar",
      "catalogo:disponibilidad",
    ],
    delivery: [
      "estacion:delivery",
      "documento:leer",
      "documento:editar",
      "cliente:leer",
    ],
  },
  siscore: {
    vendedor: [
      "estacion:creacion",
      "documento:crear",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:*",
    ],
    almacen: [
      "estacion:produccion",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
    ],
    revisor: [
      "estacion:revision",
      "estacion:bandeja",
      "documento:leer",
      "documento:editar",
    ],
  },
  // topd (to Picking and Dispatch): ventas → picking → despacho (arquitectura 5.71). Reemplaza a siscore.
  topd: {
    vendedor: [
      "estacion:creacion",
      "estacion:bandeja",
      "documento:crear",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:*",
    ],
    almacen: [
      "estacion:produccion",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:leer",
    ],
    revisor: [
      "estacion:revision",
      "estacion:bandeja",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:leer",
    ],
  },

  // tocr (to Case Record): clientes, sujetos atendidos y servicios prestados por caso (arquitectura 5.90).
  // Nombres de rol propios de tocr: no chocan con los de tobt, topd ni agatas.
  tocr: {
    recepcion_casos: [
      "estacion:recepcion",
      "documento:crear",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:*",
    ],
    atencion_casos: [
      "estacion:atencion",
      "documento:leer",
      "documento:editar",
      "catalogo:leer",
      "cliente:leer",
    ],
    consulta_casos: [
      "estacion:consulta",
      "documento:leer",
      "catalogo:leer",
      "cliente:leer",
    ],
  },

  agatas: {
    mesero_juego: ["juego:validar", "juego:leer"],
  },
};

export function plantillasPara(servicios) {
  const out = { ...PLANTILLAS.base };
  for (const s of servicios) Object.assign(out, PLANTILLAS[s] ?? {});
  return out;
}
