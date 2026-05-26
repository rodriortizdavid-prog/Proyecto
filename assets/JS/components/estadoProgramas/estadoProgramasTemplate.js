import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";

export const mainTemplate = `
    <div class="table-header">
        <div class="title-search-group">
            <slot name="searchComponent" id="filtrarProgramas"></slot>
        </div>
        
        <div class="button-group">
            <button id="botonActualizarProgramas" class="btn-save">
                <span class="text">Actualizar</span>
                <div class="spinner"></div>
            </button>
        </div>
    </div>

    <!-- Tabla fija de encabezados (sin scroll) -->
    <div class="fixed-table-container">
        <table class="" id="tablaProgramas0">
            <thead>
                <tr>
                    <th></th>
                    <th>PROGRAMA</th>
                    <th>EJECUCIÓN CORRECTA</th>
                    <th>EJECUCIÓN INCORRECTA</th>
                </tr>
            </thead>
        </table>
    </div>

    <!-- Tabla con scroll -->
    <div class="scrollable-table-container" tabindex="0" id="divtablaProgramas0">
        <table class="" id="tablaProgramas1" keys="on" sortableClass="btnOrdenar1">
            <thead>
                <tr>
                    <th>
                        <article>PROCESO/JOB${sortButtonUp}</article> 
                    </th>
                    <th>
                        <article>Último inicio teórico${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Ini última${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Fin última${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Nº Horas transcurridas${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Duración ejecución en minutos${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>Error${sortButtonRight}</article>
                    </th>
                    <th>
                        <article>FechaError${sortButtonRight}</article>
                    </th>
                </tr>
            </thead>
            <tbody id="tbodyEstadoProgramas"></tbody>
        </table>
    </div>
`;

export const rowTemplate = `
    <tr>
        <td>{proceso}</td>
        <td>{ultimoInicioTeorico}</td>
        <td>{iniUltima}</td>
        <td>{finUltima}</td>
        <td>{horasTranscurridas}</td>
        <td>{duracionEjecucion}</td>
        <td>{error}</td>
        <td>{horas}</td>
    </tr>
`;

export const componentStyle = `
<style>
    /* Contenedor para la tabla fija */
    .fixed-table-container {
        flex-shrink: 0;
        padding: 0 0.75rem;
        background: white;
    }

    /* Contenedor para la tabla con scroll */
    .scrollable-table-container {
        flex: 1 1 auto !important;
        overflow: auto !important;
        padding: 0 0.75rem 0.75rem;
        max-height: calc(100vh - 250px);
    }

    #tablaProgramas0, #tablaProgramas1 {
        margin-bottom: 0 !important;
        width: 100%;
    }
    
    #tablaProgramas0 th {
        text-align: center !important;
    }

    /* estilos para las lineas error */
    tr {
        font-weight: bold;
    }
    tr.error-row {
        background-color: rgba(255, 200, 200, 0.5);
        border-left: 4px solid #d9534f;
        color: #a94442;
    }
    tr.error-row * {
        color: #a94442 !important;
    }
</style>
`;