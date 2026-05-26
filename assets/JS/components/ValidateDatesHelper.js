import { log } from './Logger.js?v=20260220_1';
import { NotyfService } from './notyfService.js?v=20260220_1';

export function formatFecha(date) {
    if (!date || !(date instanceof Date) || isNaN(date)) return '';
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
}

export class ValidateDateHelper {

    /** @type {NotyfService} */
    notyf = new NotyfService();

    fechaMaxima = (() => {
        const d = new Date("9999-12-31");
        d.setHours(0, 0, 0, 0);
        return d;
    })();

    constructor() {
        this.notyf = new NotyfService();
    }

    validarFechasTabla(params) {
        const { elementos, fechaAlta, fechaBaja, labelElemento = 'elemento' } = params;

        return this.validarFechas(elementos) && this.validarTabla({ elementos, fechaAlta, fechaBaja, labelElemento });
    }

    /**
     * Validates that each element has a valid fechaDesde and that fechaDesde <= fechaHasta.
     * Expects the same elementos array passed to validarTabla.
     * @param {{ fechaDesde: Date|string, fechaHasta: Date|string }[]} elementos
     * @returns {boolean}
     */
    validarFechas(elementos) {
        for (const [index, { fechaDesde, fechaHasta }] of elementos.entries()) {
            const desde = (fechaDesde instanceof Date && !isNaN(fechaDesde)) ? fechaDesde : null;
            const hasta = (fechaHasta instanceof Date && !isNaN(fechaHasta)) ? fechaHasta : null;

            if (!desde) {
                this.notyf.error(`La fecha de inicio no puede estar vacía.`);
                return false;
            }
            if (hasta && desde > hasta) {
                this.notyf.error(`La fecha de inicio no puede ser mayor que la fecha de fin.`);
                return false;
            }
        }
        return true;
    }

