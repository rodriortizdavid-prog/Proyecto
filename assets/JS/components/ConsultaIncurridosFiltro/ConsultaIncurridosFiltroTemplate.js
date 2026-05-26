import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";

/* ============================= */
/* ========= ALMA ============== */
/* ============================= */

export const mainTemplate = `
<div class="dual-table-layout">
    <div class="dual-table-content">

        <div class="table-section height-25">
            <div class="dual-table-header">
                <div class="button-group">
                  <slot name="consultaIncurridosSearchComponent"></slot>
                </div>

                <div class="title-search-group">
                    <button class="btn-save clearVisibility" id="clearSearchs">
                        <i class="fas fa-broom"></i> Limpiar Filtro(s)
                    </button>
                </div>
            </div>
        </div>

        <div class="table-section height-60">
            <div class="dual-table-wrapper" id="divtablaConsultaAlma" tabindex="0">
                <table class="tablaConsultaAlma" id="tablaConsulta1" keys=on sortableClass="btnOrdenar1">
                    <thead>
                        <tr id="trSearchFilters" data-NotGetHeaders="true">
                            <th><slot name="searchPersonanComponent"></slot></th>
                            <th><slot name="searchExpendienteComponent"></slot></th>
                            <th><slot name="searchTipoTrabajoComponent"></slot></th>
                            <th><slot name="searchResponsableComponent"></slot></th>
                            <th><slot name="searchFechaComponent"></slot></th>
                            <th><slot name="searchIncurridoComponent"></slot></th>
                            <th><slot name="searchTipoIncurridoComponent"></slot></th>
                            <th><slot name="searchPeticionComponent"></slot></th>
                            <th><slot name="searchTituloComponent"></slot></th>
                            <th><slot name="searchInfoOrigenComponent"></slot></th>
                            <th><slot name="searchCelulaComponent"></slot></th>
                        </tr>
                        <tr>
                            <th defaultSort="asc" sort="asc"><article>PERSONA${sortButtonUp}</article></th>
                            <th><article>EXPEDIENTE${sortButtonRight}</article></th>
                            <th><article>TIPO DE TRABAJO${sortButtonRight}</article></th>
                            <th><article>RESPONSABLE${sortButtonRight}</article></th>
                            <th type="date"><article>FECHA${sortButtonRight}</article></th>
                            <th type="numeric"><article>INCURRIDO${sortButtonRight}</article></th>
                            <th><article>TIPO INCURRIDO${sortButtonRight}</article></th>
                            <th><article>PETICIÓN${sortButtonRight}</article></th>
                            <th><article>TITULO${sortButtonRight}</article></th>
                            <th><article>INFO ORIGEN${sortButtonRight}</article></th>
                            <th><article>CÉLULA${sortButtonRight}</article></th>
                        </tr>
                    </thead>
                    <tbody id="tbodyConsulta"></tbody>
                </table>
            </div>

            <div class="table-footer" id="footerButtonGroup">
                <slot name="paginationComponent"></slot>
            </div>

        </div>
    </div>
</div>
`;

export const ConsultarowTemplate = `
<tr>
    <td>{persona}</td>
    <td>{expediente}</td>
    <td>{nivelAgrupacion}</td>
    <td>{responsable}</td>
    <td>{fecha}</td>
    <td>{incurridos}</td>
    <td>{tipoIncurrido}</td>
    <td>{peticion}</td>
    <td>{titulo}</td>
    <td>{infoOrigen}</td>
    <td>{celula}</td>
</tr>
`;


/* ============================= */
/* ============ GS ============= */
/* ============================= */

