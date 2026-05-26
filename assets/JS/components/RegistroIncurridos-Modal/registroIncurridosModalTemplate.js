// Importaciones necesarias
import {
    sortButtonRight,
    sortButtonUp,
    sortButtonDown
} from '../DefaultTemplate.js?v=20260220_1';

export const mainTemplate = `
<div class="modal-overlay d-none" id="modalOverlay">
  <div class="modal-container" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <div id="loadingOverlay" class="hidden">
            <span>Cargando...</span>
            <i class="fa fa-spinner fa-spin spinnerIcon" aria-hidden="true"></i>
        </div>

    <div class="modal-header">
      <h3 class="modal-title" id="modalTitle">Seleccione Tarea</h3>
      <button class="btn-close" id="closeBtn" type="button" aria-label="Cerrar modal" >
        ×
      </button>
    </div>

    <div class="modal-body">
        <div class="table-section height-70" id="tableSection">
            <div class="actions-bar">
            <div class="selection-actions">
                <slot name="selectComponent"></slot>
                <slot name="searchComponent"></slot>
                    <button class="btn-save clearVisibility" id="clearSearchs" type="button">
                    <i class="fas fa-broom" aria-hidden="true"></i> Limpiar Filtro(s)
                </button>
            </div>

            <div class="date-search-actions hidden" id="dateSearchActions">
                <i class="fa-solid fa-exclamation" id="exclamationIcon"></i>
                <slot name="datePickerMultipleComponent"></slot>
                <button class="btn-save btnBuscar" id="btnBuscar" type="button">Buscar</button>
            </div>
        </div>

            <div class="table-container">
                <div class="table-scroll-wrapper" tabindex="0" aria-label="Resultados de búsqueda">
                    <table id="tablaTarjetas" sortableclass="btnOrdenar1" keys="on" class="">
                    <thead id="theadTarjetas"></thead>
                    <tbody id="tbodyTarjetas"></tbody>
                    </table>
                </div>
            </div>
        </div>
          <div class="table-section height-30" id="choiceSection">
                <div class="choice-section">
                    <div class="choice-container">
                        <slot name="choiceComponent" id="choiceSlot"></slot>
                    </div>
                </div>
            </div>
    </div>

    <div class="modal-footer" id="modalFooter">
      <slot name="paginationComponent"></slot>
      <button class="btn-accept acceptBTNDisabled" id="acceptBtn" type="button">
        Confirmar
      </button>
    </div>
  </div>
</div>
`;



