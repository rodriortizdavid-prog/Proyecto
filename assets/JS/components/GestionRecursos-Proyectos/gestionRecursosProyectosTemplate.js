export const mainTemplate = `
        <div class="d-none" id="divProyectosRecursos" tabindex="0">
            <div class="triple-table-header">
                <div class="title-search-group"></div>
                <div class="button-group">
                    <button class="btn-save" disabled id="btnGuardarProyectos">
                        <i class="fas fa-save"></i> Guardar
                    </button>
                    <button class="btn-add" disabled id="btnAddProyecto">
                        + Añadir Proyecto
                    </button>
                </div>
            </div>
            <div class="triple-table-wrapper" id="divtablaProyecto" tabindex="0">
                <table class="tablaProyectosRecursos" id="tablaProyectosRecursos" sortableclass="btnOrdenar1" keys="on">
                    <thead>
                        <tr>
                            <th defaultSort="asc" sort="asc" filter="false">
                                <article>PROYECTO<button class="btnOrdenar1"><img class="arrowUp"></button></article>
                            </th>
                            <th type="date">
                                <article>FECHA ALTA<button class="btnOrdenar1"><img class="arrowRight"></button></article>
                            </th>
                            <th type="date">
                                <article>FECHA BAJA<button class="btnOrdenar1"><img class="arrowRight"></button></article>
                            </th>
                            <th filter="false" notExcel="true">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="tablaProyectosRecursosTbody"></tbody>
                </table>
            </div>
        </div>
`;

export const defaultStyle = `
    <style>
        :host {
            display: flex;
            flex-direction: column;
            flex: 1;
            min-height: 0;
            height: 100%;
        }
        .table-section {
            min-height: 0;
        }
        .table-disabled {
            pointer-events: none;
            opacity: 0.5;
        }
        .triple-table-wrapper {
            min-height: 0 !important;
            overflow-y: auto !important;
        }

        #divProyectosRecursos {
            display: flex;
            flex-direction: column;
            flex: 1;
            min-height: 0;
            overflow: hidden;
        }

        #tablaProyectosRecursos {
            table-layout: fixed;
            width: 100%;
        }
        #tablaProyectosRecursos th:nth-child(1) { width: 36%; }
        #tablaProyectosRecursos th:nth-child(2) { width: 22%; }
        #tablaProyectosRecursos th:nth-child(3) { width: 22%; }
        #tablaProyectosRecursos th:nth-child(4) { width: 20%; }
        #tablaProyectosRecursos td:nth-child(1) { padding-left: 14px; }
    </style>
`;

const formatFecha = (value) => {
    if (!value) return '';
    const raw = typeof value === 'object' && value.date ? value.date : value;
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '';
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
};

export function rowTemplate({ proyecto, acciones = '', extraAttrs = '' }) {
    console.log("🚀 ~ rowTemplate ~ proyecto:", proyecto)
    return `
        <tr ${extraAttrs}>
            <td>${proyecto.proyectoDescripcion || ''}</td>
            <td>
                <date-picker class='td-SinEstilo componenteFechaAltaProyectosRecursos controlForm' emit="true"
                    data-label-text=' ' data-default-date='${formatFecha(proyecto.FECHA_ALTA ?? new Date())}'>
                </date-picker>
            </td>
            <td>
                <date-picker class='td-SinEstilo componenteFechaBajaProyectosRecursos controlForm' emit="true"
                    data-label-text=' ' data-default-date='${formatFecha(proyecto.FECHA_BAJA !== null ? proyecto.FECHA_BAJA : '9999-12-31')}'>
                </date-picker>
            </td>
            <td class="accionesProyecto">${acciones}</td>
        </tr>
    `;
}
