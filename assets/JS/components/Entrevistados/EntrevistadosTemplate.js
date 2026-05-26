import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";
// ...existing code...

export const mainTemplate = `
        <div class="table-header">
            <div class="button-group">    
                <button class="btn-save btnLimpiarFiltros clearVisibility" id="clearSearchs"><i class="fas fa-broom"></i> Limpiar Filtro(s)</button>
                <button class="btn-add" id="btnAñadirEntrevistado">+ Añadir Entrevistado</button>
            </div>
        </div>

        <div class="table-wrapper" tabindex="0" id="divTablaEntrevistado">
            <table class="" id="tablaEntrevistado" keys="on" sortableClass="btnOrdenar1">
                <thead>
                    <tr id="trSearchFilters" data-NotGetHeaders="true">
                        <th>
                            <slot name="searchPersonasEntrevistadasComponent"></slot>
                        </th>
                        <th>
                            <slot name="searchTecnologiaComponent"></slot>
                        </th>
                        <th>
                            <slot name="searchPersonasEntrevistadoresComponent"></slot>
                        </th>
                        <th>
                            <slot name="searchComentariosComponent"></slot>
                        </th>
                        <th>
                            <slot name="searchLocalidadComponent"></slot>
                        </th>
                        <th>
                            <slot name="searchFechaComponent"></slot>
                        </th>
                        <th>
                            <!-- Columna de acciones - sin filtro -->
                        </th>
                    </tr>
                    <tr>
                        <th defaultSort="asc" sort="asc">
                            <article>Personas Entrevistadas${sortButtonUp}</article> 
                        </th>
                        <th>
                            <article>Tecnologia${sortButtonRight}</article>
                        </th>
                        <th>
                            <article>Personas Entrevistadores${sortButtonRight}</article>
                        </th>
                        <th>
                            <article>Comentarios${sortButtonRight}</article>
                        </th>
                        <th>
                            <article>Localidad${sortButtonRight}</article>
                        </th>
                        <th type="date">
                            <article>Fecha${sortButtonRight}</article>
                        </th>
                        <th notExcel="true">
                            <article>ACCIONES</article>
                        </th>
                    </tr>
                </thead>
                <tbody id="tbodyEntrevistado"></tbody>
            </table>
        </div>
        <slot name="modalEntrevistadosComponent"></slot>
`;


export const ConsultarowTemplate = `
    <tr data-id="{id}">
        <td>{PersonasEntrevistadas}</td>
        <td>{Tecnologia}</td>
        <td>{PersonasEntrevistadores}</td>
        <td>{Comentarios}</td>
        <td>{Localidad}</td>
        <td>{Fecha}</td>
        <td class="tdBotonesAcciones">
        <button type='button' class='btn botonEspecial btnEliminar'><img  src='../assets/IMG/iconPapelera.png' class='imgBtn imgReducida' alt='Imagen Boton'></button>
        <button type='button' class='btn botonEspecial btnEditar'><img src='../assets/IMG/iconReténEditar.png' class='imgBtn imgReducida' alt='Imagen Boton'></button>
        </td>       
    </tr>
`;

export const componentStyle = `
 <style>

    slot[name="modalEntrevistadosComponent"] {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
¡        z-index: 1000;
    }


    .table-wrapper {
        flex: none !important;
        height: auto !important;
        overflow-y: visible !important;
    }


    .button-group {
        display: flex;
        justify-content: space-between;
        width: 100%;
        align-items: center;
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

    #tablaEntrevistado {
        min-width: 100% !important;
    }

    #tablaEntrevistado th:nth-child(1) {
        width: 18% !important;
    }
    
    #tablaEntrevistado th:nth-child(2) {
        width: 20% !important;
    }
    
    #tablaEntrevistado th:nth-child(3) {
        width: 18% !important;
    }
    
    #tablaEntrevistado th:nth-child(4) {
        width: 14% !important;
    }
    
    #tablaEntrevistado th:nth-child(5) {
        width: 15% !important;
    }

    #tablaEntrevistado th:nth-child(6) {
        width: 15% !important;
    }

    #tablaEntrevistado th:nth-child(7) {
        width: 10% !important;
    }

    #tbodyEntrevistado td{
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

 </style>
`;