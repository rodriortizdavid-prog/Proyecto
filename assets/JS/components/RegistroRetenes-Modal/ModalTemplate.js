import { headersMap, sortButtonUp, sortButtonRight, } from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `

<div class="modal-overlay d-none" id="modalOverlay">
    <div class="modal-container">
        <!-- Modal Header -->
        <div class="modal-header">
            <h3 class="modal-title" id="modalTitle">Datos de la Disponibilidad</h3>
            <button class="btn-close" id="closeBtn" title="Cerrar">x</button>
        </div>
        
        <!-- Modal Body -->
        <div class="modal-body">
            <div class="table-section height-70">
                <!-- Barra de acciones -->
                <div class="actions-bar">
                    <div class="selection-actions">
                        <button class="btn-clear-selection hidden" id="clearSelectionBtn">Limpiar selección</button>
                        <button class="btn btnLimpiarFiltros clearVisibility" id="clearSearchs"> <i class="fa-solid fa-broom"></i> Limpiar Filtro(s) </button>
                    </div>
                </div>

                <!-- Contenedor de la tabla de datos -->
                <div class="table-container">
                    <div class="choice-header">
                        <label>Petición de la disponibilidad:</label>
                    </div>
                    <div class="table-scroll-wrapper" id="divtablaPeticiones" tabindex="0">
                        <table id="tablaPeticiones" keys=on sortableClass="btnOrdenar1">
                            <thead>
                                <tr id="trSearchFilters" data-NotGetHeaders="true">
                                    <th class="colTH-modulo">
                                        <slot name="searchModuloComponent"></slot>
                                    </th>
                                    <th class="colTH-tipopeticion">
                                        <slot name="searchTipoPeticionComponent"></slot>
                                    </th>
                                    <th class="colTH-retenpuntual">
                                        <slot name="searchRetenPuntualComponent"></slot>
                                    </th>
                                    <th class="colTH-peticion">
                                        <slot name="searchPeticionComponent"></slot>
                                    </th>
                                </tr>
                                <tr id="trNormalHeaders">
                                    <th class=""><article>${headersMap.get("modulo")}${sortButtonRight}</article></th>
                                    <th class=""><article>${headersMap.get("tipopeticion")}${sortButtonRight}</article></th>
                                    <th class=""><article>${headersMap.get("reten puntual")}${sortButtonRight}</article></th>
                                    <th class=""><article>${headersMap.get("peticion")}${sortButtonRight}</article></th>
                                </tr>
                            </thead>
                            <tbody id="tbodyPeticiones"></tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="table-section height-30">
                <div id="choiceSectionHeader">
                    <div class="choice-section">
                        <div id="divFecha">
                            <div class="choice-header">
                                <label>Fecha de disponibilidad:</label>
                            </div>
                            <div class="choice-container">
                                <slot name="slotDatePicker" id="datePicker"></slot>
                            </div>
                        </div>
                    </div>
                    <div class="choice-section">
                        <div id="divTitulo">
                            <div class="choice-header">
                                <label>Titulo de disponibilidad:</label>
                            </div>
                            <div class="choice-container">
                                <slot name="tituloDisponibilidad" id="tituloDisponibilidad"></slot>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
            <button class="btn-accept acceptBTNDisabled" id="acceptBtn">Confirmar</button>
        </div>
    </div>
</div>
`;

export const rowTemplatePeticiones = `
    <tr>
        <td>{modulo}</td>
        <td>{tipopeticion}</td>
        <td>{retenpuntual}</td>
        <td>{peticion}</td>
    </tr>
`;