export const VIEWS = {
    jira: {
        tableClass: "tablaJiraTarjetas",
        showDatePicker: true,
        headers: `
            <tr id="trSearchFilters" class="jiraHeaderFilter" data-NotGetHeaders="true">
                <th class="columnToRemove">
                    <button class="btn-clear-selection hidden" id="clearSelectionBtn" type="button">
                        <i class="fas fa-broom" aria-hidden="true"></i> 
                    </button>
                </th>
                <th class="colTH-tipo">
                    <slot name="searchTipoTrabajoComponent"></slot>
                </th>
                <th class="colTH-clave">
                    <slot name="searchClaveComponent"></slot>
                </th>
                <th class="colTH-parent">
                    <slot name="searchPadreComponent"></slot>
                </th>
                <th class="colTH-gadgetNoFacturable">
                    <slot name="searchgadgetNoFacturableComponent"></slot>
                </th>
                <th class="colTH-gadgetFacturable">
                    <slot name="searchGadgetFacturableComponent"></slot>
                </th>
                <th class="colTH-fechacreacion">
                    <slot name="searchFechaCreacionComponent"></slot>
                </th>
                <th class="colTH-fechamodificacion">
                    <slot name="searchFechaModificacionComponent"></slot>
                </th>
                <th class="colTH-summary">
                    <slot name="searchSummaryComponent"></slot>
                </th>
                <th class="colTH-owner">
                    <slot name="searchOwnerComponent"></slot>
                </th>
                <th class="colTH-estadotarjeta">
                    <slot name="searchEstadoTarjetaComponent"></slot>
                </th>
            </tr>
            
            <tr id="trNormalHeaders" class="jiraHeader">
                <th class="checkbox-column columnToRemove">
                    <input type="checkbox" id="selectAllCheckbox">
                </th>
                <th type="text" data-key="TIPO">
                    <article>TARJETA${sortButtonRight}</article>
                </th>
                <th type="codeNumeric" data-key="CLAVE">
                    <article>CLAVE${sortButtonRight}</article>
                </th>
                <th type="codeNumeric" data-key="PARENT">
                    <article>PADRE${sortButtonRight}</article>
                </th>
                <th type="text" data-key="PETICION_GADGET">
                    <article>GADGET NO FACT${sortButtonRight}</article>
                </th>
                <th type="text" data-key="PETICION_GADGET_FACTURACION">
                    <article>GADGET FACT${sortButtonRight}</article>
                </th>
                <th defaultSort="desc" sort="desc" type="date" data-key="FECHA_CREACION">
                    <article>CREADA${sortButtonDown}</article>
                </th>
                <th type="date" data-key="FECHA_MODIFICACION">
                    <article>MODIF${sortButtonRight}</article>
                </th>
                <th type="text" data-key="SUMMARY">
                    <article>SUMMARY${sortButtonRight}</article>
                </th>
                <th type="text" data-key="OWNER">
                    <article>OWNER${sortButtonRight}</article>
                </th>
                <th type="text" data-key="ESTADO_TARJETA">
                    <article>ESTADO${sortButtonRight}</article>
                </th>
            </tr>
        `,
        rowTemplate: rowTemplateJira
    },

    gadget: {
        tableClass: "tablaGadgetTarjetas",
        showDatePicker: false,
        headers: `
            <tr id="trSearchFilters" class="gadgetHeaderFilter" data-NotGetHeaders="true">
                <th class="columnToRemove">
                    <button class="btn-clear-selection hidden" id="clearSelectionBtn" type="button">
                        <i class="fas fa-broom" aria-hidden="true"></i> 
                    </button>
                </th>
                <th class="colTH-tipopeticion">
                    <slot name="searchTipoPeticionComponent"></slot>
                </th>
                <th class="colTH-codigo">
                    <slot name="searchCodigoComponent"></slot>
                </th>
                <th class="colTH-titulo">
                    <slot name="searchTituloComponent"></slot>
                </th>
                <th class="colTH-tipoactividad">
                    <slot name="searchTipoActividadComponent"></slot>
                </th>
                <th class="colTH-nivelagrupacion">
                    <slot name="searchNivelAgrupacionComponent"></slot>
                </th>
                <th class="colTH-fecrecepcion PY1">
                    <slot name="searchFecRecepcionComponent"></slot>
                </th>
                <th class="colTH-servicio">
                    <slot name="searchServicioComponent"></slot>
                </th>
                <th class="colTH-tarea PY2">
                    <slot name="searchTareaComponent"></slot>
                </th>
            </tr>

            <tr id="trNormalHeaders">
                <th class="checkbox-column columnToRemove">
                    <input type="checkbox" id="selectAllCheckbox">
                </th>
                <th type="text" data-key="tipo_peticion">
                    <article>TIPO PETICIÓN${sortButtonRight}</article>
                </th>
                <th type="text" data-key="codigo">
                    <article>CÓDIGO${sortButtonRight}</article>
                </th>
                <th type="text" data-key="titulo">
                    <article>TÍTULO${sortButtonRight}</article>
                </th>
                <th type="text" data-key="tipo_actividad">
                    <article>TIPO ACTIVIDAD${sortButtonRight}</article>
                </th>
                <th type="text" data-key="nivel_agrupacion">
                    <article>NIVEL AGRUPACIÓN${sortButtonRight}</article>
                </th>
                <th class="PY1" defaultSort="desc" sort="desc" type="date" data-key="fec_recepcion">
                    <article>RECEPCIÓN${sortButtonDown}</article>
                </th>
                <th type="text" data-key="servicio">
                    <article>SERVICIO${sortButtonRight}</article>
                </th>
                <th class="PY2" type="text" data-key="tarea">
                    <article>TAREA${sortButtonRight}</article>
                </th>
            </tr>
        `,
        rowTemplate: rowTemplateGadget
    },

    otros: {
        tableClass: "tablaOtrosTarjetas",
        showDatePicker: false,
        headers: `

            <tr id="trSearchFilters" class="otrosHeaderFilter" data-NotGetHeaders="true">
                <th class="columnToRemove">
                    <button class="btn-clear-selection hidden" id="clearSelectionBtn" type="button">
                        <i class="fas fa-broom" aria-hidden="true"></i> 
                    </button>
                </th>
                <th class="colTH-gadget">
                    <slot name="searchTipoPeticionComponent"></slot>
                </th>
                <th class="colTH-plan">
                    <slot name="searchGadgetComponent"></slot>
                </th>
                <th class="colTH-descripcion">
                    <slot name="searchDescripcionComponent"></slot>
                </th>
                <th class="colTH-tipificacion">
                    <slot name="searchTipificacionComponent"></slot>
                </th>
                <th class="colTH-naturaleza">
                    <slot name="searchNaturalezaComponent"></slot>
                </th>
                <th class="colTH-facturaempresas">
                    <slot name="searchFacturaEmpresasComponent"></slot>
                </th>
                <th class="colTH-facturagadget">
                    <slot name="searchFacturaGadgetComponent"></slot>
                </th>
                <th class="colTH-plantrabajo">
                    <slot name="searchPlanTrabajoComponent"></slot>
                </th>
            </tr>

        <tr id="trNormalHeaders">
            <th class="checkbox-column columnToRemove">
                <input type="checkbox" id="selectAllCheckbox">
            </th>
            <th type="text" data-key="tipo_peticion">
            <article>TIPO PETICIÓN${sortButtonRight}</article>
            </th>
            <th type="text" data-key="gadget">
            <article>GADGET${sortButtonRight}</article>
            </th>
            <th type="text" data-key="descripcion">
            <article>DESCRIPCIÓN${sortButtonRight}</article>
            </th>
            <th type="text" data-key="tipificacion">
            <article>TIPIFICACIÓN${sortButtonRight}</article>
            </th>
            <th type="text" data-key="naturaleza">
            <article>NATURALEZA${sortButtonRight}</article>
            </th>
            <th type="text" data-key="factura_empresas">
            <article>FACTURA EMPRESAS${sortButtonRight}</article>
            </th>
            <th type="text" data-key="factura_gadget">
            <article>FACTURA GADGET${sortButtonRight}</article>
            </th>
            <th type="text" data-key="plan_trabajo">
            <article>PLAN DE TRABAJO${sortButtonRight}</article>
            </th>
        </tr>
    `,
        rowTemplate: rowTemplateOtros
    }
};

