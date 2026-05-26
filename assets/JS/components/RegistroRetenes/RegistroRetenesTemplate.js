import { headersMap, sortButtonUp, sortButtonRight, sortButtonDown } from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
    <div class="loading-overlay" id="loadingOverlay">
        <div>
            <div class="loading-dots">
                <div></div>
                <div></div>
                <div></div>
            </div>
            <p>Cargando, por favor espera...</p>
        </div>
    </div>

        <!-- SECCIÓN TABLA DISPONIBILIDADES (0% del espacio) -->
        <div class="table-section height-50">
            <div class="dual-table-header">
                <div class="title-search-group">
                    <h3 class="dual-table-title">Disponibilidades</h3>
                </div>
                    <div class="center-section">
                        <p id="periodo"> </p>
                    </div>
                <div class="button-group">
                    <button id="botonRegistrarRetenes" class="btn-save btnOculto">
                        <i class="fas fa-save"></i> Guardar Cambios
                    </button>
                    <button type="button" id="abrirBuscadorBtn" class="btn-add abrirBuscadorDisabled" 
                            data-bs-toggle="modal" data-bs-target="#modalBusqueda">
                        + Añadir disponibilidad
                    </button>
                </div>
            </div>

            <div class="dual-table-wrapper" id="divtablaDisponibilidades" tabindex="0">
                <table class="" id="tablaDisponibilidades" keys=on sortableclass="btnOrdenar1"> 
                    <thead>
                        <tr id="trNormalHeaders">
                            <th defaultSort="asc" sort="asc" type="date" class="">
                                <article>${headersMap.get("fecha")}${sortButtonDown}</article>
                            </th>
                            <th class="">
                                <article>${headersMap.get("modulo")}${sortButtonRight}</article>
                            </th>
                            <th class="">
                                <article>${headersMap.get("tipopeticion")}${sortButtonRight}</article>
                            </th>
                            <th class="">
                                <article>${headersMap.get("reten puntual")}${sortButtonRight}</article>
                            </th>
                            <th class="">
                                <article>${headersMap.get("peticion")}${sortButtonRight}</article>
                            </th>
                            <th class="titleColumn">
                                <article>${headersMap.get("titulo")}${sortButtonRight}</article>
                            </th>
                            <th class="">
                                <article>${headersMap.get("horas actuacion")}${sortButtonRight}</article>
                            </th>
                            <th notExcel="true" class="">
                                <article>${headersMap.get("acciones")}</article>
                            </th>
                        </tr>
                    </thead>
                    <tbody id="tbodyDisponibilidades"></tbody>
                </table>
            </div>
        </div>

        <!-- SECCIÓN TABLA ACTUACIONES (40% del espacio) -->
        <div class="table-section height-40 containerActuaciones d-none">
            <slot name="actuacionesComponent"></slot>
        </div>

    <slot name="ModalSlot" id="ModalSlot"></slot>
`;

export const rowTemplateDisponibilidades = `
    <tr>
        <td name="fecha">{fecha}</td>
        <td name="modulo">{modulo}</td>
        <td name="tipopeticion">{tipopeticion}</td>
        <td name="retenpuntual">{retenpuntual}</td>
        <td name="peticion">{peticion}</td>
        <td name="titulo">{titulo}</td>
        <td name="horasactuacion">{horasactuacion}</td>
        <td name="acciones">{acciones}</td>
    </tr>
`;

export const defaultStyle = `
    <style>
  /* COMPONENTE DEBE OCUPAR TODO EL ESPACIO DE GRID */

    slot[name="ModalSlot"] {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none; /* Permite que los clics pasen a través */
        z-index: 1000;
    }

    /* Cuando el modal esté activo, permitir interacción */
    slot[name="ModalSlot"]:has(modal-component[visible]) {
        pointer-events: auto;
    }

    /* Fondo de carga */
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        visibility: hidden;
        z-index: 9999;
    }

    .loading-overlay p {
        margin-top: 20px;
        font-size: 1.2em;
        color: white;
    }

    /* Resto de estilos... */
    #tablaDisponibilidades {
        table-layout: fixed;
        width: 100%;
    }

    .titleColumn {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis !important;
    }

    /* Anchos de columnas específicos */
    #tablaDisponibilidades thead th:nth-child(1),
    #tablaDisponibilidades th:nth-child(1) {
        width: 2.6% !important;
    }

    #tablaDisponibilidades thead th:nth-child(2),
    #tablaDisponibilidades th:nth-child(2) {
        width: 5.5% !important;
    }

    #tablaDisponibilidades thead th:nth-child(3),
    #tablaDisponibilidades th:nth-child(3) {
        width: 3% !important;
    }

    #tablaDisponibilidades thead th:nth-child(4),
    #tablaDisponibilidades th:nth-child(4) {
        width: 2.5% !important;
    }

    #tablaDisponibilidades thead th:nth-child(5),
    #tablaDisponibilidades th:nth-child(5) {
        width: 6% !important;
    }

    #tablaDisponibilidades thead th:nth-child(6),
    #tablaDisponibilidades th:nth-child(6) {
        width: 7.5% !important;
    }

    #tablaDisponibilidades thead th:nth-child(7),
    #tablaDisponibilidades th:nth-child(7) {
        width: 2.8% !important;
    }

    #tablaDisponibilidades thead th:nth-child(8),
    #tablaDisponibilidades th:nth-child(8) {
        width: 2% !important;
    }

    .abrirBuscadorDisabled {
        background-color: #e0e0e0 !important;
        color: #bdbdbd !important;
        border: 1px solid #cccccc !important;
        box-shadow: none !important;
        cursor: not-allowed !important;
        pointer-events: none !important;
        opacity: 0.7 !important;
        filter: grayscale(60%) !important;
    }

    .btnOculto {
        visibility: hidden;
    }

    .filasNoGuardadas {
        border-left: 7px solid rgb(166, 21, 227) !important;
    }

    #periodo {
        color: black !important;
        font-weight: bold !important;
        margin: 0;
    }

    .form-switch {
        padding-left: 6em !important;
        padding-top: 0.5em !important;
    }

    </style>
`;