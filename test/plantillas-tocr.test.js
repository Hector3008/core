import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PLANTILLAS, plantillasPara } from "../src/modelos/plantillas.js";
import { permite } from "../src/permisos.js";

describe("plantilla de roles de tocr", () => {
  it("cada estación tiene su rol", () => {
    const t = PLANTILLAS.tocr;
    assert.ok(permite(t.recepcion_casos, "estacion:recepcion"));
    assert.ok(permite(t.atencion_casos, "estacion:atencion"));
    assert.ok(permite(t.consulta_casos, "estacion:consulta"));
  });

  it("nadie fuera de su estación: la atención no abre ni cierra, la consulta solo lee", () => {
    const t = PLANTILLAS.tocr;
    assert.equal(permite(t.atencion_casos, "estacion:recepcion"), false);
    assert.equal(permite(t.atencion_casos, "documento:crear"), false);
    assert.equal(permite(t.recepcion_casos, "estacion:atencion"), false);
    for (const p of ["estacion:recepcion", "estacion:atencion", "documento:crear", "documento:editar", "cliente:crear"])
      assert.equal(permite(t.consulta_casos, p), false, p);
  });

  it("los nombres de rol de tocr no chocan con los de otros servicios", () => {
    const otros = Object.entries(PLANTILLAS).filter(([s]) => s !== "tocr").flatMap(([, roles]) => Object.keys(roles));
    for (const rol of Object.keys(PLANTILLAS.tocr)) assert.equal(otros.includes(rol), false, rol);
  });

  it("al contratar tocr la empresa recibe admin y los tres roles", () => {
    assert.deepEqual(Object.keys(plantillasPara(["tocr"])).sort(), ["admin", "atencion_casos", "consulta_casos", "recepcion_casos"]);
  });
});
