export const mainTemplate = `
    <div class="table-header">
        <div class="title-search-group">
            <slot name="searchComponent"></slot>
        </div>

        <div class="button-group">
            <button class="btn-save" id="botonGuardarPeticiones"><i class="fas fa-save"></i> Guardar Todo</button>
            <button class="btn-add" id="btnAddPeticion">+ Añadir Petición</button>
        </div>
    </div>

    <div class="table-wrapper" tabindex="0" id="divRegistroPeticiones">
        <table class="" id="tablaGestionVisibilidadPeticiones" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
            <thead>
                <tr>
                    <th type="alfanumerico">
                        <article>CODIGO PETICION<button class="btnOrdenar1"> <img class="arrowUp" alt="">
                            </button></article>
                    </th>

                    <th>
                        <article>TIPO DISPONIBILIDAD<button class="btnOrdenar1"> <img class="arrowRight" alt="">
                            </button></article>
                    </th>

                    <th>
                        <article>TIPO RETEN<button class="btnOrdenar1"> <img class="arrowRight" alt="">
                            </button></article>
                    </th>

                    <th>
                        <article>MODULO<button class="btnOrdenar1"> <img class="arrowUp" alt=""> </button>
                        </article>
                    </th>

                    <th type="alfanumerico">
                        <article>CODIGO ACTUACION<button class="btnOrdenar1"> <img class="arrowRight" alt="">
                            </button></article>
                    </th>

                    <th type="numeric" realType="">
                        <article>FECHA<button class="btnOrdenar1"> <img class="arrowRight" alt=""> </button>
                        </article>
                    </th>

                    <th>ACTIVA</th>
                    <th notExcel="true" class="accionesPeticion">ACCIONES</th>
                </tr>
            </thead>
            <tbody id="tbodyPeticionesVisibilidad">
            </tbody>
        </table>
    </div>
`;


export const rowTemplate = `
<tr>
    <td class="td-SinEstilo">{codigoPeticion}</td>
    <td class="td-SinEstilo">{tipoDisponibilidad}</td>
    <td class="td-SinEstilo">{tipoReten}</td>
    <td class="td-SinEstilo">{modulo}</td>
    <td class="td-SinEstilo">{codigoActuacion}</td>
    <td class="td-SinEstilo">{fecha}</td>
    <td class="td-SinEstilo">{activa}</td>
    <td class="accionesPeticion">{acciones}</td>
</tr>
`;
export const componentStyle = `
    <style>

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


        #tablaGestionVisibilidadPeticiones {
            table-layout: fixed;
            width: 100%;
        }

        /* REGISTRO PETICIONES */

        #tablaGestionVisibilidadPeticiones thead th:nth-child(1),
        #tablaGestionVisibilidadPeticiones th:nth-child(1){
            width: 10% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(2),
        #tablaGestionVisibilidadPeticiones th:nth-child(2){
            width: 6.5% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(3),
        #tablaGestionVisibilidadPeticiones th:nth-child(3){
            width: 5.5% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(4),
        #tablaGestionVisibilidadPeticiones th:nth-child(4){
            width: 9% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(5),
        #tablaGestionVisibilidadPeticiones th:nth-child(5){
            width: 10% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(6),
        #tablaGestionVisibilidadPeticiones th:nth-child(6){
            width: 3.5% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(7),
        #tablaGestionVisibilidadPeticiones th:nth-child(7){
            width: 3% !important;
        }

        #tablaGestionVisibilidadPeticiones thead th:nth-child(8),
        #tablaGestionVisibilidadPeticiones th:nth-child(8){
            width: 3% !important;
        }

        /* DISEÑO */

        .selectModulo {
            width: 100% !important;
        }

        .selectDisponibilidad {
            width: 100% !important;
        }

        .codigoPeticion {
            width: 100% !important;
        }

        .estado{
            margin-top: 5px !important;
        }
    </style>
`;