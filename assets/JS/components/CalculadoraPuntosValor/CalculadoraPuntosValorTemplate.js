import { sortButtonUp, sortButtonRight } from "../DefaultTemplate.js";

export const mainTemplate = `
<div class="table-header">
    <slot name="calculadoraPuntosValorSearchComponent"></slot>
</div>

<div class="title-search-group">
    <button class="btn importExcel" id="importExcel" disabled>
        <i class="fa-solid fa-file-excel"></i> Importar Excel
    </button>
    <input type="file" id="fileInputImport" accept=".xls,.xlsx" style="display: none;" />
    <slot name="searchComponent"></slot>
    <p id="filename"></p>
</div>

<div class="table-wrapper" tabindex="0" id="divCalculadoraPuntosValor">
    <table class="" id="tablaCalculadoraPuntosValor" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
        <thead>
            <tr>
                <th type="codeNumeric">
                    <article>TAREA${sortButtonRight}</article>
                </th>
                <th>
                    <article>DESCRIPCIÓN${sortButtonRight}</article>
                </th>
                <th>
                    <article>TECNOLOGÍA${sortButtonRight}</article>
                </th>
                <th>
                    <article>METODOLOGÍA${sortButtonRight}</article>
                </th>
                <th>
                    <article>COMPLEJIDAD${sortButtonRight}</article>
                </th>
                <th>
                    <article>PF${sortButtonRight}</article>
                </th>
                <th>
                    <article>PV${sortButtonRight}</article>
                </th>
            </tr>
        </thead>
        <tbody id="tbodyCalculadoraPuntosValor">
        </tbody>
    </table>
</div>
`

export const ConsultarowTemplate = `
<tr>
    <td>{tarea}</td>
    <td>{descripcion}</td>
    <td>{tecnologia}</td>
    <td>{metodologia}</td>
    <td>{complejidad}</td>
    <td>{pf}</td>
    <td>{pv}</td>
</tr>
`

export const componentStyle = `
 <style>
    :host {
        display: flex;
        flex-direction: column;
        height: 100%;
        width: 100%;
        overflow: hidden;
    }

    .table-wrapper {
        max-height: 70vh !important;
        flex: 1 1 auto !important;
        min-height: 0 !important;
        overflow-y: auto !important;
        position: relative !important;
    }

    .table-header {
        flex: 0 0 auto;
        width: 100%;
        height: auto; 
        box-sizing: border-box;
        border: none !important;
    }

    .table-wrapper {
        flex: 1;
        overflow: auto;
        width: 100%;
        position: relative;
    }

    table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0;
    }

    .title-search-group {
        display: flex;
        justify-content: flex-start;
        margin-bottom: 1rem;
        margin-left: 0.8rem;
        background: white;
    }

    .importExcel {
        background-color: #28a745;
        color: white;
        border: none;
    }

    .importExcel:hover {
        background-color: #218838;
        color: white;
    }

    .importExcel:disabled {
        background-color: #6c757d;
        color: white;
        cursor: not-allowed;
    }

    #tbodyCalculadoraPuntosValor td{
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }

    #tablaCalculadoraPuntosValor th:nth-child(1) {
       width: 10% !important;
    }

    #tablaCalculadoraPuntosValor th:nth-child(2) {
       width: 45% !important;
    }

    #tablaCalculadoraPuntosValor th:nth-child(3) {
       width: 10% !important;
    }

    #tablaCalculadoraPuntosValor th:nth-child(4) {
       width: 10% !important;
    }

    #tablaCalculadoraPuntosValor th:nth-child(5) {
         width: 10% !important;
    }

    #tablaCalculadoraPuntosValor th:nth-child(6) {
       width: 5% !important;
    }

    #tablaCalculadoraPuntosValor th:nth-child(7) {
       width: 5% !important;
    }

    #filename {
        flex: 1;
        text-align: center;
        font-weight: bold;
        margin-bottom: 0;
    }
 </style>
 `;