export const mainGsTemplate = `
<div class="dual-table-layout">
    <div class="dual-table-content">

        <div class="table-section height-25">
            <div class="dual-table-header">
                <div class="button-group">
                  <slot name="consultaIncurridosSearchComponent"></slot>
                </div>

                <div class="title-search-group">
                    <button class="btn-save clearVisibility" id="clearSearchs">
                        <i class="fas fa-broom"></i> Limpiar Filtro(s)
                    </button>

                    <button class="btn btnexportexcel" id="exportExcel" disabled>
                        <i class="fas fa-file-excel"></i> Descarga ALMA
                    </button>

                    <button class="btn btncargarAlma" id="cargarAlma">
                        <i class="fas fa-file-excel"></i> Cargar en ALMA
                        <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
                    </button>
                    <input type="file" id="fileInputAlma" accept=".xls,.xlsx" style="display: none;" />
                </div>
            </div>
        </div>

        <div class="table-section height-60">
            <div class="dual-table-wrapper" id="divtablaConsultaGS" tabindex="0">
                <table class="" id="tablaConsulta1" keys=on sortableClass="btnOrdenar1">
                    <thead id="tablaConsultaHeaders">
                    </thead>
                    <tbody id="tbodyConsulta"></tbody>
                </table>
            </div>
                <p id="infoMessage"></p>
            <div class="table-footer" id="footerButtonGroup">
                <slot name="paginationComponent"></slot>
            </div>
        </div>
    </div>
</div>
`;

export const ConsultarowGsTemplate = `
<tr>
    <td>{tipo}</td>
    <td>{persona}</td>
    <td>{eid}</td>
    <td>{expedienteIbd}</td>
    <td>{celula}</td>
    <td>{tipoTrabajo}</td>
    <td>{proyectoJira}</td>
    <td>{padre}</td>
    <td>{tarea}</td>
    <td>{tecnologia}</td>
    <td>{gadgetNoFact}</td>
    <td>{gadgetFact}</td>
    <td>{fecha}</td>
    <td>{horas}</td>
    <td>{tipoIncurrido}</td>
    <td>{idAlma}</td>
    <td>{traceability}</td>
</tr>
`;


export const rowTemplateAlma = `
<tr>
    <td>{persona}</td>
    <td>{eid}</td>
    <td>{expediente}</td>
    <td>{celula}</td>
    <td>{responsable}</td>
    <td>{codigo}</td>
    <td>{titulo}</td>
    <td>{nivelAgrupacion}</td>
    <td>{fecha}</td>
    <td>{horas}</td>
    <td>{tipoDeHora}</td>
    <td>{infoOrigen}</td>
    <td>{idAlma}</td>
    <td>{traceability}</td>
</tr>
`;

