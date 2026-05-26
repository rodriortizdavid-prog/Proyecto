import { headersMap, sortButtonUp, sortButtonRight, sortButtonDown } from '../DefaultTemplate.js?v=20260220_1';


export const mainTemplate = `
        <div class="table-header">
            <div class="title-search-group">
                <slot name="selectComponent" id="selectComponent"></slot>
                <slot name="datePickerComponent" id="datePickerComponent"></slot>
            </div>
            
            <div class="button-group">    
                <button class="btn-save" disabled id="botonGuardarPeriodo"><i class="fas fa-save"></i> 
                    <span class="text">Guardar Todo</span>
                    <div class="spinner" id="spinnerValidarTodo"></div>
                </button>
                <button class="btn-add" id="añadirPeriodoBTN">+ Añadir Periodo</button>
            </div>
        </div>

        <div class="table-wrapper" tabindex="0" id="divVisibilidadRoles">
            <table class="" id="tablaPeriodos" sortableclass="btnOrdenar1" keys="on">
                    <thead>
                        <tr id="trNormalHeaders">
                            <th realType="date" type="multipleDate" defaultSort="asc" sort="asc" class="col-habilita">
                                <article>${headersMap.get("fechaHabilita")}${sortButtonUp}</article>
                            </th>
                            <th realType="date" type="multipleDate" class="col-deshabilita">
                                <article>${headersMap.get("fechaDeshabilita")}${sortButtonRight}</article>
                            </th>
                            <th realType="date" type="multipleDate" class="registroPeriodo col-desde">
                                <article>${headersMap.get("fechaDesde")}${sortButtonRight}</article>
                            </th>
                            <th notExcel="true" class="col-acciones">
                                <article>${headersMap.get("acciones")}</article>
                            </th>
                        </tr>
                    </thead>
                    <tbody id="tbodyPeriodos"></tbody>
            </table>
        </div>
`;

export const rowTemplate = `
    <tr id="trDatePickers">
        <!-- Rango Habilita / Deshabilita -->
        <td colspan="2">
            <date-picker-multiple emit=true>
                <date-picker 
                        class="datePickerFechasColumna td-SinEstilo noGapDatePicker datePickerFechaHabilita componenteEvento1 controlForm" 
                        slot="datePickerComponent1"
                        data-label-text=""
                        emit
                data-default-date="{fechaHabilita}"></date-picker>

                <date-picker 
                        class="datePickerFechasColumna td-SinEstilo noGapDatePicker datePickerFechaDeshabilita componenteEvento2 controlForm" 
                        slot="datePickerComponent2"
                        emit
                        data-label-text=""
                data-default-date="{fechaDeshabilita}"></date-picker>
            </date-picker-multiple>
        </td>

        <!-- Rango Desde -->
        <td class="registroPeriodo">
                <date-picker 
                    class="datePickerFechasColumna td-SinEstilo noGapDatePicker datePickerFechaDesde componenteEvento1 controlForm" 
                    slot="datePickerComponent1"
                    data-label-text=""
                    emit
                    data-default-date="{fechaDesde}"></date-picker>
        </td>
        <td>{acciones}</td>
    </tr>
`;

export const defaultStyle = `
    <style>

     .filasNoGuardadas {
        border-left: 7px solid rgb(166, 21, 227) !important;
    }

     .filasErronea {
        border-left: 7px solid rgba(227, 21, 21, 1) !important;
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


    .actionDiv{
        display: flex;
        justify-content: space-between;
        vertical-align: middle !important;
        margin: 1% 0 1% 0.5%;
    }

    #añadirPeriodoBTN {
        background-color: rgb(222, 206, 232, 1) !important;
        color: black !important;
        font-weight: bold !important;
        border-color: rgb(255, 255, 255) !important;
        outline: none !important;
        box-shadow: none !important;
    }

    #botonGuardarPeriodo {
        background-color: rgb(166, 21, 227) !important;
        color: white !important;
        font-weight: bold !important;
        border-color: rgb(255, 255, 255) !important;
    }

    #tablaPeriodos {
        width: 100% !important;
        table-layout: fixed;
        vertical-align: middle !important;
    }

    #tablaPeriodos th.col-habilita,
    #tablaPeriodos th.col-deshabilita,
    #tablaPeriodos th.col-desde {
        width: 300px !important;
    }

    #tablaPeriodos th.col-acciones {
        width: 150px !important;
    }

    </style>
`;
