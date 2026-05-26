import { headersMap, sortButtonUp, sortButtonRight, } from '../DefaultTemplate.js?v=20260220_1';

export const componentTemplate = `
    <div class="table-header">
        <div class="title-search-group">
            <slot name="searchComponent" id="filtrarRetenes"></slot>
        </div>

        <div class="center-section">
            <p id="periodo">Periodo:</p>
        </div>

        <div class="button-group">
            <button class="btn-add" id="btnRevisar">ACTUALIZAR</button>
        </div>
    </div>

    <div class="table-wrapper" tabindex="0" id="divRevisionRetenes">
        <table id="tablaRevisionDisponibilidades" sortableclass="btnOrdenar1" keys="on">
            <thead>
                <tr>
                    <th>
                        <article>RECURSO<button class="btnOrdenar1"> <img class="arrowRight"> </button>
                        </article>
                    </th>

                    <th>
                        <article>EID<button class="btnOrdenar1"> <img class="arrowRight"> </button>
                        </article>
                    </th>

                    <th>
                        COMENTARIOS
                    </th>
                </tr>
            </thead>
            <tbody id="tbodyDisponibilidades"></tbody>
        </table>
    </div>
`;

export const rowTemplate = `
    <tr>
        <td>{recurso}</td>
        <td>{eid}</td>
        <td>{datosRevision}</td>
    </tr>
`;

export const templateRevision = `
    <div>
        <label><strong>ALMA : </strong></label>
        <label class="fechaAlmaLabel">FECHA</label>
        <input class="inputForm fechaReten" type="text" readonly value="{fechaReten}">
        <label>CODIGO ACTUACION</label>
        <input class="inputForm codigoActuacion" type="text" readonly value="{codigoActuacion}">
        <label>HORAS</label>
        <input class="inputForm horasAlma" type="text" readonly value="{horasActuacion}">
    </div>
    <div>
        <label><strong>REGISTRO : </strong></label>
        <label class="fechaRegistroLabel">FECHA</label>
        <input class="inputForm fechaRegistro" type="text" readonly value="{fechaRegistro}">
        <label>CODIGO ACTUACION</label>
        <input class="inputForm codigoActuacionRegistro" type="text" readonly value="{codigoActuacionRegistro}">
        <label>HORAS</label>
        <input class="inputForm horasRegistro" type="text" readonly value="{horasRegistro}">
        <label>CODIGO DISPONIBILIDAD</label>
        <input class="inputForm codigoDisponibilidad codigoRevision" type="text" readonly value="{codigoDisponibilidad}">
    </div>
`;

export const componentStyles = `
<style>

    input {
        cursor: default !important;
    }

    #tablaRevisionDisponibilidades {
        table-layout: fixed !important;
        width: 100% !important;
    }

    #tablaRevisionDisponibilidades th:nth-child(1),
    #tablaRevisionDisponibilidades td:nth-child(1) {
        width: 130.5px !important;
    }

    #tablaRevisionDisponibilidades th:nth-child(2),
    #tablaRevisionDisponibilidades td:nth-child(2) {
        width: 130.5px !important;
    }

    #tablaRevisionDisponibilidades th:nth-child(3),
    #tablaRevisionDisponibilidades td:nth-child(3) {
        width: 800px !important;
    }

    .fechaAlmaLabel {
        margin-left: 20.5px !important;
    }

    .codigoRevision {
        width: 260px !important;
    }

    #periodo {
        height: 40px !important;
        margin-bottom: .5rem !important;
        display: flex !important;
        align-items: center !important;
    }

    
           /* Añadir estos estilos para habilitar scroll */
            .table-component {
                height: calc(100vh - 4.75rem) !important;
                display: flex !important;
                flex-direction: column !important;
            }

            .table-wrapper {
                flex: 1 1 auto !important;
                min-height: 0 !important;
                overflow-y: auto !important;
                position: relative !important;
            }


</style>
`;
