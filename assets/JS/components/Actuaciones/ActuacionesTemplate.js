import { headersMap, sortButtonUp, sortButtonRight, } from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
    <div class="dual-table-header">
        <div class="title-search-group">
            <h3 class="dual-table-title">Actuaciones</h3>
        </div>
        <div class="button-group">
            <button class="btn-add d-none" id="crearActuacion">+ Añadir Actuación</button>
        </div>
    </div>
    
    <div class="dual-table-wrapper" id="divTablaActuaciones" tabindex="0">
        <table class="" id="tablaActuaciones" keys=on sortableClass="btnOrdenar1">
            <thead>
                <tr>
                    <th type="hour" defaultSort="asc" sort="asc">
                        <article>${headersMap.get("hora inicio")}${sortButtonUp}</article>
                    </th>
                    <th>
                        <article>${headersMap.get("hora fin")}${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>${headersMap.get("descripcion")}${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>${headersMap.get("actividad")}${sortButtonRight}</article>
                    </th>
                    <th type="numeric">
                        <article>${headersMap.get("horas")}${sortButtonRight}</article>
                    </th>
                    <th notExcel="true" class="registroRetenes">
                        <article>${headersMap.get("acciones")}</article>
                    </th>
                </tr>
            </thead>
            <tbody id="tbodyActuaciones">
            </tbody>
        </table>
    </div>
`;

export const rowTemplateConsulta = `
    <tr actuacion={actuacion}>
        <td class="td-SinEstilo">{horaInicio}</td>
        <td class="td-SinEstilo">{horaFin}</td>
        <td>{descripcion}</td>
        <td>{actividad}</td>
        <td>{horas}</td>
        <td class="registroRetenes">{acciones}</td>
    </tr>
`;

export const componentStyle = `
    <style>
    /* El componente debe ocupar todo el espacio de su sección */
    :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        background: white;
    }

    .dual-table-wrapper {
        min-height: 26vh !important;
        flex: 1;
        overflow: auto;
        padding: 0 0.75rem 0.75rem;
        position: relative;
    }

    #tablaActuaciones {
        width: 100% !important;
        table-layout: fixed;
    }

    #tablaActuaciones td {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    #tbodyActuaciones tr {
        height: 3rem !important;    
    }

    /* Anchos específicos de columnas */
    #tablaActuaciones th:nth-child(1) {
        width: 50px !important;
    }

    #tablaActuaciones th:nth-child(2) {
        width: 50px !important;
    }

    #tablaActuaciones th:nth-child(3) {
        width: 230px !important;
    }

    #tablaActuaciones th:nth-child(4) {
        width: 230px !important;
    }

    #tablaActuaciones th:nth-child(5) {
        width: 30px !important;
    }

    #tablaActuaciones th:nth-child(6) {
       width: 35px !important;
    }

    .registroRetenes{
        display: none;
    }

    .horaInicio, .horaFin {
        font-size: 0.7rem !important;
    }

    </style>
`;