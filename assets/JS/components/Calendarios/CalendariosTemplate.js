import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js?v=20260220_1";

export const mainTemplate = `
<div class="table-header">
    <div class="row">
        <div class="button-group">
            <button class="btn-action" id="btnImportarExcelHoras" disabled>
                Import Excel Horas
            </button>
            <input type="file" id="fileInputImportHoras" accept=".xls,.xlsx" style="display: none;" />

            <button class="btn-action" id="btnImportarExcelCalendarios" disabled>
                Import Excel Calendarios
            </button>
            <input type="file" id="fileInputImportCalendarios" accept=".xls,.xlsx" style="display: none;" />

            <button class="btn-action" id="btnDeleteCalendarios" disabled>
                Eliminar Calendarios
            </button>

            <button class="btn-action" id="btnDeleteYear" disabled>
                Eliminar Año
            </button>

            <button class="btn-action" id="btnReemplazarHoras" disabled>
                Reemplazar Horas
            </button>
        </div>
    </div>

    <div class="row">
            <slot name="selectCalendariosComponent" id="miSelectCalendarios"></slot>

            <slot name="selectYearsComponent" id="miSelectYears"></slot>

            <button class="btn-action btn-add" id="btnAgregarCalendario" disabled>
                + Agregar Calendario
            </button>

            <button class="btn-action btn-add" id="btnAgregarYear" disabled>
                + Agregar Año
            </button>

        <button class="btn-action" id="btnGuardarCambios" disabled>
            Guardar Cambios
            <i class="fa fa-spinner fa-spin d-none spinnerIcon" aria-hidden="true"></i>
        </button>
    </div>
</div>

<div class="table-wrapper" tabindex="0" id="divCalendarios">
    <table class="" id="tablaCalendarios" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
        <thead>
            <tr>
                <th>
                    <article>SEMANA</article>
                </th>
                <th type="date" defaultSort="asc" sort="asc">
                    <article>FECHA${sortButtonUp}</article>
                </th>
                <th>
                    <article>HORAS</article>
                </th>
                <th>
                    <article>FESTIVO</article>
                </th>
                <th>
                    <article>FECHA INICIO</article>
                </th>
                <th>
                    <article>FECHA FIN</article>
                </th>
                <th>
                    <article>OBSERVACIONES</article>
                </th>
            </tr>
        </thead>
        <tbody id="tbodyCalendarios">
        </tbody>
    </table>
</div>
`

export const ConsultarowTemplate = `
<tr>
    <td>
        <p class="letraSemana">{LETRA_SEMANA}</p>
    </td>
    <td>{FECHA}</td>
    <td>
        <input class="form-control form-control-sm inputHoras" type="text" value="{HORAS}">
    </td>
    <td>
        <input class="inputFestivo" type="checkbox" {FESTIVO} disabled>
    </td>
    <td>{FECHA_INICIO}</td>
    <td>{FECHA_FIN}</td>
    <td>{OBSERVACIONES}</td>
</tr>
`