export const VIEWS = {
    GS: {
        tableClass: "tablaConsultaGS",
        headers: `
                        <tr id="trSearchFilters" data-NotGetHeaders="true">
                            <th><slot name="searchTipoComponent"></slot></th>
                            <th><slot name="searchPersonaComponent"></slot></th>
                            <th><slot name="searchEidComponent"></slot></th>
                            <th><slot name="searchExpedienteIbdComponent"></slot></th>
                            <th><slot name="searchCelulaComponent"></slot></th>
                            <th><slot name="searchTipoTrabajoComponent"></slot></th>
                            <th><slot name="searchProyectoJiraComponent"></slot></th>
                            <th><slot name="searchPadreComponent"></slot></th>
                            <th><slot name="searchTareaComponent"></slot></th>
                            <th><slot name="searchTecnologiaComponent"></slot></th>
                            <th><slot name="searchGadgetNoFactComponent"></slot></th>
                            <th><slot name="searchGadgetFactComponent"></slot></th>
                            <th><slot name="searchFechaComponent"></slot></th>
                            <th><slot name="searchHorasComponent"></slot></th>
                            <th><slot name="searchTipoIncurridoComponent"></slot></th>
                            <th><slot name="searchIdAlmaComponent"></slot></th>
                            <th><slot name="searchTraceabilityComponent"></slot></th>
                        </tr>
                        <tr>
                            <th data-key="TIPO_PETICION" defaultSort="asc" sort="asc"><article>TIPO${sortButtonUp}</article></th>
                            <th data-key="RECUR_DESC"><article>PERSONA${sortButtonRight}</article></th>
                            <th data-key="INFRE_ID_ACCENTURE"><article>EID${sortButtonRight}</article></th>
                            <th data-key="INFRE_EXPED_IBD"><article>EXP IBD${sortButtonRight}</article></th>
                            <th data-key="CELULA"><article>CÉLULA${sortButtonRight}</article></th>
                            <th data-key="WORK_TYPE"><article>TIPO DE TRABAJO${sortButtonRight}</article></th>
                            <th data-key="PROYECTO_JIRA"><article>PROY JIRA${sortButtonRight}</article></th>
                            <th data-key="PARENT" type="codeNumeric"><article>PADRE${sortButtonRight}</article></th>
                            <th data-key="WORK_ITEM_KEY" type="codeNumeric"><article>TAREA${sortButtonRight}</article></th>
                            <th data-key="TECNOLOGIA_DESCRIPCION"><article>TECNOLOGIA${sortButtonRight}</article></th>
                            <th data-key="GADGET_NO_FACTURABLE"><article>GADGET NO FACT${sortButtonRight}</article></th>
                            <th data-key="GADGET_FACTURABLE"><article>GADGET FACT${sortButtonRight}</article></th>
                            <th data-key="FECHA" type="date"><article>FECHA${sortButtonRight}</article></th>
                            <th data-key="HORAS" type="numeric"><article>HORAS${sortButtonRight}</article></th>
                            <th data-key="TIPO"><article>TIPO INC${sortButtonRight}</article></th>
                            <th data-key="ID_ALMA"><article>ID ALMA${sortButtonRight}</article></th>
                            <th data-key="TRACEABILITY"><article>TRACEABILITY${sortButtonRight}</article></th>
                        </tr>
        `,
        rowTemplate: ConsultarowGsTemplate
    },

    ALMA: {
        tableClass: "tablaAlmaConsulta",
        headers: `
                        <tr id="trSearchFilters" data-NotGetHeaders="true">
                            <th><slot name="searchPersonaComponent"></slot></th>
                            <th><slot name="searchEidComponent"></slot></th>
                            <th><slot name="searchExpedienteIbdComponent"></slot></th>
                            <th><slot name="searchCelulaComponent"></slot></th>
                            <th><slot name="searchResponsableComponent"></slot></th>
                            <th><slot name="searchCodigoComponent"></slot></th>
                            <th><slot name="searchTituloComponent"></slot></th>
                            <th><slot name="searchTipoTrabajoComponent"></slot></th>
                            <th><slot name="searchFechaComponent"></slot></th>
                            <th><slot name="searchHorasComponent"></slot></th>
                            <th><slot name="searchTipoDeHoraComponent"></slot></th>
                            <th><slot name="searchInfoOrigenComponent"></slot></th>
                            <th><slot name="searchIdAlmaComponent"></slot></th>
                            <th><slot name="searchTraceabilityComponent"></slot></th>
                        </tr>
                        <tr>
                            <th data-key="Recurso"><article>PERSONA${sortButtonRight}</article></th>
                            <th data-key="EID"><article>EID${sortButtonRight}</article></th>
                            <th data-key="Expediente"><article>EXP IBD${sortButtonRight}</article></th>
                            <th data-key="Celulas"><article>CÉLULA${sortButtonRight}</article></th>
                            <th data-key="Responsable"><article>RESPONSABLE${sortButtonRight}</article></th>
                            <th data-key="Codigo" type="codeNumeric"><article>CODIGO${sortButtonRight}</article></th>
                            <th data-key="Titulo" type="codeNumeric"><article>TITULO${sortButtonRight}</article></th>
                            <th data-key="NivelAgrupacion"><article>TIPO DE TRABAJO${sortButtonRight}</article></th>
                            <th data-key="Fecha" type="date"><article>FECHA${sortButtonRight}</article></th>
                            <th data-key="Horas" type="numeric"><article>HORAS${sortButtonRight}</article></th>
                            <th data-key="TipoDeHora"><article>TIPO INC${sortButtonRight}</article></th>
                            <th data-key="INFO_ORIGEN"><article>ORIGEN${sortButtonRight}</article></th>
                            <th data-key="ID_ALMA"><article>ID ALMA${sortButtonRight}</article></th>
                            <th data-key="TRACEABILITY"><article>TRACEABILITY${sortButtonRight}</article></th>
                        </tr>
        `,
        rowTemplate: rowTemplateAlma
    },
};

