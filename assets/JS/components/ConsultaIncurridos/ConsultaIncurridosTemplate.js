import {
    sortButtonUp,
    sortButtonRight
} from "../DefaultTemplate.js?v=20260220_1";

export const mainTemplate = `
<div class="dual-table-layout">
    <div class="dual-table-content">
        <!-- Sección superior (60%) -->
        <div class="table-section height-60">
            <div class="dual-table-header">
                <div class="title-search-group">
                    <button class="btn btnLimpiarFiltros clearVisibility" id="clearSearchs">
                        <i class="fas fa-broom"></i> Limpiar Filtro(s)
                    </button>
                </div>
            </div>

            <div class="dual-table-wrapper" id="divtablaConsulta" tabindex="0">
                <table class="" id="tablaConsulta1" keys=on sortableClass="btnOrdenar1">
                  <thead>
                            <tr id="trSearchFilters" id="" data-NotGetHeaders="true">
                                <th>
                                    <slot name="searchPeticionComponent"></slot>
                                </th>
                                <th>
                                    <slot name="searchTipoTituloComponent"></slot>
                                </th>
                                <th>
                                    <slot name="searchTipoPeticionComponent"></slot>
                                </th>
                                <th>
                                    <slot name="searchNivelAgrupacionComponent"></slot>
                                </th>
                                <th>
                                    <slot name="searchResponsableComponent"></slot>
                                </th>
                            </tr>
                            <tr>
                                <th>
                                    <article>Petición${sortButtonUp}</article> 
                                </th>
                                <th>
                                    <article>Título${sortButtonRight}</article>
                                </th>
                                <th>
                                    <article>Tipo Petición${sortButtonRight}</article>
                                </th>
                                <th>
                                    <article>Nivel Agrupación${sortButtonRight}</article>
                                </th>
                                <th>
                                    <article>Responsable${sortButtonRight}</article>
                                </th>
                        </tr>
                    </thead>
                    <tbody id="tbodyConsulta"></tbody>
                </table>
            </div>
        </div>

        <!-- Sección inferior (40%) -->
        <div class="table-section height-40">
            <slot name="incurridosComponent"></slot>
        </div>
    </div>
</div>
`;

export const ConsultarowTemplate = `
    <tr>
        <td>{peticion}</td>
        <td>{titulo}</td>
        <td>{tipoPeticion}</td>
        <td>{nivelAgrupacion}</td>
        <td>{responsable}</td>
    </tr>
`;

export const componentStyle = `
<style>
    :host {
        display: block;
        width: 100%;
        height: 100%;
    }

    .dual-table-header{
        padding-left: 0rem;
        padding-bottom: 0.75rem;
        padding-top: 0rem !important;
        padding-right: 0rem !important;
    }

    .dual-table-content {
        display: flex;
        flex-direction: column;
        height: 100%;
    }

    .table-section {
        background: white;
    }

    .table-section.height-60 {
        min-height: 40vh;
        height: 60vh;
    }

    .table-section.height-40 {
        margin-top: 1rem !important;
        min-height: 30vh;
        height: 40vh;
    }

    .dual-table-wrapper {
        min-height: 25vh !important;
        height: calc(100% - 60px) !important;
        overflow-y: auto !important;
        border-radius: 0.375rem;
        position: relative;
    }

    .title-search-group {
        display: flex;
        align-items: center;
    }

    #divtablaConsulta{
        padding: 0rem !important;
    }

    #tablaConsulta1 {
        width: 100% !important;
        table-layout: fixed !important;
    }

    /* Estilos para fijar las cabeceras */
    #tablaConsulta1 thead {
        position: sticky;
        top: 0;
        z-index: 10;
        background-color: #fff;
    }

    #tablaConsulta1 thead tr:first-child th {
        position: sticky;
        top: 0;
        z-index: 11;
        background-color: #fff;
    }

    #tablaConsulta1 thead tr:nth-child(2) th {
        position: sticky;
        top: 43px;
        z-index: 11;
        background-color: #fff;
    }

    /* Estilos para la tabla de incurridos */
    .table-section.height-40 .dual-table-wrapper table thead {
        position: sticky;
        top: 0;
        z-index: 10;
        background-color: #fff;
    }

    #tablaConsulta1 th {
        padding: 0.75rem;
        vertical-align: middle;
        border-bottom: 2px solid #dee2e6;
        background-color: #fff;
    }

    #tablaConsulta1 th:nth-child(1) { width: 15%; }
    #tablaConsulta1 th:nth-child(2) { width: 25%; }
    #tablaConsulta1 th:nth-child(3) { width: 20%; }
    #tablaConsulta1 th:nth-child(4) { width: 20%; }
    #tablaConsulta1 th:nth-child(5) { width: 20%; }

    #tablaConsulta1 td {
        padding: 0.75rem;
        vertical-align: middle;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Estilos para las sombras de las cabeceras fijas */
    #tablaConsulta1 thead::after,
    .table-section.height-40 .dual-table-wrapper table thead::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: -5px;
        height: 5px;
        background: linear-gradient(to bottom, rgba(0,0,0,0.1), transparent);
    }

    .clearVisibility {
        visibility: hidden;
    }

    .btnLimpiarFiltros {
        background-color: rgb(177, 65, 224);
        color: white;
        font-weight: bold;
        border-color: rgb(255, 255, 255);
        padding: 0.375rem 0.75rem;
    }

    .btnLimpiarFiltros:hover {
        background-color: rgb(166, 21, 227);
        color: white;
    }

    
</style>
`;