export const facturablesGadgetTemplate = `
<div class="modal-overlay d-none" id="modalOverlay">
  <div class="modal-container" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
    <div id="loadingOverlay" class="hidden" aria-live="polite" aria-busy="true">
      <span>Cargando...</span>
      <i class="fa fa-spinner fa-spin spinnerIcon" aria-hidden="true"></i>
    </div>

    <div class="modal-header">
      <h3 class="modal-title" id="modalTitle">Seleccione Petición</h3>
      <button class="btn-close" id="closeBtn" type="button" aria-label="Cerrar modal">
        ×
      </button>
    </div>

    <div class="modal-body">
      <div class="table-section height-70" id="tableSection">
        <div class="actions-bar">
          <div class="selection-actions">
            <slot name="searchComponent"></slot>
            <button class="btn-save clearVisibility" id="clearSearchs" type="button">
              <i class="fas fa-broom" aria-hidden="true"></i> Limpiar Filtro(s)
            </button>
          </div>
        </div>

        <div class="table-container">
          <div class="table-scroll-wrapper" tabindex="0" aria-label="Resultados de búsqueda">
            <table id="tablaTarjetas" sortableclass="btnOrdenar1" keys="on">
              <thead id="theadTarjetas">
                <tr id="trSearchFilters" class="gadgetHeaderFilter" data-NotGetHeaders="true">
                  <th class="columnToRemove"></th>
                  <th class="colTH-tipopeticion">
                    <slot name="searchTipoPeticionComponent"></slot>
                  </th>
                  <th class="colTH-codigo">
                    <slot name="searchCodigoComponent"></slot>
                  </th>
                  <th class="colTH-titulo">
                    <slot name="searchTituloComponent"></slot>
                  </th>
                  <th class="colTH-version">
                    <slot name="searchVersionComponent"></slot>
                  </th>
                  <th class="colTH-tipoactividad">
                    <slot name="searchTipoActividadComponent"></slot>
                  </th>
                  <th class="colTH-nivelagrupacion">
                    <slot name="searchNivelAgrupacionComponent"></slot>
                  </th>
                  <th class="colTH-fecrecepcion">
                    <slot name="searchFecRecepcionComponent"></slot>
                  </th>
                  <th class="colTH-servicio">
                    <slot name="searchServicioComponent"></slot>
                  </th>
                </tr>

                <tr id="trNormalHeaders">
                  <th class="columnToRemove"></th>
                  <th type="text" data-key="tipo_peticion">
                    <article>TIPO PETICIÓN${sortButtonRight}</article>
                  </th>
                  <th type="codeNumeric" data-key="codigo">
                    <article>CÓDIGO${sortButtonRight}</article>
                  </th>
                  <th type="text" data-key="titulo">
                    <article>TÍTULO${sortButtonRight}</article>
                  </th>
                  <th type="number" data-key="version">
                    <article>VERSION${sortButtonRight}</article>
                  </th>
                  <th type="text" data-key="tipo_actividad">
                    <article>TIPO ACTIVIDAD${sortButtonRight}</article>
                  </th>
                  <th type="text" data-key="nivel_agrupacion">
                    <article>NIVEL AGRUPACIÓN${sortButtonRight}</article>
                  </th>
                  <th defaultSort="" sort="" type="date" data-key="fec_recepcion">
                    <article>RECEPCIÓN${sortButtonRight}</article>
                  </th>
                  <th type="text" data-key="servicio">
                    <article>SERVICIO${sortButtonRight}</article>
                  </th>
                </tr>
              </thead>
              <tbody id="tbodyTarjetas"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <div class="modal-footer modal-footer-withOutPagination" id="modalFooter">
        <button class="btn-accept acceptBTNDisabled" id="acceptBtn" type="button">
        Confirmar
      </button>
    </div>

  </div>
</div>
`;

