import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";

export const mainTemplate = `

<div class="modal-overlay hidden" id="modalOverlay">
    <div class="modal-container">
        <div id="loadingOverlay" class="hidden">
            <span>Cargando...</span>
            <i class="fa fa-spinner fa-spin spinnerIcon" aria-hidden="true"></i>
        </div>
        <!-- Modal Header -->
        <div class="modal-header">
            <h3 class="modal-title" id="modalTitle">Seleccionar datos</h3>
            <button class="btn-close" id="closeBtn" title="Cerrar">x</button>
        </div>
        
        <!-- Modal Body -->
        <div class="modal-body">
            <div class="table-section height-70">
                <!-- Barra de acciones -->
                <div class="actions-bar">
                    <div class="selection-actions">
                        <button class="btn-clear-selection hidden" id="clearSelectionBtn">Limpiar selección</button>
                        <button class="btn btnLimpiarFiltros clearVisibility" id="clearSearchs">  <i class="fas fa-broom"></i> Limpiar Filtro(s) </button>
                    </div>
                    <div class="date-search-actions hidden" id="dateSearchActions">
                        <slot name="datePickerComponent"></slot>
                        <button class="btn btnBuscar" id="btnBuscar">Buscar</button>
                    </div>
                    <div class="date-search-actions hidden" id="tipoSearchActions">
                        <slot name="selectComponent"></slot>
                    </div>
                </div>

                <!-- Contenedor de la tabla de datos -->
                <div class="table-container">
                    <div class="table-scroll-wrapper" id="divtablaDataPicker" tabindex="0">
                        <table id="tablaDataPicker" keys=on sortableClass="btnOrdenar1">
                            <thead>
                                <tr id="trSearchFilters" data-NotGetHeaders="true">
                                    <th class="checkbox-column"></th>
                                    <th><slot name="firstComponent"></slot></th>
                                    <th><slot name="secondComponent"></slot></th>
                                    <th><slot name="thirdComponent"></slot></th>
                                    <th><slot name="fourthComponent"></slot></th>
                                    <th><slot name="fifthComponent"></slot></th>
                                    <th><slot name="sixthComponent"></slot></th>
                                    <th><slot name="seventhComponent"></slot></th>
                                    <th><slot name="eighthComponent"></slot></th>
                                    <th><slot name="ninthComponent"></slot></th>
                                    <th><slot name="tenthComponent"></slot></th>
                                    <th><slot name="eleventhComponent"></slot></th>
                                    <th><slot name="twelfthComponent"></slot></th>
                                </tr>
                            </thead>
                            <tbody id="tbodyDataPicker"></tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="table-section height-30" id="height-30">
                <div class="choice-section">
                    <div class="choice-container">
                        <slot name="choiceComponent" id="choiceSlot"></slot>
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

export const peticionHeaderTemplate = `
<tr>
    <th class="checkbox-column">
        <input type="checkbox" id="selectAllCheckbox">
    </th>
    <th  defaultSort="asc" sort="asc">
        <article>PETICIÓN${sortButtonUp}</article> 
    </th>
    <th>
        <article>TÍTULO${sortButtonRight}</article>
    </th>
    <th>
        <article>TIPO PETICIÓN${sortButtonRight}</article>
    </th>
    <th>
        <article>NIVEL AGRUPACIÓN${sortButtonRight}</article>
    </th>
    <th>
        <article>RESPONSABLE${sortButtonRight}</article>
    </th>
    <th>
        <article>NATURALEZA${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA RECEPCIÓN${sortButtonRight}</article>
    </th>
    <th>
        <article>INFO ORIGEN${sortButtonRight}</article>
    </th>

</tr>
`;

export const personaHeaderTemplate = `
<tr>
    <th class="checkbox-column">
        <input type="checkbox" id="selectAllCheckbox">
    </th>
    <th  defaultSort="asc" sort="asc">
        <article>RECURSO${sortButtonUp}</article>
    </th>
    <th>
        <article>EID${sortButtonRight}</article>
    </th>
    <th>
        <article>CELULA${sortButtonRight}</article>
    </th>
    <th>
        <article>JEFE EQUIPO${sortButtonRight}</article>
    </th>
    <th>
        <article>ACTIVO${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA ALTA${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA BAJA${sortButtonRight}</article>
    </th>
    <th>
        <article>ES RLS${sortButtonRight}</article>
    </th>
</tr>
`;

export const personaHeaderTemplateNoCheckbox = `
<tr>
    <th defaultSort="asc" sort="asc">
        <article>RECURSO${sortButtonUp}</article>
    </th>
    <th>
        <article>EID${sortButtonRight}</article>
    </th>
    <th>
        <article>CELULA${sortButtonRight}</article>
    </th>
    <th>
        <article>JEFE EQUIPO${sortButtonRight}</article>
    </th>
    <th>
        <article>ACTIVO${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA ALTA${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA BAJA${sortButtonRight}</article>
    </th>
    <th>
        <article>ES RLS${sortButtonRight}</article>
    </th>
</tr>
`;

export const celulasHeaderTemplate = `
<tr>
    <th class="checkbox-column">
        <input type="checkbox" id="selectAllCheckbox">
    </th>
    <th sort="asc">
        <article>CÉLULA${sortButtonUp}</article> 
    </th>
    <th>
        <article>RESPONSABLE${sortButtonRight}</article>
    </th>
    <th>
        <article>EQUIPO${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA INICIO${sortButtonRight}</article>
    </th>
    <th>
        <article>FECHA FINAL${sortButtonRight}</article>
    </th>
    <th>
        <article>ACTIVA${sortButtonRight}</article>
    </th>
</tr>
`;

// Template para las filas de personas
export const personaRowTemplate = `
<tr data-id="{{RECUR_COD}}" data-type="persona" class="data-row">
    <td class="checkbox-column">
        <input type="checkbox" id="check-{{RECUR_COD}}" value="{{RECUR_COD}}" class="row-checkbox">
    </td>
    <td>{{RECUR_DESC}}</td>
    <td>{{INFRE_ID_ACCENTURE}}</td>
    <td>{{CELULA}}</td>
    <td>{{RESPONSABLE}}</td>
    <td>{{ACTIVO}}</td>
    <td>{{FECHA_ALTA}}</td>
    <td>{{FECHA_BAJA}}</td>
    <td>{{ES_RLS}}</td>
</tr>
`;

// Template para las filas de personas sin columna de checkbox (ej. RegistroIncurridos)
export const personaRowTemplateNoCheckbox = `
<tr data-id="{{RECUR_COD}}" data-type="persona" class="data-row">
    <td>{{RECUR_DESC}}</td>
    <td>{{INFRE_ID_ACCENTURE}}</td>
    <td>{{CELULA}}</td>
    <td>{{RESPONSABLE}}</td>
    <td>{{ACTIVO}}</td>
    <td>{{FECHA_ALTA}}</td>
    <td>{{FECHA_BAJA}}</td>
    <td>{{ES_RLS}}</td>
</tr>
`;

// Template para las filas de peticiones
export const peticionRowTemplate = `
<tr data-id="{{PETICION}}" data-type="peticion" class="data-row">
    <td class="checkbox-column">
        <input type="checkbox" id="check-{{PETICION}}" value="{{PETICION}}" class="row-checkbox">
    </td>
    <td>{{PETICION}}</td>
    <td>{{TITULO}}</td>
    <td>{{TIPO_PETICION}}</td>
    <td>{{NIVEL_AGRUPACION}}</td>
    <td>{{RESPONSABLE}}</td>
    <td>{{NATURALEZA}}</td>
    <td>{{FEC_RECEPCION}}</td>
    <td>{{INFO_ORIGEN}}</td>
</tr>
`;

// Template para las filas de células
export const celulasRowTemplate = `
<tr data-id="{{CEL_COD}}" data-type="celula" class="data-row">
    <td class="checkbox-column">
        <input type="checkbox" id="check-{{CEL_COD}}" value="{{CEL_COD}}" class="row-checkbox">
    </td>
    <td>{{CEL_DESC}}</td>
    <td>{{RECUR_DESC}}</td>
    <td>{{EQU_DESC}}</td>
    <td>{{CEL_DESDE}}</td>
    <td>{{CEL_HASTA}}</td>
    <td>{{ACTIVA}}</td>
</tr>
`;

export const componentStyle = `
<style>
    :host {
        font-family: Arial, sans-serif;
        --primary-color: rgb(177, 65, 224);
        --primary-hover: rgb(166, 21, 227);
        --border-color: #e5e7eb;
        --text-color: #374151;
        --text-secondary: #6b7280;
        --background-light: #f9fafb;
        --danger-color: #ef4444;
        
        --base-unit: 1rem;
        --small-padding: 0.5rem;
        --medium-padding: 0.75rem;
        --large-padding: 1rem;
        --button-height: 2rem;
        --input-height: 1.5rem;
    }

    :host {
        display: none !important;
    }

    /* Mostrar data-picker cuando tiene el atributo open */
    :host([open]) {
        display: block !important;
    }

    /* Asegurar que el modal-overlay está oculto cuando tiene clase hidden */
    :host .modal-overlay.hidden {
        display: none !important;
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
        pointer-events: auto; /* Permitir interacción cuando el overlay está visible */
    }

    .modal-overlay.hidden {
        display: none;
    }

    ::slotted(data-picker) {
        display: none !important;
    }

    /* Mostrar data-picker cuando el modal está activo */
    ::slotted(data-picker:not([hidden])) .modal-overlay:not(.hidden) {
    display: block !important;
    }

    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    #loadingOverlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 255, 255, 0.85);
        z-index: 9999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        border-radius: 0.75rem;
    }

    #loadingOverlay span {
        font-size: 2rem;
        font-weight: bold;
        margin-bottom: 1rem;
        color: var(--primary-color);
    }

    .spinnerIcon {
        font-size: 3.5rem !important;
        color: var(--primary-color);
    }

    #loadingOverlay.hidden {
        display: none;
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
        visibility: hidden; /* Oculta el elemento */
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
        flex: 0.9
    }

    .table-section.height-30 {
        flex: 0.4;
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

    .date-search-actions {
        display: flex;
        gap: var(--small-padding);
        flex-wrap: nowrap;
        align-items: center;
        margin-left: auto;
    }

    .date-search-actions.hidden {
        display: none !important;
    }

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

    .btnLimpiarFiltros {
        border: none;
        padding: 0.25rem 0.75rem;
        border-radius: 0.25rem;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        font-weight: bold;
        cursor: pointer;
        min-height: var(--button-height);
        white-space: nowrap;
        background: var(--primary-color);
        color: white;
    }

    .btnLimpiarFiltros:hover {
        background: var(--primary-hover);
        color: white;
    }

    .btnBuscar {
        border: none;
        padding: 0.25rem 0.75rem;
        border-radius: 0.25rem;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        font-weight: bold;
        cursor: pointer;
        min-height: var(--button-height);
        white-space: nowrap;
        background: var(--primary-color);
        color: white;
        transition: all 0.2s ease;
    }

    .btnBuscar:hover {
        background: var(--primary-hover);
        color: white;
        transform: translateY(-1px);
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
    #tablaDataPicker {
        table-layout: fixed;
        width: 100%;
        min-width: 600px;
        font-size: 0.75rem;
        border-collapse: collapse;
    }

    /* Fijar el thead */
    #tablaDataPicker thead {
        position: sticky;
        top: 0;
        z-index: 10;
        background: white;
    }

    /* Checkbox Styles */
    input[type="checkbox"] {
        cursor: pointer;
        width: clamp(1rem, 2vw, 1.25rem);
        height: clamp(1rem, 2vw, 1.25rem);
        accent-color: var(--primary-color);
        flex-shrink: 0;
    }

    /* Checkbox column: fixed 5% width */
    #tablaDataPicker:not([data-no-checkbox]) th:nth-child(1),
    #tablaDataPicker:not([data-no-checkbox]) td:nth-child(1) {
        width: 5%;
        min-width: 2.5rem;
        max-width: 3.5rem;
    }

    /* Sin columna de checkbox: ocultar celdas de la columna de checkbox */
    #tablaDataPicker[data-no-checkbox] .checkbox-column {
        display: none;
    }

    /* Sin columna de checkbox: todas las columnas a partes iguales */
    #tablaDataPicker[data-no-checkbox][data-col-count="8"] th,
    #tablaDataPicker[data-no-checkbox][data-col-count="8"] td {
        width: 12.5%;
    }

    /* Data columns: distribute remaining 95% equally */
    /* For celula (6 data columns): 95% / 6 = 15.83% each */
    #tablaDataPicker[data-col-count="6"] th:not(:first-child),
    #tablaDataPicker[data-col-count="6"] td:not(:first-child) {
        width: 15.83%;
    }

    /* For persona (8 data columns): 95% / 8 = 11.875% each */
    #tablaDataPicker[data-col-count="8"] th:not(:first-child),
    #tablaDataPicker[data-col-count="8"] td:not(:first-child) {
        width: 11.875%;
    }

    /* For peticion (8 data columns): 95% / 8 = 11.875% each */
    #tablaDataPicker[data-col-count="8"] th:not(:first-child),
    #tablaDataPicker[data-col-count="8"] td:not(:first-child) {
        width: 11.875%;
    }

    /* Ellipsis for overflowing cell content */
    #tablaDataPicker td, #tablaDataPicker th {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        padding-left: 0.5rem;
        padding-right: 0.5rem;
    }

    /* Checkbox column: centered content */
    #tablaDataPicker:not([data-no-checkbox]) th:nth-child(1),
    #tablaDataPicker:not([data-no-checkbox]) td:nth-child(1) {
        text-align: center;
        padding-left: 0.25rem;
        padding-right: 0.25rem;
    }

    #tbodyDataPicker td{
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        padding: 0.25rem 0.5rem;
    }

    #tablaDataPicker th {
        font-size: clamp(0.55rem, 1.2vw, 0.675rem);
        padding: 0.5rem 0.25rem;
    }

    /* Asegura que las celdas de filtro (trSearchFilters) no rompan el layout cuando hay menos slots usados */
    #trSearchFilters th { 
        background: #f9fafb; 
        position: relative; 
    }
    #trSearchFilters th:empty { 
        min-width: 0.25rem; 
        padding: 0; 
    }
    /* Colapsar por completo celdas de slots vacíos sin romper alineación de columnas */
    #trSearchFilters th.collapsed-slot { 
        width: 0 !important;
        min-width: 0 !important;
        max-width: 0 !important;
        padding: 0 !important;
        border: 0 !important;
        overflow: hidden !important;
        font-size: 0 !important;
        line-height: 0 !important;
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

    .checkbox-column {
        width: clamp(2.5rem, 5vw, 3rem);
        text-align: center;
        padding: 0.25rem !important;
    }

    /* Choice Section */
    .choice-section {
        border: 1px solid var(--border-color);
        border-radius: 0.375rem;
        padding: var(--small-padding);
        background: var(--background-light);
        flex-shrink: 0;
    }

    .choice-header {
        margin-bottom: var(--small-padding);
    }

    .choice-header label {
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        font-weight: 600;
        color: var(--text-color);
    }

    .choice-container {
        min-height: 2.5rem;
        background: white;
        border: 1px solid var(--border-color);
        border-radius: 0.25rem;
        padding: 0.375rem;
        overflow-wrap: break-word;
        word-wrap: break-word;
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
        background: var(--primary-color);
        color: white;
        border: 1px solid var(--primary-color);
    }

    .btn-accept:hover {
        background: var(--primary-hover);
        border-color: var(--primary-hover);
        transform: translateY(-1px);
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

    .data-row.multi-selected {
        background: #eff6ff;
        border-left: 4px solid var(--primary-color);
    }
    .data-row.multi-selected:hover {
        background: #dbeafe;
    }
</style>
`;