    /**
     * Validates table assignment data generically (cells, profiles, etc.).
     *
     * Each element in `elementos` must be:
     *   { codigo: number|string, descripcion: string, porcentaje: number, fechaDesde: Date, fechaHasta: Date }
     *
     * @param {{
     *   elementos: { codigo: any, descripcion: string, porcentaje: number, fechaDesde: Date, fechaHasta: Date }[],
     *   fechaAlta: Date|null,
     *   fechaBaja: Date|null,
     *   labelElemento: string
     * }} params
     * @returns {boolean}
     */
    validarTabla({ elementos, fechaAlta, fechaBaja, labelElemento = 'elemento' }) {
        const fechaMaxima = this.fechaMaxima;

        const toDateNorm = (v) => {
            if (!v) return null;
            const d = new Date(v);
            d.setHours(0, 0, 0, 0);
            return isNaN(d.getTime()) ? null : d;
        };
        fechaAlta = toDateNorm(fechaAlta);
        fechaBaja = toDateNorm(fechaBaja);

        if (elementos.length === 0) {
            this.notyf.error(`No hay ${labelElemento}s para validar`);
            return false;
        }

        const fechasClave = new Set();
        const mapaElementos = new Map();

        elementos.forEach((elemento, index) => {
            let { codigo, descripcion, porcentaje, fechaDesde, fechaHasta } = elemento;

            // fechaHasta vacío o nulo equivale a "sin fecha de fin" → usar la fecha máxima
            if (!fechaHasta || fechaHasta === '') fechaHasta = new Date(fechaMaxima);

            const desdeNorm = new Date(fechaDesde);
            desdeNorm.setHours(0, 0, 0, 0);
            fechasClave.add(desdeNorm.getTime());

            if (fechaHasta.getTime() === fechaMaxima.getTime()) {
                // Límite abierto: la propia fecha máxima marca el extremo final
                fechasClave.add(fechaMaxima.getTime());
            } else if (fechaBaja && fechaHasta.getTime() === fechaBaja.getTime()) {
                // La fecha de baja del recurso también es límite absoluto; no se suma un día
                fechasClave.add(fechaBaja.getTime());
            } else {
                // Caso general: el siguiente intervalo empieza el día después del fin de este
                const hastaMas1 = new Date(fechaHasta);
                hastaMas1.setDate(hastaMas1.getDate() + 1);
                hastaMas1.setHours(0, 0, 0, 0);
                fechasClave.add(hastaMas1.getTime());
            }

            mapaElementos.set(index, { codigo, descripcion, porcentaje, fechaDesde: desdeNorm, fechaHasta });
        });

        if (fechasClave.size === 0) {
            this.notyf.error('No se pudieron procesar las fechas');
            return false;
        }

        // Ordenar las fechas clave de menor a mayor para iterar los intervalos en orden cronológico
        const fechasOrdenadas = [...fechasClave].sort((a, b) => a - b).map(ts => new Date(ts));

        // Fase 2: si se proporcionan fechaAlta y fechaBaja, la primera y última fecha clave
        // deben coincidir exactamente con ellas (cobertura total del período del recurso)
        if (fechaAlta && fechaBaja) {
            if (fechaAlta.getTime() !== fechasOrdenadas[0].getTime()) {
                this.notyf.error(`No existe ningún ${labelElemento} para la fecha de alta: ${formatFecha(fechaAlta)}`);
                return false;
            }
            if (fechaBaja.getTime() !== fechasOrdenadas[fechasOrdenadas.length - 1].getTime()) {
                this.notyf.error(`No existe ningún ${labelElemento} activo para el recurso`);
                return false;
            }
        }

        // Fase 3: iterar cada intervalo [fechasOrdenadas[i], fechasOrdenadas[i+1] - 1 día]
        // y validar que los elementos activos en ese período cumplen las reglas de negocio
        for (let i = 0; i < fechasOrdenadas.length - 1; i++) {
            const fechaInicio = fechasOrdenadas[i];
            // El extremo superior del intervalo es la fecha siguiente menos un día,
            // salvo si esa fecha es la máxima (no se le resta nada, es el límite abierto)
            let fechaFin = new Date(fechasOrdenadas[i + 1]);
            fechaFin = fechaFin.getTime() === fechaMaxima.getTime()
                ? fechaFin
                : new Date(fechaFin.setDate(fechaFin.getDate() - 1));

            // Elementos cuyo rango cubre completamente el intervalo actual
            const elementosActivos = [];
            mapaElementos.forEach(el => {
                if (el.fechaDesde.getTime() <= fechaInicio.getTime() && el.fechaHasta.getTime() >= fechaFin.getTime()) {
                    elementosActivos.push(el);
                }
            });

            // Regla 1: no puede haber dos elementos con el mismo código en el mismo intervalo
            const codigos = elementosActivos.map(e => e.codigo);
            const codigosUnicos = new Set(codigos);
            if (codigos.length !== codigosUnicos.size) {
                const codigoDup = codigos.find((c, idx) => codigos.indexOf(c) !== idx);
                const elementoDup = elementosActivos.find(e => e.codigo === codigoDup);
                const nombre = elementoDup?.descripcion ?? `Código ${codigoDup}`;
                const intervalo = `${formatFecha(fechaInicio)} - ${formatFecha(fechaFin)}`;
                this.notyf.error(`El ${labelElemento} ${nombre} está repetido en el intervalo ${intervalo}`);
                return false;
            }

            // Regla 2: la suma de porcentajes de los elementos activos debe ser exactamente 100
            const totalPorcentaje = elementosActivos.reduce((sum, e) => sum + parseFloat(e.porcentaje), 0);
            const intervalo = `${formatFecha(fechaInicio)} - ${formatFecha(fechaFin)}`;

            if (totalPorcentaje === 0) {
                this.notyf.error(`No existe asignación a ${labelElemento} en el intervalo ${intervalo}`);
                return false;
            }
            if (totalPorcentaje !== 100) {
                this.notyf.error(`El porcentaje de asignación es ${totalPorcentaje} en el intervalo ${intervalo} y debe ser 100`);
                return false;
            }
        }

        return true;
    }
}
