import { ErrorAuth } from "./errores.js";
import { CAMPOS_DATOS, datosDe, emisorDe, validarDatos } from "../datos-empresa.js";

// Datos de la empresa para sus comprobantes (5.34): leerlos y cambiarlos desde la administración.
// Mismo patrón que la marca (./marca.js): rutas en `/auth`, sin obligar al gateway a montar nada nuevo.

export function crearServicioDatos({ Empresa }, { responderError, exigirCsrf }) {
  async function empresaOrError(empresaId) {
    const e = await Empresa.findById(empresaId).lean();
    if (!e || e.activa === false) throw new ErrorAuth("NO_ENCONTRADO", "empresa no encontrada");
    return e;
  }

  // Facturas pedidas (5.88): hoy una sola regla, si el número de la factura es obligatorio al marcarla como emitida.
  const facturacionDe = (empresa) => ({ numeroObligatorio: empresa?.facturacion?.numeroObligatorio === true });

  async function leerFacturacion({ empresaId }) {
    return facturacionDe(await empresaOrError(empresaId));
  }

  async function guardarFacturacion({ empresaId, cambios }) {
    await empresaOrError(empresaId);
    if (!cambios || typeof cambios !== "object" || Array.isArray(cambios)) throw new ErrorAuth("DATOS_INVALIDOS", "se esperaba un objeto con los cambios");
    const extra = Object.keys(cambios).filter((k) => k !== "numeroObligatorio");
    if (extra.length) throw new ErrorAuth("DATOS_INVALIDOS", `campos no admitidos (${extra.join(", ")})`);
    if (typeof cambios.numeroObligatorio !== "boolean") throw new ErrorAuth("DATOS_INVALIDOS", "numeroObligatorio: true o false");
    await Empresa.updateOne({ _id: empresaId }, { $set: { "facturacion.numeroObligatorio": cambios.numeroObligatorio } });
    return leerFacturacion({ empresaId });
  }

  const respuesta = (empresa) => ({ datos: datosDe(empresa), vista: emisorDe(empresa) });

  /** `datos`: lo guardado (cada campo o null); `vista`: cómo se imprime en un recibo (con el nombre y el logo). */
  async function leerDatos({ empresaId }) {
    return respuesta(await empresaOrError(empresaId));
  }

  async function guardarDatos({ empresaId, cambios }) {
    const empresa = await empresaOrError(empresaId);
    const nuevos = validarDatos(cambios, datosDe(empresa));
    const set = {};
    const unset = {};
    for (const c of CAMPOS_DATOS) (nuevos[c] === null ? unset : set)[`datos.${c}`] = nuevos[c] === null ? "" : nuevos[c];
    await Empresa.updateOne({ _id: empresaId }, { ...(Object.keys(set).length ? { $set: set } : {}), ...(Object.keys(unset).length ? { $unset: unset } : {}) });
    return leerDatos({ empresaId });
  }

  const envolver = (fn) => async (req, res, next) => {
    try {
      await fn(req, res);
    } catch (e) {
      responderError(res, e, next);
    }
  };

  return {
    api: { leerDatos, guardarDatos, leerFacturacion, guardarFacturacion },
    manejadores: {
      leerFacturacion: envolver(async (req, res) => res.status(200).json(await leerFacturacion({ empresaId: req.auth.empresaId }))),
      guardarFacturacion: envolver(async (req, res) => {
        exigirCsrf(req);
        res.status(200).json(await guardarFacturacion({ empresaId: req.auth.empresaId, cambios: req.body }));
      }),
      leerDatos: envolver(async (req, res) => res.status(200).json(await leerDatos({ empresaId: req.auth.empresaId }))),
      guardarDatos: envolver(async (req, res) => {
        exigirCsrf(req);
        res.status(200).json(await guardarDatos({ empresaId: req.auth.empresaId, cambios: req.body }));
      }),
    },
  };
}