export const mainIncumplimientosTemplate = `
<div class="dual-table-layout">
    <div class="dual-table-content">
        <div class="table-section height-25">
            <div class="dual-table-header">
                <div class="button-group">
                  <slot name="consultaIncurridosSearchComponent"></slot>
                </div>

                <div class="title-search-group">
                    <button class="btn-save clearVisibility" id="clearSearchs">
                        <i class="fas fa-broom"></i> Limpiar Filtro(s)
                    </button>
                    <p id="fechaactual"></p>
                </div>
            </div>
        </div>

        <div class="table-section height-60">
            <div class="dual-table-wrapper" id="divtablaIncumplimientos" tabindex="0">
                <table class="tablaIncumplimientos" id="tablaConsulta1" keys=on sortableClass="btnOrdenar1">
                    <thead>
                        <tr id="trSearchFilters" data-NotGetHeaders="true">
                            <th><slot name="searchEidComponent"></slot></th>
                            <th><slot name="searchPersonaComponent"></slot></th>
                            <th><slot name="searchExpedienteIbdComponent"></slot></th>
                            <th><slot name="searchCelulaComponent"></slot></th>
                            <th><slot name="searchFechaComponent"></slot></th>
                            <th><slot name="searchCalendarioComponent"></slot></th>
                            <th><slot name="searchHorasEsperadasComponent"></slot></th>
                            <th><slot name="searchHorasRealesComponent"></slot></th>
                            <th><slot name="searchDiferenciasHorasComponent"></slot></th>
                            <th><slot name="searchEstadoComponent"></slot></th>
                        </tr>
                        <tr>
                            <th data-key="INFRE_ID_ACCENTURE" defaultSort="asc" sort="asc"><article>EID${sortButtonUp}</article></th>
                            <th data-key="RECUR_DESC"><article>PERSONA${sortButtonRight}</article></th>
                            <th data-key="INFRE_EXPED_IBD"><article>EXPEDIENTE IBD${sortButtonRight}</article></th>
                            <th data-key="CELULA"><article>CÉLULA${sortButtonRight}</article></th>
                            <th data-key="FECHA" type="date"><article>FECHA${sortButtonRight}</article></th>
                            <th data-key="CALEN_DESC"><article>CALENDARIO${sortButtonRight}</article></th>
                            <th data-key="HORAS_ESPERADAS" type="numeric"><article>HORAS ESPERADAS${sortButtonRight}</article></th>
                            <th data-key="HORAS_REALES" type="numeric"><article>HORAS REALES${sortButtonRight}</article></th>
                            <th data-key="DIFERENCIA_HORAS" type="numeric"><article>DIFERENCIAS HORAS${sortButtonRight}</article></th>
                            <th data-key="Estado"><article>ESTADO${sortButtonRight}</article></th>
                        </tr>
                    </thead>
                    <tbody id="tbodyConsulta"></tbody>
                </table>
            </div>
                <p id="infoMessage"></p>
            <div class="table-footer" id="footerButtonGroup">
                <slot name="paginationComponent"></slot>
            </div>
        </div>
    </div>
</div>
`;

export const ConsultarowIncumplimientoTemplate = `
<tr>
    <td>{eid}</td>
    <td>{persona}</td>
    <td>{expediente}</td>
    <td>{celula}</td>
    <td>{fecha}</td>
    <td>{calendario}</td>
    <td>{horasEsperadas}</td>
    <td>{horasReales}</td>
    <td>{diferenciasHoras}</td>
    <td>{estado}</td>
</tr>
`;