export const rowTemplateFacturablesGadget = ({
    opciones,
    key
}) => {
    let fechaRecepcion = opciones.FEC_RECEPCION;
    if (fechaRecepcion?.date) {
        const p = fechaRecepcion.date.split(' ')[0].split('-');
        fechaRecepcion = p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : fechaRecepcion.date;
    }

    return `
        <tr ${attrsToString(key)} data-tipoIncurrido="GADGET">
            <td class="columnToRemove">
            </td>
            <td>${opciones.TIPO_PETICION || ''}</td>
            <td>${opciones.CODIGO || ''}</td>
            <td>${opciones.TITULO || ''}</td>
            <td>${opciones.VERSION || ''}</td>
            <td>${opciones.TIPO_ACTIVIDAD || ''}</td>
            <td>${opciones.NIVEL_AGRUPACION || ''}</td>
            <td>${fechaRecepcion || ''}</td>
            <td>${opciones.SERVICIO || ''}</td>
        </tr>
    `;
};


// Utilidad para convertir un objeto de atributos a string HTML
function attrsToString(attrs) {
    if (!attrs || typeof attrs !== 'object') return '';
    return Object.entries(attrs)
        .map(([k, v]) => `${k}="${String(v).replace(/"/g, '&quot;')}"`)
        .join(' ');
}