export const componentStyle = `
 <style>
    :host{
        width: 100%;
        display: block;
    }

    .table-wrapper {
        max-height: 70vh !important;
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        position: relative !important;
    }

    .table-header{
        width: 100%;
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .table-header .row{
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-width: 0;
    }

    .table-header .button-group{
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
    }

    .table-header .row:nth-child(2){
        flex-wrap: wrap;
        row-gap: 12px !important; 
        column-gap: 0px !important; 
    }

    .table-header .row:nth-child(2) #btnGuardarCambios{
        margin-left: auto; /* push to right */
    }

    #miSelectCalendarios,
    #miSelectYears{
        display: inline-flex;
        align-items: center;
        min-width: 180px;
        flex: 0 1 220px;
        margin-right: 2.5vw !important; 
    }

    .btn-action{
        padding: 8px 16px;
        border: none;
        border-radius: 6px;

        font-size: 13px;
        font-weight: 700;

        cursor: pointer;
        transition: all 0.2s ease;

        height: 35px;
        width: auto; /* important: don't stretch in rows */
        color: #fff;
        box-sizing: border-box;
        margin-right: 0.5vw !important;
    }

    #btnImportarExcelHoras,
    #btnImportarExcelCalendarios{
        background-color: #4CAF50;
    }
    #btnImportarExcelHoras:hover,
    #btnImportarExcelCalendarios:hover{
        background-color: #3fa245;
    }

    #btnDeleteCalendarios,
    #btnDeleteYear{
        background-color: #dc3545;
    }
    #btnDeleteCalendarios:hover,
    #btnDeleteYear:hover{
        background-color: #c82333;
    }

    #btnReemplazarHoras{
        background-color: #ff9800;
    }
    #btnReemplazarHoras:hover{
        background-color: #e68a00;
    }

    #btnGuardarCambios{
        background-color: rgb(177, 65, 224);
    }
    #btnGuardarCambios:hover{
        background-color: rgb(166, 21, 227);
    }

    .btn-action:disabled{
        background-color: #cccccc !important;
        color: #666666 !important;
        cursor: not-allowed !important;
        opacity: 0.85 !important;
    }

    #btnGuardarCambios:disabled{
        background-color: #cccccc;
        color: #666666;
        cursor: not-allowed;
        opacity: 0.85;
    }

    .table-wrapper{
        overflow: auto;
        max-width: 100%;
    }

    .letraSemana{
        font-weight: bold;
        text-align: center;
        font-size: 1.5em;
        display: flex;
        justify-content: center;
        align-items: center;
        height: 100%;
        margin: 0;
    }

    #divCalendarios table{
        table-layout: fixed !important;
        width: 100% !important;
        border-collapse: collapse !important;
    }

    #tablaCalendarios{
        min-width: 100% !important;
    }

    #tbodyCalendarios td{
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    #tbodyCalendarios tr:nth-child(odd),
    #tbodyCalendarios tr:nth-child(even) {
        background-color: transparent !important;
    }

    .cal-row-week-light td{
      background: #f8f8f8 !important;
    }

    .cal-row-week-dark td{
      background: #e1e1e1 !important;
    }

    .cal-row-month-start td{
      border-top: 3px solid black !important;
    }

    .cal-row-week-start td{
      border-top: 1.5px solid black !important;
    }

    .cal-row-weekend td{
      background: #fff7e6 !important;
    }

    .cal-row-holiday td{
      background: #ffe9ea !important;
    }

    .cal-row-holiday td input[type="checkbox"]{
      outline: 2px solid rgba(220, 53, 69, 0.35) !important;
      outline-offset: 2px !important;
    }

    tr.row-editing td,
    tr.row-editing.cal-row-week-light td,
    tr.row-editing.cal-row-week-dark td,
    tr.row-editing.cal-row-weekend td,
    tr.row-editing.cal-row-holiday td {
        background: rgb(222, 206, 232) !important;
    }

    tr.row-editing {
        border-left: 4px solid rgb(188, 93, 247) !important;
    }
    
    tr.row-editing .inputHoras {
        border-color: #ffc107;  
        background-color: #fff; /* Para que el input resalte sobre el fondo lila */
    }

    #tablaCalendarios th:nth-child(1) {
       width: 5% !important;
    }

    #tablaCalendarios th:nth-child(2) {
       width: 20% !important;
    }

    #tablaCalendarios th:nth-child(3) {
       width: 20% !important;
    }

    #tablaCalendarios th:nth-child(4) {
       width: 10% !important;
    }

    #tablaCalendarios th:nth-child(5) {
       width: 15% !important;
    }

    #tablaCalendarios th:nth-child(6) {
       width: 15% !important;
    }

    #tablaCalendarios th:nth-child(7) {
       width: 15% !important;
    }
    
 </style>
`;
