export const mainTemplate = `
                <div class="table-header">
                    <div class="title-search-group">
                        <slot name="searchComponent"></slot>
                    </div>
                    
              
                    <div class="button-group">    
                        <button class="btn-save" id="btnGuardarEquipos" disabled><i class="fas fa-save"></i> Guardar Todo</button>
                        <button class="btn-add" id="btnAddEquipo">+ Añadir Equipo</button>
                    </div>
                 
                </div>

                <div class="table-wrapper" tabindex="0" id="divEquipos" >
                    <table class="tablaEquipos" id="tablaEquipos" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
                    <thead>
                        <tr>
                        <th defaultSort="asc" sort="asc">
                            <article>EQUIPO<button class="btnOrdenar1"><img class="arrowUp"></button></article>
                        </th>
                        <th filter="false">
                            <article>RESPONSABLE EQUIPO<button class="btnOrdenar1"><img class="arrowRight"></button></article>
                        </th>
                        <th filter="false">
                            <article>NEGOCIO<button class="btnOrdenar1"><img class="arrowRight"></button></article>
                        </th>
                        <th filter="false" class="equipoAcciones">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="tbodyEquipos"></tbody>
                    </table>
                </div>
`;

export const rowTemplate = `
        <tr>
            <td>{equipo}</td>
            <td>{responsable}</td>
            <td>{negocio}</td>
            <td class="equipoAcciones">{acciones}</td>
        </tr>
`;

export const componentStyle = `

    <style>

        button:disabled {
            cursor: not-allowed !important;
            opacity: 0.6 !important;
            pointer-events: none !important;
        }

        .botonesTablas {
            text-align: center !important;
        }

        /* Manteniendo tus estilos existentes */
        #tablaEquipos thead th:nth-child(1),
        #tablaEquipos th:nth-child(1){
            width: 30% !important;
        }

        /* Manteniendo tus estilos existentes */
        #tablaEquipos thead th:nth-child(2),
        #tablaEquipos th:nth-child(2){
            width: 30% !important;
        }

        /* Manteniendo tus estilos existentes */
        #tablaEquipos thead th:nth-child(3),
        #tablaEquipos th:nth-child(3){
            width: 30% !important;
        }

        /* Manteniendo tus estilos existentes */
        #tablaEquipos thead th:nth-child(4),
        #tablaEquipos th:nth-child(4){
            width: 10% !important;
        }

        .td-SinEstilo select,
        .td-SinEstilo input {
            border: none;
            background: transparent;
            appearance: none; /* Oculta los estilos nativos del sistema */
            pointer-events: none; /* Desactiva la interacción */
            font-size: inherit;
            width: 100%  !important;
        }

           /* Añadir estos estilos para habilitar scroll */
            .table-component {
                height: calc(100vh - 4.75rem) !important;
                display: flex !important;
                flex-direction: column !important;
            }

            .table-wrapper {
                flex: 1 1 auto !important;
                min-height: 0 !important;
                overflow-y: auto !important;
                position: relative !important;
            }

    </style>
`;