export const mainVerificarTemplate = `
<div class="dual-table-layout">
    <div class="dual-table-content">
        <div class="table-section height-25">
            <div class="dual-table-header">
                <div class="button-group">
                  <slot name="consultaIncurridosSearchComponent"></slot>
                </div>

                <div class="title-search-group">
                    <button class="btn-save clearVisibility" id="clearSearchs">
                        <i class="fas fa-broom"></i> Limpiar Filtro(s)
                    </button>
                    <p id="fechaactual"></p>
                </div>
            </div>
        </div>

        <div class="table-section height-60">
            <div class="dual-table-wrapper" id="divtablaIncumplimientos" tabindex="0">
                <table class="tablaIncumplimientos" id="tablaConsulta1" keys=on sortableClass="btnOrdenar1">
                    <thead>
                        <tr id="trSearchFilters" data-NotGetHeaders="true">
                            <th><slot name="searchEidComponent"></slot></th>
                            <th><slot name="searchFechaComponent"></slot></th>
                            <th><slot name="searchIdWorkProductAlmaComponent"></slot></th>
                            <th><slot name="searchTraceabilityComponent"></slot></th>
                            <th><slot name="searchPersonaComponent"></slot></th>
                            <th><slot name="searchExpendienteIbdComponent"></slot></th>
                            <th><slot name="searchCelulasDiaComponent"></slot></th>
                            <th><slot name="searchGsHorasComponent"></slot></th>
                            <th><slot name="searchGsOvertimeComponent"></slot></th>
                            <th><slot name="searchAlmaHorasComponent"></slot></th>
                            <th><slot name="searchAlmaOvertimeComponent"></slot></th>
                            <th><slot name="searchDiferenciasHorasComponent"></slot></th>
                            <th><slot name="searchDiferenciasOvertimeComponent"></slot></th>
                            <th><slot name="searchEstadoComponent"></slot></th>
                            <th><slot name="searchGsDetalleKeysComponent"></slot></th>
                            <th><slot name="searchGsDetalleTareasComponent"></slot></th>
                        </tr>
                        <tr>
                            <th data-key="Enterprise ID" defaultSort="asc" sort="asc"><article>EID${sortButtonUp}</article></th>
                            <th data-key="Día" type="date"><article>FECHA${sortButtonRight}</article></th>
                            <th data-key="ID WorkProduct ALMA"><article>ID ALMA${sortButtonRight}</article></th>
                            <th data-key="Traceability"><article>TRACEABILITY${sortButtonRight}</article></th>
                            <th data-key="RECUR_DESC"><article>RECURSO${sortButtonRight}</article></th>
                            <th data-key="INFRE_EXPED_IBD"><article>EXPEDIENTE${sortButtonRight}</article></th>
                            <th data-key="CELULAS_DIA"><article>CÉLULAS${sortButtonRight}</article></th>
                            <th data-key="GS_HORAS" type="numeric"><article>GS HORAS${sortButtonRight}</article></th>
                            <th data-key="GS_OVERTIME" type="numeric"><article>GS OVERTIME${sortButtonRight}</article></th>
                            <th data-key="ALMA_HORAS" type="numeric"><article>ALMA HORAS${sortButtonRight}</article></th>
                            <th data-key="ALMA_OVERTIME" type="numeric"><article>ALMA OVERTIME${sortButtonRight}</article></th>
                            <th data-key="DIF_HORAS" type="numeric"><article>DIF HORAS${sortButtonRight}</article></th>
                            <th data-key="DIF_OVERTIME" type="numeric"><article>DIF OVERTIME${sortButtonRight}</article></th>
                            <th data-key="ESTADO"><article>ESTADO${sortButtonRight}</article></th>
                            <th data-key="GS_DETALLE_KEYS"><article>GS DET KEYS${sortButtonRight}</article></th>
                            <th data-key="GS_DETALLE_TAREAS"><article>GS DET TAREAS${sortButtonRight}</article></th>
                        </tr>
                    </thead>
                    <tbody id="tbodyConsulta"></tbody>
                </table>
            </div>
                <p id="infoMessage"></p>
            <div class="table-footer" id="footerButtonGroup">
                <slot name="paginationComponent"></slot>
            </div>
        </div>
    </div>
</div>
`;

export const ConsultarowVerificarTemplate = `
<tr>
    <td>{eid}</td>
    <td>{fecha}</td>
    <td>{idWorkProductAlma}</td>
    <td>{traceability}</td>
    <td>{persona}</td>
    <td>{expediente}</td>
    <td>{celula}</td>
    <td>{gsHoras}</td>
    <td>{gsOvertime}</td>
    <td>{almaHoras}</td>
    <td>{almaOvertime}</td>
    <td>{difHoras}</td>
    <td>{difOvertime}</td>
    <td>{estado}</td>
    <td>{gsDetalleKeys}</td>
    <td>{gsDetalleTareas}</td>
</tr>
`;