// =======================
// TEMPLATE FILA TABLA
// =======================
export function rowTemplateJira({
    opciones,
    key
}) {
    let fechaCreacion = opciones.FECHA_CREACION;
    if (fechaCreacion?.date) {
        const p = fechaCreacion.date.split(' ')[0].split('-');
        fechaCreacion = p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : fechaCreacion.date;
    }

    let fechaModificacion = opciones.FECHA_MODIFICACION;
    if (fechaModificacion?.date) {
        const p = fechaModificacion.date.split(' ')[0].split('-');
        fechaModificacion = p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : fechaModificacion.date;
    }

    return `
        <tr ${attrsToString(key)} data-tipoIncurrido="JIRA" data-historiaType="${opciones.TIPO || ''}">
            <td class="checkbox-column columnToRemove">
                <input type="checkbox" id="check-${opciones.CLAVE}" value="${opciones.CLAVE}" class="row-checkbox">
            </td>
            <td>${opciones.TIPO || ''}</td>
            <td>${opciones.CLAVE || ''}</td>
            <td>${opciones.PARENT || ''}</td>
            <td>${opciones.PETICION_GADGET || ''}</td>
            <td>${opciones.PETICION_GADGET_FACTURACION || ''}</td>
            <td>${fechaCreacion || ''}</td>
            <td>${fechaModificacion || ''}</td>
            <td>${opciones.SUMMARY || ''}</td>
            <td>${opciones.OWNER || ''}</td>
            <td>${opciones.ESTADO_TARJETA || ''}</td>
        </tr>
    `;
}

export function rowTemplateGadget({
    opciones,
    key
}) {
    let fechaRecepcion = opciones.FEC_RECEPCION;
    if (fechaRecepcion?.date) {
        const p = fechaRecepcion.date.split(' ')[0].split('-');
        fechaRecepcion = p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : fechaRecepcion.date;
    }

    return `
        <tr ${attrsToString(key)} data-tipoIncurrido="GADGET">
            <td class="checkbox-column columnToRemove">
                <input type="checkbox" id="check-${opciones.CODIGO}" value="${opciones.ID_PETICION}" class="row-checkbox">
            </td>
            <td>${opciones.TIPO_PETICION || ''}</td>
            <td>${opciones.CODIGO || ''}</td>
            <td data-tooltip="true" data-tooltipInfo="${opciones.TITULO || ''}">${opciones.TITULO || ''}</td>
            <td>${opciones.TIPO_ACTIVIDAD || ''}</td>
            <td>${opciones.NIVEL_AGRUPACION || ''}</td>
            <td class="PY1">${fechaRecepcion || ''}</td>
            <td>${opciones.SERVICIO || ''}</td>
            <td class="PY2">${opciones.TAREA || ''}</td>
        </tr>
    `;
}

export function rowTemplateOtros({
    opciones,
    key
}) {
    return `
        <tr ${attrsToString(key)} data-tipoIncurrido="Otros">
            <td class="checkbox-column columnToRemove">
                <input type="checkbox" id="check-${opciones.GADGET}" value="${opciones.ID_PETICION}" class="row-checkbox">
            </td>
            <td>${opciones.TIPO_PETICION || ''}</td>
            <td>${opciones.GADGET || ''}</td>
            <td>${opciones.DESCRIPCION || ''}</td>
            <td>${opciones.TIPIFICACION || ''}</td>
            <td>${opciones.NATURALEZA || ''}</td>
            <td>${opciones['FACTURA EMPRESAS'] || ''}</td>
            <td>${opciones['FACTURA GADGET'] || ''}</td>
            <td>${opciones['WORK PLAN ID'] || ''}</td>
        </tr>
    `;
}

