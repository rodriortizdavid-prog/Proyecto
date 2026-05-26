export const mainTemplate = `
        <div class="d-none" id="divCalendariosRecursos" tabindex="0">
            <div class="triple-table-header">
                <div class="title-search-group"></div>
                <div class="button-group">
                    <button class="btn-save" disabled id="btnGuardarCalendarios">
                        <i class="fas fa-save"></i> Guardar
                    </button>
                    <button class="btn-add" disabled id="btnAddCalendario">
                        + Añadir Calendario
                    </button>
                </div>
            </div>
            <div class="triple-table-wrapper" id="divtablaRecurso" tabindex="0">
                <table class="tablaCalendariosRecursos" id="tablaCalendariosRecursos" sortableclass="btnOrdenar1" keys="on">
                    <thead>
                        <tr>
                            <th defaultSort="asc" sort="asc" filter="false">
                                <article>DESCRIPCION<button class="btnOrdenar1"><img class="arrowUp"></button></article>
                            </th>
                            <th type="date">
                                <article>FECHA_DESDE<button class="btnOrdenar1"><img class="arrowRight"></button>
                                </article>
                            </th>
                            <th type="date">
                                <article>FECHA_HASTA<button class="btnOrdenar1"><img class="arrowRight"></button></article>
                            </th>
                            <th filter="false" notExcel="true">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="tablaCalendariosRecursosTbody"></tbody>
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

        #divCalendariosRecursos {
            display: flex;
            flex-direction: column;
            flex: 1;
            min-height: 0;
            overflow: hidden;
        }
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

export function rowTemplate({ calendario, acciones = '', extraAttrs = '' }) {
    return `
        <tr ${extraAttrs}>
            <td>
                <my-select-filter data-external placeholder="Selecciona un calendario" class="td-SinEstilo">
                    <search-filter data-iconChanged="true" slot="selectSearchComponent" class="search-inputIcon"></search-filter>
                </my-select-filter>
            </td>
            <td>
                <date-picker class='td-SinEstilo componenteFechaDesdeCalendariosRecursos controlForm' emit="true"
                    data-label-text=' ' data-default-date='${formatFecha(calendario.FECHA_DESDE)}'>
                </date-picker>
            </td>
            <td>
                <date-picker class='td-SinEstilo componenteFechaFinCalendariosRecursos controlForm' emit="true"
                    data-label-text=' ' data-default-date='${formatFecha(calendario.FECHA_HASTA !== null ? calendario.FECHA_HASTA : '9999-12-31')}'>
                </date-picker>
            </td>
            <td class="accionesCalendario">${acciones}</td>
        </tr>
    `;
}
