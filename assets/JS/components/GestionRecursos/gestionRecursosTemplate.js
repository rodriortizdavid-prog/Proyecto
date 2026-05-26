export const mainTemplate = `
    <div class="table-section height-40">
        <div class="triple-table-header">
            <div class="title-search-group">
                <slot name="searchComponent"></slot>
            </div>

            <div class="button-group" id="buttonGroup">
                <button class="btn-save" disabled id="botonGuardarRecursos">
                    <i class="fas fa-save"></i> Guardar Recurso(s)
                </button>
                <button class="btn-add" disabled id="btnAddRecursos">
                    + Añadir Recurso
                </button>
            </div>
        </div>

        <div class="triple-table-wrapper" tabindex="0" id="divGestionRecursos">
            <table class="" id="tablaGestionRecursos" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
                <thead>
                    <tr>
                        <th data-key="DESCRIPCION" defaultSort="asc" sort="asc">
                            <article>
                                DESCRIPCIÓN
                                <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                            </article>
                        </th>
                        <th data-key="ID_ACCENTURE">
                            <article>
                                ID ACCENTURE
                                <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                            </article>
                        </th>
                        <th data-key="EXPEDIENTE_IBD" type="codeNumeric">
                            <article>
                                EXPEDIENTE IBD
                                <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                            </article>
                        </th>
                        <th data-key="MAIL_EMPRESA">
                            <article>
                                MAIL EMPRESA
                                <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                            </article>
                        </th>
                        <th data-key="DESCRIPCION_CALENDARIO">
                            <article>
                                CALENDARIO ASIGNADO
                                <button class="btnOrdenar1"><img class="arrowRight" alt=""></button>
                            </article>
                        </th>
                        <th filter="false" notExcel="true">ACCIONES</th>
                    </tr>
                </thead>
                <tbody id="tbodyRecursos">
                </tbody>
            </table>
        </div>

        <div class="table-footer" id="footerButtonGroup">
             <slot name="paginationComponent"></slot>
         </div>
    </div>

    <div class="table-section height-30" id="calendariosSection">
        <slot name="calendariosRecursosComponentSlot"></slot>
    </div>

    <div class="table-section height-30" id="proyectosSection">
        <slot name="proyectosRecursosComponentSlot"></slot>
    </div>
`;

export function rowTemplate({
    recurso,
    acciones = '',
    extraAttrs = ''
}) {
    return `
        <tr ${extraAttrs}>
            <td class="td-SinEstilo">
                <input type="text" class="disabledField descripcionInput form-control form-control-sm" name="descripcion" value="${recurso.DESCRIPCION ?? ''}" readonly>
            </td>
            <td class="td-SinEstilo">
                <input type="text" class="disabledField idAccentureInput form-control form-control-sm" name="idAccenture" value="${recurso.ID_ACCENTURE ?? ''}" readonly>
            </td>
            <td class="td-SinEstilo">
                <input type="text" class="disabledField expedienteInput form-control form-control-sm" name="expediente" value="${recurso.EXPEDIENTE_IBD ?? ''}" readonly>
            </td>
            <td class="td-SinEstilo">
                <input type="text" class="disabledField mailEmpresaInput form-control form-control-sm" name="mailEmpresa" value="${recurso.MAIL_EMPRESA ?? ''}" readonly>
            </td>
            <td class="td-SinEstilo calendarioAsignado">
                    ${recurso.DESCRIPCION_CALENDARIO ?? ''}
            </td>
            <td class="accionesRecurso">${acciones}</td>
        </tr>
    `;
}

export const defaultStyle = `
<style>
    html { overflow-y: hidden; }

    .disabledField {
        background-color: #ebf5ffff !important;
        cursor: not-allowed !important;
        pointer-events: none;
    }

    #tablaGestionRecursos {
        table-layout: fixed;
        width: 100%;
    }

    #tablaGestionRecursos th:nth-child(1) { width: 220px !important; } /* DESCRIPCION */
    #tablaGestionRecursos th:nth-child(2) { width: 140px !important; } /* ID ACCENTURE */
    #tablaGestionRecursos th:nth-child(3) { width: 130px !important; } /* EXPEDIENTE IBD */
    #tablaGestionRecursos th:nth-child(4) { width: 230px !important; } /* MAIL EMPRESA */
    #tablaGestionRecursos th:nth-child(5) { width: 220px !important; } /* CALENDARIO ASIGNADO */
    #tablaGestionRecursos th:nth-child(6) { width: 120px !important; } /* ACCIONES */

    .table-component {
        height: calc(100vh - 4.75rem) !important;
        display: flex !important;
        flex-direction: column !important;
    }

    .triple-table-wrapper {
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        position: relative !important;
    }

    .table-disabled {
        pointer-events: none;
        opacity: 0.5;
    }

    #calendariosSection > slot,
    #proyectosSection > slot {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
    }
</style>
`;