export const defaultStyle = `
<style>
    :host {
        font-family: Arial, sans-serif;
        --primary-color: rgb(166, 21, 227);
        --primary-hover: rgb(140, 18, 190);
        --border-color: #e5e7eb;
        --text-color: #374151;
        --text-secondary: #6b7280;
        --background-light: #f9fafb;
        --success-color: #10b981;
        --danger-color: #ef4444;
        --warning-color: #f59e0b;
        
        --base-unit: 1rem;
        --small-padding: 0.5rem;
        --medium-padding: 0.75rem;
        --large-padding: 1rem;
        --button-height: 2rem;
        --input-height: 1.5rem;
        
        /* Asegurar que el modal no afecte al layout cuando está oculto */
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1000;
    }

    /* Cuando el modal está visible, permitir interacción */
    :host([visible]) {
        pointer-events: auto;
    }

    /* Modal Overlay */
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        backdrop-filter: blur(4px);
        animation: fadeIn 0.2s ease-out;
        overflow-y: auto;
        box-sizing: border-box;
        pointer-events: auto;
    }

    .modal-overlay.d-none {
        display: none !important;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }
    
    /* Modal Container */
    .modal-container {
        background: white;
        border-radius: 0.75rem;
        width: 90vw;
        max-height: 85vh;
        min-width: 90vw;
        height: 85vh;
        min-height: 85vh;
        display: flex;
        flex-direction: column;
        animation: slideIn 0.3s ease-out;
        overflow: hidden;
        box-sizing: border-box;
    }

    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(-20px) scale(0.95);
        }
        to {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    /* Modal Header */
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--small-padding) var(--medium-padding);
        border-bottom: 1px solid var(--primary-color);
        background: var(--background-light);
        flex-shrink: 0;
        min-height: 3rem;
    }

    .modal-title {
        margin: 0;
        font-size: clamp(0.875rem, 2vw, 1rem);
        font-weight: 600;
        color: var(--primary-color);
        line-height: 1.2;
    }

    .btn-close {
        background: none;
        border: none;
        font-size: clamp(1rem, 2.5vw, 1.25rem);
        font-weight: bold;
        cursor: pointer;
        color: var(--text-secondary);
        width: clamp(1.5rem, 4vw, 2rem);
        height: clamp(1.5rem, 4vw, 2rem);
        border-radius: 0.375rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        flex-shrink: 0;
    }

    .btn-close:hover {
        background: #fee2e2;
        color: var(--danger-color);
        transform: scale(1.1);
    }

    .clearVisibility {
        visibility: hidden;
    }

    .btnLimpiarFiltros {
        background-color: rgb(177, 65, 224);
        color: white;
        font-weight: bold;
        border-color: rgb(255, 255, 255);
        margin-left: 0.7%;
    }

    .btnLimpiarFiltros:hover {
        background-color: rgb(166, 21, 227);
        color: white;
        border-color: rgb(255, 255, 255);
    }

    /* Modal Body */
    .modal-body {
        padding: var(--small-padding) var(--medium-padding);
        overflow: hidden;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: var(--small-padding);
        min-height: 0;
        box-sizing: border-box;
    }

    /* Table Section */
    .table-section {
        display: flex;
        flex-direction: column;
        overflow: hidden;
        background: white;
    }

    .table-section.height-70 {
        flex: 2.33;
    }

    .table-section.height-30 {
        flex: 0.43;
    }

    /* Actions Bar */
    .actions-bar {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        padding: 0.25rem 0;
        border-bottom: 1px solid var(--border-color);
        flex-shrink: 0;
        min-height: 2rem;
        gap: var(--small-padding);
    }

    .selection-actions {
        width: 100%;
        display: flex;
        gap: var(--small-padding);
        flex-wrap: nowrap;
        align-items: center;
    }

    .btn-select-all,
    .btn-clear-selection {
        border: none;
        padding: 0.25rem 0.75rem;
        border-radius: 0.25rem;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        min-height: var(--button-height);
        white-space: nowrap;
        flex-shrink: 0;
    }

    .btn-select-all {
        background: var(--primary-color);
        color: white;
    }

    .btn-select-all:hover {
        background: var(--primary-hover);
        transform: translateY(-1px);
    }

    .btn-clear-selection {
        background: var(--danger-color);
        color: white;
    }

    .btn-clear-selection:hover {
        background: #dc2626;
        transform: translateY(-1px);
    }

    .btn-clear-selection.hidden {
        display: none;
    }

    /* Table Container - NUEVO */
    .table-container {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        min-height: 0;
    }

    /* Table Scroll Wrapper - CORREGIDO */
    .table-scroll-wrapper {
        flex: 1;
        overflow-x: auto;
        overflow-y: auto;
        max-width: 100%;
        box-sizing: border-box;
        position: relative;
        min-height: 0;
    }

    /* Table Styles */
    #tablaPeticiones {
        table-layout: fixed;
        width: 100%;
        min-width: 600px;
        font-size: 0.75rem;
        border-collapse: collapse;
    }

    /* Fijar el thead */
    #tablaPeticiones thead {
        position: sticky;
        top: 0;
        z-index: 10;
        background: white;
    }

    /* Fijar específicamente cada tr del thead */
    #tablaPeticiones thead tr:first-child {
        position: sticky;
        top: 0;
        z-index: 12;
        background: white;
    }

    #tablaPeticiones thead tr:nth-child(2) {
        position: sticky;
        top: 2rem;
        z-index: 11;
        background: white;
    }

    /* Eliminar separación entre filas del thead */
    #tablaPeticiones thead tr {
        margin: 0 !important;
        padding: 0 !important;
        border-spacing: 0 !important;
        box-shadow: none !important;
    }

    #tablaPeticiones th {
        margin: 0 !important;
        padding-top: 0.25rem !important;
        padding-bottom: 0.25rem !important;
        border: none !important;
    }

    /* Column widths */
    #tablaPeticiones thead th:nth-child(1) {
        width: 120px;
    }

    #tablaPeticiones thead th:nth-child(2) {
        width: 100px;
    }

    #tablaPeticiones thead th:nth-child(3) {
        width: 100px;
    }

    #tablaPeticiones thead th:nth-child(4) {
        width: 150px;
    }

    /* Body cell styles */
    #tbodyPeticiones td {
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 0.75rem;
        padding: 0.1rem 0.25rem;
        height: 1.5rem;
        line-height: 1.2;
    }

    #tbodyPeticiones tr:hover {
        color: black !important;
        background-color: rgb(250, 234, 255) !important;
    }

    /* Checkbox Styles */
    input[type="checkbox"] {
        cursor: pointer;
        width: clamp(1rem, 2vw, 1.25rem);
        height: clamp(1rem, 2vw, 1.25rem);
        accent-color: var(--primary-color);
        flex-shrink: 0;
    }

    .data-row {
        cursor: pointer;
        transition: all 0.15s ease;
    }

    .data-row:hover {
        background: #f8fafc;
    }

    .data-row.selected {
        background: #eff6ff;
        border-left: 4px solid var(--primary-color);
    }

    .data-row.selected:hover {
        background: #dbeafe;
    }

    .data-row.inactive-row {
        opacity: 0.6;
        font-style: italic;
    }

    .checkbox-column {
        width: clamp(2.5rem, 5vw, 3rem);
        text-align: center;
        padding: 0.25rem !important;
    }

    /* Choice Section - COMPACTA */
    .choice-section {
        border: 1px solid var(--border-color);
        border-radius: 0.375rem;
        padding: 0.375rem;
        background: var(--background-light);
        margin: 0;
        flex-shrink: 0;
        min-height: auto;
    }

    /* Contenedor de fecha + título - COMPACTO */
    #choiceSectionHeader {
        display: flex;
        align-items: stretch;
        gap: 0.5rem;
        padding: 0.25rem 0;
        border-bottom: 1px solid var(--border-color);
    }

    /* Caja de Fecha - COMPACTA */
    #choiceSectionHeader .choice-section:nth-child(1) {
        flex: 0 0 30%;
        min-height: auto;
        margin: 0;
    }

    /* Caja de Título - COMPACTA */
    #choiceSectionHeader .choice-section:nth-child(2) {
        flex: 1;
        min-height: auto;
        margin: 0;
    }

    .choice-header {
        margin-bottom: 0.25rem;
    }

    .choice-header label {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--text-color);
    }

    /* Choice Container - COMPACTO */
    .choice-container {
        min-height: 2.5rem;
        background: white;
        border: 1px solid var(--border-color);
        border-radius: 0.25rem;
        padding: 0.25rem;
        overflow-wrap: break-word;
        word-wrap: break-word;
        display: flex;
        align-items: stretch;
    }

    /* Slots específicos */
    slot[name="slotDatePicker"],
    slot[name="tituloDisponibilidad"] {
        display: block !important;
        width: 100%;
        min-height: 1.8rem;
    }

    /* Contenedores específicos para date-picker y text-area */
    .choice-container date-picker,
    .choice-container text-area-component {
        width: 100% !important;
        min-height: 1.8rem !important;
        display: block !important;
    }

    /* Asegurar visibilidad de elementos del formulario */
    .choice-container input,
    .choice-container textarea,
    .choice-container select {
        min-height: 1.8rem !important;
        width: 100% !important;
        border: 1px solid var(--border-color) !important;
        padding: 0.25rem !important;
        border-radius: 0.25rem !important;
        display: block !important;
        visibility: visible !important;
        font-size: 0.8rem !important;
    }

    /* Forzar visibilidad para web components */
    .choice-container * {
        visibility: visible !important;
        opacity: 1 !important;
    }

    /* Modal Footer */
    .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: var(--small-padding);
        padding: var(--small-padding) var(--medium-padding);
        border-top: 1px solid var(--border-color);
        background: var(--background-light);
        flex-shrink: 0;
        min-height: 3.5rem;
        align-items: center;
    }

    .btn-cancel,
    .btn-accept {
        padding: 0.5rem 1rem;
        border-radius: 0.25rem;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
        border: none;
        min-width: 5rem;
        min-height: var(--button-height);
        white-space: nowrap;
        flex-shrink: 0;
    }

    .acceptBTNDisabled {
        background-color: #e0e0e0 !important;
        color: #bdbdbd !important;
        border: 1px solid #cccccc !important;
        box-shadow: none !important;
        cursor: not-allowed !important;
        pointer-events: none !important;
        opacity: 0.7 !important;
        filter: grayscale(60%) !important;
    }

    .btn-cancel {
        background: white;
        color: var(--text-color);
        border: 1px solid var(--border-color);
    }

    .btn-cancel:hover {
        background: var(--background-light);
        border-color: var(--text-secondary);
        transform: translateY(-1px);
    }

    .btn-accept {
        background: var(--primary-color);
        color: white;
        border: 1px solid var(--primary-color);
    }

    .btn-accept:hover {
        background: var(--primary-hover);
        border-color: var(--primary-hover);
        transform: translateY(-1px);
    }

    /* Custom Scrollbar para la tabla */
    .table-scroll-wrapper::-webkit-scrollbar {
        width: 6px;
        height: 6px;
    }

    .table-scroll-wrapper::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
    }

    .table-scroll-wrapper::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;
    }

    .table-scroll-wrapper::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
        .modal-container {
            width: 90vw;
            max-height: 85vh;
            height: 85vh;
            min-width: 90vw;
        }

        .modal-header {
            padding: var(--small-padding);
            min-height: 2.5rem;
        }

        .modal-title {
            font-size: 0.875rem;
        }

        .modal-body {
            padding: var(--small-padding);
            gap: 0.25rem;
        }

        .actions-bar {
            flex-direction: row;
            gap: 0.375rem;
            align-items: center;
            min-height: auto;
            padding: 0.375rem 0;
            justify-content: flex-start;
        }

        .selection-actions {
            justify-content: flex-start;
            flex-wrap: wrap;
        }

        .modal-footer {
            padding: var(--small-padding);
            flex-direction: row;
            justify-content: center;
            gap: 0.75rem;
            min-height: 3rem;
        }

        .btn-cancel,
        .btn-accept {
            padding: 0.5rem 1rem;
            min-width: 4rem;
            flex: 0 1 auto;
        }

        #tablaPeticiones th:nth-child(1) {
            width: 8% !important;
        }
        #tablaPeticiones th:nth-child(2),
        #tablaPeticiones th:nth-child(3),
        #tablaPeticiones th:nth-child(4),
        #tablaPeticiones th:nth-child(5),
        #tablaPeticiones th:nth-child(6) {
            width: 18.4% !important;
        }

        /* Responsive para choice sections */
        #choiceSectionHeader {
            flex-direction: column;
            align-items: stretch;
        }

        #choiceSectionHeader .choice-section:nth-child(1),
        #choiceSectionHeader .choice-section:nth-child(2) {
            flex: 1;
            width: 100%;
        }
    }

    @media (max-width: 480px) {
        .modal-container {
            width: 90vw;
            min-width: 90vw;
            max-height: 85vh;
            height: 85vh;
        }
        
        .choice-container {
            min-height: 2rem;
            font-size: 0.7rem;
        }

        .selection-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 0.25rem;
        }

        .btn-select-all,
        .btn-clear-selection {
            width: 100%;
            text-align: center;
        }
    }

    @media (max-resolution: 1dppx) {
        .modal-container {
            max-width: 90vw;
        }
    }
</style>
`;