export const componentStyle = `
 <style>
    :host {
        flex-direction: row !important;
    }

    #infoMessage {
        margin-left: 1rem !important;
        margin-bottom: 0.25rem !important;
        font-style: italic !important;
        font-size: small !important;
        color: #555 !important;
    }

    .table-footer {
        margin-top: 0rem !important;
    }

     #tituloSearchDiv {
        position: relative; /* Necesario para posicionar #periodo relativo a este contenedor */
        display: flex;
        gap: 3rem !important;
        vertical-align: middle !important;
    }

    .clearVisibility {
        visibility: hidden; /* Oculta el elemento */
    }

    .btnLimpiarFiltros {
        background-color: rgb(177, 65, 224); /* Color de fondo */
        color: white; /* Color del texto */
        font-weight: bold; /* Texto en negrita */
        border-color: rgb(255, 255, 255); /* Color del borde */
    }

    .btnLimpiarFiltros:hover {
        background-color: rgb(166, 21, 227); /* Color de fondo */
        color: white; /* Color del texto al pasar el ratón */
        border-color: rgb(255, 255, 255); /* Color del borde al pasar el ratón */
    }

    .title-search-group {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.3rem 0.5rem;
        width: 100%;
    }

    .btnexportexcel {
        margin-left: auto;
        background-color: #28a745;
        color: white;
        font-weight: bold;
        border-radius: 0.375rem;
        padding: 0.5rem 1rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.875rem;
        white-space: nowrap;
        transition: background-color 0.2s;
    }

    .btncargarAlma {
        background-color: #28a745;
        color: white;
        font-weight: bold;
        border-radius: 0.375rem;
        padding: 0.5rem 1rem;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        font-size: 0.875rem;
        white-space: nowrap;
        transition: background-color 0.2s;
    }

    .btnexportexcel:hover:not(:disabled),
    .btncargarAlma:hover:not(:disabled) {
        background-color: #218838;
        border-color: #1c7430;
        color: white;
    }

    .btnexportexcel:disabled,
    .btncargarAlma:disabled {
        background-color: #cccccc;
        color: #666666;
        cursor: not-allowed;
        opacity: 0.65;
    }

    #divtablaConsultaAlma table {
        table-layout: fixed !important;
        width: 100% !important;
        border-collapse: collapse !important;
    }
        
    #fechaactual {
        flex: 1;
        text-align: center;
        font-weight: bold;
        margin-bottom: 0;
    }

    #tablaConsulta1 {
        min-width: 100% !important;
    }

    .tablaConsultaAlma th:nth-child(1) {
       width: 12% !important;
    }

    .tablaConsultaAlma th:nth-child(2) {
       width: 8% !important;
    }

    .tablaConsultaAlma th:nth-child(3) {
       width: 8% !important;
    }

    .tablaConsultaAlma th:nth-child(4) {
       width: 8% !important;
    }

    .tablaConsultaAlma th:nth-child(5) {
       width: 8% !important;
    }

    .tablaConsultaAlma th:nth-child(6) {
       width: 10% !important;
    }

    .tablaConsultaAlma th:nth-child(7) {
       width: 10% !important;
    }

    .tablaConsultaAlma th:nth-child(8) {
       width: 8% !important;
    }

    .tablaConsultaAlma th:nth-child(9) {
       width: 10% !important;
    }

    .tablaConsultaAlma th:nth-child(10) {
       width: 9% !important;
    }

    .tablaConsultaAlma th:nth-child(11) {
       width: 9% !important;
    }

    .tablaAlmaConsulta{
        width: 100rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(1) {
        width: 5.5rem !important;
        min-width: 5.5rem !important;
        max-width: 5.5rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(2) {
        width: 4.5rem !important;
        min-width: 4.5rem !important;
        max-width: 4.5rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(3) {
        width: 2.5rem !important;
        min-width: 2.5rem !important;
        max-width: 2.5rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(4) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(5) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }
    
    .tablaAlmaConsulta #trSearchFilters th:nth-child(6) {
        width: 5rem !important;
        min-width: 5rem !important;
        max-width: 5rem !important;
    }
            
    .tablaAlmaConsulta #trSearchFilters th:nth-child(7) {
            width: 4rem !important;
            min-width: 4rem !important;
            max-width: 4rem !important;
    }
        
    .tablaAlmaConsulta #trSearchFilters th:nth-child(8) {
            width: 5rem !important;
            min-width: 5rem !important;
            max-width: 5rem !important;
    }
    .tablaAlmaConsulta #trSearchFilters th:nth-child(9) {
        width: 3rem !important;
        min-width: 3rem !important;
        max-width: 3rem !important;
    }
            
    .tablaAlmaConsulta #trSearchFilters th:nth-child(10) {
        width: 2.5rem !important;
        min-width: 2.5rem !important;
        max-width: 2.5rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(11) {
        width: 3rem !important;
        min-width: 3rem !important;
        max-width: 3rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(12) {
        width: 2.6rem !important;
        min-width: 2.6rem !important;
        max-width: 2.6rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(13) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }

    .tablaAlmaConsulta #trSearchFilters th:nth-child(14) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }

    .tablaConsultaGS {
        width: 110rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(1) {
        width: 4rem !important;
        min-width: 4rem !important;
        max-width: 4rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(2) {
        width: 11rem !important;
        min-width: 11rem !important;
        max-width: 11rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(3) {
        width: 7.5rem !important;
        min-width: 7.5rem !important;
        max-width: 7.5rem !important;
    }   

    .tablaConsultaGS #trSearchFilters th:nth-child(4) {
        width: 4.5rem !important;
        min-width: 4.5rem !important;
        max-width: 4.5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(5) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(6) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(7) {
            width: 5.5rem !important;
            min-width: 5.5rem !important;
            max-width: 5.5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(8) {
            width: 5.5rem !important;
            min-width: 5.5rem !important;
            max-width: 5.5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(9) {
            width: 5.5rem !important;
            min-width: 5.5rem !important;
            max-width: 5.5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(10) {
            width: 7rem !important;
            min-width: 7rem !important;
            max-width: 7rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(11) {
        width: 8rem !important;
        min-width: 8rem !important;
        max-width: 8rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(12) {
        width: 7rem !important;
        min-width: 7rem !important;
        max-width: 7rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(13) {
        width: 5rem !important;
        min-width: 5rem !important;
        max-width: 5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(14) {
        width: 5rem !important;
        min-width: 5rem !important;
        max-width: 5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(15) {
        width: 5rem !important;
        min-width: 5rem !important;
        max-width: 5rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(16) {
        width: 6rem !important;
        min-width: 6rem !important;
        max-width: 6rem !important;
    }

    .tablaConsultaGS #trSearchFilters th:nth-child(17) {
        width: 7rem !important;
        min-width: 7rem !important;
        max-width: 7rem !important;
    }

    #tbodyConsulta td{
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    .dual-table-content {
        gap: 0rem !important;
        padding: 0rem !important;
    }

    .table-section.height-25 {
        flex: none !important;
        border-radius: 8px; /* Opcional: bordes redondeados */
        background: white;
    }

    .dual-table-header {      
        height: 100%; /* Asegura que ocupe todo el alto disponible */
        display: flex;
        flex-direction: column;
        align-items: stretch; /* Estira los elementos hijos */
    }

    .button-group {
        flex: 1;
        display: flex;
        align-items: stretch; /* Estira los elementos hijos */
    }

    /* Asegura que el slot ocupe todo el espacio disponible */
    ::slotted([name="consultaIncurridosSearchComponent"]) {
        width: 100%;
        height: 100%;
        display: block;
    }

    /* Contenedor del fieldset dentro del slot */
    ::slotted(fieldset) {
        width: 100%;
        height: 100%;
        margin: 0;
        display: flex;
        flex-direction: column;
    }
    
 </style>
`;
