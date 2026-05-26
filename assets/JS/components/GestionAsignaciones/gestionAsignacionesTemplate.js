export const actionTemplate = `
            <div class="button-group">
                <button id="botonGuardar" class="btn-save" disabled>
                    <i class="fas fa-save"></i> Guardar Todo
                </button>
                <button class="btn-add" id="btnAñadirCelula">+ Añadir Célula</button>
            </div>
`;

export const mainTemplate = `
    <div class="table-section height-50">
        <div class="dual-table-header">
            <div class="title-search-group">
                <h3 class="dual-table-title">Células</h3>
                <slot name="searchComponent"></slot>
            </div>



        </div>

        <div class="dual-table-wrapper" id="divtablaCelula" tabindex="0">
            <table class="tablaGCelulas" id="tablaCelulas" keys="on" sortableclass="btnOrdenar1" data-keydown-event="true">
                <thead>
                    <tr>
                        <th defaultSort="asc" sort="asc">
                            <article>
                                CÉLULA
                                <button class="btnOrdenar1">
                                    <img class="arrowUp">
                                </button>
                            </article>
                        </th>
                        <th filter="false">
                            <article>
                                RESPONSABLE
                                <button class="btnOrdenar1">
                                    <img class="arrowRight">
                                </button>
                            </article>
                        </th>
                        <th filter="false">
                            <article>
                                EQUIPO
                                <button class="btnOrdenar1">
                                    <img class="arrowRight">
                                </button>
                            </article>
                        </th>
                        <th filter="false" type="date">
                            <article>
                                FECHA INICIO
                                <button class="btnOrdenar1">
                                    <img class="arrowRight">
                                </button>
                            </article>
                        </th>
                        <th filter="false" type="date">
                            <article>
                                FECHA FINAL
                                <button class="btnOrdenar1">
                                    <img class="arrowRight">
                                </button>
                            </article>
                        </th>
                        <th notExcel="true" filter="false" class="celulaAcciones" id="thAccionesCelula">ACCIONES</th>
                    </tr>
                </thead>
                <tbody id="tablaCelulasTbody"></tbody>
            </table>
        </div>
    </div>

    <div class="table-section height-50">
        <slot name="recursosComponentSlot"></slot>
    </div>
`;

export const rowTemplate = `
    <tr>
        <td class="celulaNombre td-SinEstilo">{celula}</td>
        <td class="celulaResponsable td-SinEstilo">{responsable}</td>
        <td class="celulaGrupo td-SinEstilo">{grupo}</td>
        <td class="celulaFechaInicio td-SinEstilo">{fechaInicio}</td>
        <td class="celulaFechaFinal td-SinEstilo">{fechaFinal}</td>
        <td class="celulaAcciones td-SinEstilo">{acciones}</td>
    </tr>
`;

export const componentStyle = `
    <style>
        /* ===== ESTILOS GENERALES ===== */
        button:disabled {
            cursor: not-allowed !important;
            opacity: 0.6;
            pointer-events: none;
        }

        /* ===== ESTILOS DE TABLA ===== */
        #tablaCelulasTbody tr {
            height: 50px;
            box-sizing: border-box;
        }

        #tablaCelulasTbody tr.filaResaltada,
        #tablaCelulasTbody tr.rowEditing {
            padding: 0;
            margin: 0;
        }

        #tablaRecursos {
            table-layout: fixed;
        }

        /* ===== DIMENSIONES DE COLUMNAS ===== */
        #thAccionesCelula {
            width: 120px !important;
        }

        #tablaCelulas thead th:nth-child(1),
        #tablaCelulas th:nth-child(1) {
            width: 190px !important;
        }

        #tablaCelulas thead th:nth-child(2),
        #tablaCelulas th:nth-child(2) {
            width: 15% !important;
        }

        #tablaCelulas thead th:nth-child(3),
        #tablaCelulas thead th:nth-child(4) {
            max-width: 130px !important;
        }

        #tablaCelulas th:nth-child(3),
        #tablaCelulas th:nth-child(4) {
            width: 130px !important;
        }

        #tablaCelulas thead th:nth-child(5) {
            max-width: 17% !important;
        }

        #tablaCelulas th:nth-child(5) {
            width: 17% !important;
        }

        /* ===== ESTILOS DE INPUTS Y CONTROLES ===== */
        .td-SinEstilo select,
        .td-SinEstilo input,
        .td-SinEstilo date-picker {
            border: none;
            background: transparent;
            appearance: none;
            pointer-events: none;
            font-size: inherit;
            width: 100% !important;
        }

        /* ===== CLASES ESPECIALES ===== */
        .añadirCelulas {
            margin-top: 2.5% !important;
        }

        .botonesTablas {
            text-align: center !important;
        }
    </style>
`;