// =======================
// ESTILOS CSS DEL MODAL
// =======================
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
        position: absolute;
        top: 0; left: 0; width: 100%; height: 100%;
        pointer-events: none;
        z-index: 1000;
    }

    .fa-exclamation {
        color: var(--primary-color);
        font-size: 1.25rem;
        border: 2px solid var(--primary-color);
        border-radius: 50%;
        width: 2rem;
        height: 2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        margin-right: -1rem;
        box-sizing: border-box;
        aspect-ratio: 1 / 1; /* Asegura que siempre sea un círculo perfecto */
    }

    .btn-clear-selection {
        border: none;
        padding: 0.25rem 0.75rem;
        margin-bottom: 0.25rem;
        border-radius: 0.25rem;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem);
        font-weight: 500;
        cursor: pointer;
        min-height: var(--button-height);
        white-space: nowrap;
        background: var(--primary-color);
        flex-shrink: 0;
        color: white;
    }

    .btn-clear-selection:hover {
        background: var(--primary-hover);
    }

    .btn-clear-selection.hidden {
        display: none;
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

    #loadingOverlay.hidden {
        display: none;
    }

    :host([visible]) { pointer-events: auto; }
    .table-section.height-70M {
        flex: 0.9 !important;
    }

    .table-section.height-30M {
        flex: 0.4 !important;
    }

    /* Overlay */
    .modal-overlay {
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: flex; justify-content: center; align-items: center;
        z-index: 1000; backdrop-filter: blur(4px);
        animation: fadeIn 0.2s ease-out;
        overflow-y: auto; box-sizing: border-box;
        pointer-events: auto;
    }
    .modal-overlay.d-none { display: none !important; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    /* Container */
    .modal-container {
        background: white;
        border-radius: 0.75rem;
        width: 90vw; max-height: 85vh; min-width: 90vw; height: 85vh; min-height: 85vh;
        display: flex; flex-direction: column;
        animation: slideIn 0.3s ease-out;
        overflow: hidden; box-sizing: border-box;
    }
    @keyframes slideIn {
        from { opacity: 0; transform: translateY(-20px) scale(0.95);}
        to { opacity: 1; transform: translateY(0) scale(1);}
    }

    /* Header */
    .modal-header {
        display: flex; justify-content: space-between; align-items: center;
        padding: var(--small-padding) var(--medium-padding);
        border-bottom: 1px solid var(--primary-color);
        background: var(--background-light);
        flex-shrink: 0; min-height: 3rem;
    }
    .modal-title {
        margin: 0; font-size: clamp(0.875rem, 2vw, 1rem);
        font-weight: 600; color: var(--primary-color); line-height: 1.2;
    }
    .btn-close {
        background: none; border: none;
        font-size: clamp(1rem, 2.5vw, 1.25rem); font-weight: bold;
        cursor: pointer; color: var(--text-secondary);
        width: clamp(1.5rem, 4vw, 2rem); height: clamp(1.5rem, 4vw, 2rem);
        border-radius: 0.375rem; display: flex; align-items: center; justify-content: center;
        transition: all 0.2s ease; flex-shrink: 0;
    }
    .btn-close:hover { background: #fee2e2; color: var(--danger-color); transform: scale(1.1); }

    /* Body */
    .modal-body {
        padding: var(--small-padding) var(--medium-padding);
        overflow: hidden; flex: 1; display: flex; flex-direction: column;
        gap: var(--small-padding); min-height: 0; box-sizing: border-box;
    }

    /* Table Section */
    .table-section { display: flex; flex-direction: column; overflow: hidden; background: white; }
    .table-section.height-70 { flex: 2.33; }
    .table-section.height-30 { flex: 0.43; }

    /* Actions Bar */
    .actions-bar {
        display: flex; justify-content: flex-start; align-items: center;
        padding: 0.25rem 0; border-bottom: 1px solid var(--border-color);
        flex-shrink: 0; min-height: 2rem; gap: var(--small-padding);
    }
    .selection-actions {
        width: 80%;
        display: flex; 
        gap: var(--small-padding);
        flex-wrap: nowrap; align-items: center;
    }

    .date-search-actions {
        display: flex;
        gap: var(--small-padding);
        flex-wrap: nowrap;
        align-items: center;
        margin-left: auto;
    }

    /* Table Container */
    .table-container { flex: 1; display: flex; flex-direction: column; overflow: hidden; min-height: 0; }
    .table-scroll-wrapper {
        flex: 1; overflow-x: auto; overflow-y: auto; max-width: 100%;
        box-sizing: border-box; position: relative; min-height: 0;
    }

    /* Tabla */
    #tablaTarjetas {
        table-layout: fixed; 
        width: 100%; 
        min-width: 84rem; /* Ajusta este valor según la suma real */
        font-size: 0.75rem; border-collapse: collapse;
    }

    /* Celdas */
    #tbodyPeticiones td {
        overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
        font-size: 0.75rem; padding: 0.1rem 0.25rem; height: 1.5rem; line-height: 1.2;
    }
    #tbodyPeticiones tr:hover { color: black !important; background-color: rgb(250, 234, 255) !important; }

    .clearVisibility {
        display: none !important;
     }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(1) {
        width: 4.5rem !important;
        min-width: 4.5rem !important;
        max-width: 4.5rem !important;
    }
    
    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(2) {
        width:4rem !important;
        min-width:4rem !important;
        max-width: 4rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(3) {
        width: 3.5rem !important;
        min-width: 3.5rem !important;
        max-width: 3.5rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(4) {
        width: 5.5rem !important;
        min-width: 5.5rem !important;
        max-width: 5.5rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(5) {
        width: 5rem !important;
        min-width: 5rem !important;
        max-width: 5rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(6) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(7) {
        width: 3.5rem !important;
        min-width: 3.5rem !important;
        max-width: 3.5rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(8) {
        width: 15rem !important;
        min-width: 15rem !important;
        max-width: 15rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(9) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaJiraTarjetas tr.jiraHeaderFilter th:nth-child(10) {
        width: 7rem !important;
        min-width: 7rem !important;
        max-width: 7rem !important;
    }

    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(1) {
        width: 9rem !important;
        min-width: 9rem !important;
        max-width: 9rem !important;
    }

    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(2) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(3) {
        width: 25rem !important;
        min-width: 25rem !important;
        max-width: 25rem !important;
    }

    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(4) {
        width: 11rem !important;
        min-width: 11rem !important;
        max-width: 11rem !important;
    }

    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(5),
    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(6),
    .tablaGadgetTarjetas tr.gadgetHeaderFilter th:nth-child(7) {
        width: 10rem !important;
        min-width: 10rem !important;
        max-width: 10rem !important;
    }
    
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(1) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }   
    
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(2) {
        width: 9rem !important;
        min-width: 9rem !important;
        max-width: 9rem !important;
    }
    
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(3) {
        width: 21rem !important;
        min-width: 21rem !important;
        max-width: 21rem !important;
    }
    
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(4),
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(5),
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(6),
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(7),
    .tablaOtrosTarjetas tr.otrosHeaderFilter th:nth-child(8){
        width: 9rem !important;
        min-width: 9rem !important;
        max-width: 9rem !important;
    }

    .tablaConsultaGSJira tbody tr,
    .tablaConsultaGSGadget tbody tr,
    .tablaConsultaGSOtras tbody tr {
        cursor: pointer;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(1) {
        width: 2.5rem !important;
        min-width: 2.5rem !important;
        max-width: 2.5rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(2) {
        width: 4.5rem !important;
        min-width: 4.5rem !important;
        max-width: 4.5rem !important;
    }
    
    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(3) {
        width:4rem !important;
        min-width:4rem !important;
        max-width: 4rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(4) {
        width: 3.5rem !important;
        min-width: 3.5rem !important;
        max-width: 3.5rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(5) {
        width: 6rem !important;
        min-width: 6rem !important;
        max-width: 6rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(6) {
        width: 5rem !important;
        min-width: 5rem !important;
        max-width: 5rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(7) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(8) {
        width: 3.5rem !important;
        min-width: 3.5rem !important;
        max-width: 3.5rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(9) {
        width: 15rem !important;
        min-width: 15rem !important;
        max-width: 15rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(10) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaConsultaGSJira tr.jiraHeaderFilter th:nth-child(11) {
        width: 5.5rem !important;
        min-width: 5.5rem !important;
        max-width: 5.5rem !important;
    }

    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(1) {
        width: 3.5rem !important;
        min-width: 3.5rem !important;
        max-width: 3.5rem !important;
    }

    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(2) {
        width: 9rem !important;
        min-width: 9rem !important;
        max-width: 9rem !important;
    }

    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(3) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(4) {
        width: 25rem !important;
        min-width: 25rem !important;
        max-width: 25rem !important;
    }

    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(5) {
        width: 11rem !important;
        min-width: 11rem !important;
        max-width: 11rem !important;
    }

    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(6),
    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(7),
    .tablaConsultaGSGadget tr.gadgetHeaderFilter th:nth-child(8) {
        width: 10rem !important;
        min-width: 10rem !important;
        max-width: 10rem !important;
    }

    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(1) {
        width: 3.5rem !important;
        min-width: 3.5rem !important;
        max-width: 3.5rem !important;
    }  

    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(2) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }   
    
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(3) {
        width: 9rem !important;
        min-width: 9rem !important;
        max-width: 9rem !important;
    }
    
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(4) {
        width: 19rem !important;
        min-width: 19rem !important;
        max-width: 19rem !important;
    }
    
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(5),
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(6),
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(7),
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(8),
    .tablaConsultaGSOtras tr.otrosHeaderFilter th:nth-child(9){
        width: 9rem !important;
        min-width: 9rem !important;
        max-width: 9rem !important;
    }
    

    /* Footer */
    .modal-footer {
        display: flex; justify-content: space-between; gap: var(--small-padding);
        padding: var(--small-padding) var(--medium-padding);
        border-top: 1px solid var(--border-color);
        background: var(--background-light);
        flex-shrink: 0; min-height: 3.5rem; align-items: center;
    }

    .modal-footer-withOutPagination { 
        justify-content: flex-end !important; 
    }

    .btn-accept {
        background: var(--primary-color); color: white; border: 1px solid var(--primary-color);
        padding: 0.5rem 1rem; border-radius: 0.25rem;
        font-size: clamp(0.75rem, 1.5vw, 0.875rem); font-weight: 500;
        cursor: pointer; transition: all 0.2s ease; min-width: 5rem; min-height: var(--button-height);
        white-space: nowrap; flex-shrink: 0;
    }
    .btn-accept:hover { background: var(--primary-hover); border-color: var(--primary-hover); transform: translateY(-1px); }
    .acceptBTNDisabled {
        background-color: #e0e0e0 !important; color: #bdbdbd !important;
        border: 1px solid #cccccc !important; box-shadow: none !important;
        cursor: not-allowed !important; pointer-events: none !important;
        opacity: 0.7 !important; filter: grayscale(60%) !important;
    }

    /* Scrollbar personalizado */
    .table-scroll-wrapper::-webkit-scrollbar { width: 6px; height: 6px; }
    .table-scroll-wrapper::-webkit-scrollbar-track { background: #f1f1f1; border-radius: 3px; }
    .table-scroll-wrapper::-webkit-scrollbar-thumb { background: #c1c1c1; border-radius: 3px; }
    .table-scroll-wrapper::-webkit-scrollbar-thumb:hover { background: #a8a8a8; }

    /* Responsive */
    @media (max-width: 768px) {
        .modal-container { width: 90vw; max-height: 85vh; height: 85vh; min-width: 90vw; }
        .modal-header { padding: var(--small-padding); min-height: 2.5rem; }
        .modal-title { font-size: 0.875rem; }
        .modal-body { padding: var(--small-padding); gap: 0.25rem; }
        .actions-bar { flex-direction: row; gap: 0.375rem; align-items: center; min-height: auto; padding: 0.375rem 0; justify-content: flex-start; }
        .selection-actions { justify-content: flex-start; flex-wrap: wrap; }
        .modal-footer { padding: var(--small-padding); flex-direction: row; justify-content: center; gap: 0.75rem; min-height: 3rem; }
        .btn-accept { padding: 0.5rem 1rem; min-width: 4rem; flex: 0 1 auto; }
        #tablaPeticiones th:nth-child(1) { width: 8% !important; }
        #tablaPeticiones th:nth-child(2), #tablaPeticiones th:nth-child(3), #tablaPeticiones th:nth-child(4), #tablaPeticiones th:nth-child(5), #tablaPeticiones th:nth-child(6) { width: 18.4% !important; }
        #choiceSectionHeader { flex-direction: column; align-items: stretch; }
        #choiceSectionHeader .choice-section:nth-child(1), #choiceSectionHeader .choice-section:nth-child(2) { flex: 1; width: 100%; }
    }
    @media (max-width: 480px) {
        .modal-container { width: 90vw; min-width: 90vw; max-height: 85vh; height: 85vh; }
        .choice-container { min-height: 2rem; font-size: 0.7rem; }
        .selection-actions { flex-direction: column; align-items: stretch; gap: 0.25rem; }
        .btn-select-all, .btn-clear-selection { width: 100%; text-align: center; }
    }
    @media (max-resolution: 1dppx) {
        .modal-container { max-width: 90vw; }
    }
</style>
`;