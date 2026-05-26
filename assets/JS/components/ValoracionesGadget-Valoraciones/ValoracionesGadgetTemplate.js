// Importaciones necesarias
import {
    sortButtonRight,
    sortButtonUp,
    sortButtonDown
} from '../DefaultTemplate.js?v=20260220_1';

/* =========================
   MAIN TEMPLATE
========================= */
const searchSvg = (size = 14) => `
    <svg xmlns="http://www.w3.org/2000/svg"
         width="${size}" height="${size}" viewBox="0 0 50 50" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M 21 4 C 11.082241 4 3 12.082241 3 22 C 3 31.917759 11.082241 40 21 40 C 24.62177 40 27.99231 38.91393 30.820312 37.0625 L 43.378906 49.621094 L 47.621094 45.378906 L 35.224609 32.982422 C 37.581469 29.938384 39 26.13473 39 22 C 39 12.082241 30.917759 4 21 4 z M 21 8 C 28.756241 8 35 14.243759 35 22 C 35 29.756241 28.756241 36 21 36 C 13.243759 36 7 29.756241 7 22 C 7 14.243759 13.243759 8 21 8 z"></path>
    </svg>
`;

// INSERT DE RECURSOS PARA RLS
const currentYear = new Date().getFullYear();

const monthClasses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

export function removeCurrentMonth(root = document) {
    const currentMonth = new Date().getMonth();

    const ths = root.querySelectorAll('#theadValoracion th');
    if (ths[5 + currentMonth]) {
        ths[5 + currentMonth].classList.remove('notMonth');
    }

    root.querySelectorAll(`#tbodyValoracion td.${monthClasses[currentMonth]}`).forEach(td => {
        td.classList.remove('notMonth');
        td.classList.add('currentMonth');
    });
}

export const mainTemplate = `
    <div class="table-section height-33">
        <div class="triple-table-header">
            <button class="btn-search" id="btnAddPeticionFacturable" disabled>
                ${searchSvg(20)}
            </button>
            <label id="peticionFacturableLabel" class="peticionFacturableLabel">Ninguna petición seleccionada</label>
        </div>

        <div class="triple-table-wrapper" id="divtablaValoracionTable" tabindex="0">
            <table id="ValoracionTable" class="ValoracionTable" sortableclass="btnOrdenar1" keys="on" data-keydown-event="true">
                    <thead>
                        <tr id="theadValoracion">
                            <th class="" data-excel-column-name="APLICACIÓN">
                                <article>APLICACIÓN ${sortButtonRight}</article>
                            </th>
                            <th class="" data-excel-column-name="MODULO">
                                <article>MÓDULO ${sortButtonRight}</article>
                            </th>
                            <th class="" data-excel-column-name="TECNOLOGIA">
                                <article>TECNOLOGÍA ${sortButtonRight}</article>
                            </th>
                            <th class="" data-type="numeric" data-excel-column-name="VALORACION">
                                <article>VALORACIÓN ${sortButtonRight}</article>
                            </th>
                            <th class="" data-type="numeric">
                                <article>TOTAL ${sortButtonRight}</article>
                            </th>
                            <th class="notMonth" data-type="numeric"> <article>ENE ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>FEB ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>MAR ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>ABR ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>MAY ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>JUN ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>JUL ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>AGO ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>SEP ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>OCT ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>NOV ${currentYear}</article> </th> 
                            <th class="notMonth" data-type="numeric"> <article>DIC ${currentYear}</article> </th>
                        </tr>

                    </thead>

                    <tbody id="tbodyValoracion"></tbody>
                    <tfoot id="tfootValoracion"></tfoot>
                </table>
        </div>
    </div>

    <div class="table-section height-33">
        <slot name="ValoradosComponentSlot"></slot>
    </div>

    <div class="table-section height-33">
        <slot name="EquiposComponentSlot"></slot>
    </div>

    <slot name="ModalSlot" id="ModalSlot"></slot>

`;

export const rowTemplate = `
    <tr>
        <td class="infoTd aplicacion">{APLICACION}</td>
        <td class="infoTd modulo">{MODULO}</td>
        <td class="infoTd tecnologia">{TECNOLOGIA}</td>
        <td class=" infoTd tipoComponente input-dia">{VALORACION}</td>
        <td class="infoTd total input-dia">{TOTAL}</td>
        <td class="notMonth enero"><input class="input-dia" type="text" value="{ENERO}"></td>
        <td class="notMonth febrero"><input class="input-dia" type="text" value="{FEBRERO}"></td>
        <td class="notMonth marzo"><input class="input-dia" type="text" value="{MARZO}"></td>
        <td class="notMonth abril"><input class="input-dia" type="text" value="{ABRIL}"></td>
        <td class="notMonth mayo"><input class="input-dia" type="text" value="{MAYO}"></td>
        <td class="notMonth junio"><input class="input-dia" type="text" value="{JUNIO}"></td>
        <td class="notMonth julio"><input class="input-dia" type="text" value="{JULIO}"></td>
        <td class="notMonth agosto"><input class="input-dia" type="text" value="{AGOSTO}"></td>
        <td class="notMonth septiembre"><input class="input-dia" type="text" value="{SEPTIEMBRE}"></td>
        <td class="notMonth octubre"><input class="input-dia" type="text" value="{OCTUBRE}"></td>
        <td class="notMonth noviembre"><input class="input-dia" type="text" value="{NOVIEMBRE}"></td>
        <td class="notMonth diciembre"><input class="input-dia" type="text" value="{DICIEMBRE}"></td>
    </tr>
`;

export const totalRowTemplate = `
    <tr class="total-row">
        <td class="infoTd tdColSpan" colspan="3"><strong>TOTAL</strong></td>
        <td class="infoTd tipoComponente"><strong>{VALORACION}</strong></td>
        <td class="infoTd total"><strong>{TOTAL}</strong></td>
        <td class="notMonth enero"><input class="input-dia" type="text" value="{ENERO}" readonly></td>
        <td class="notMonth febrero"><input class="input-dia" type="text" value="{FEBRERO}" readonly></td>
        <td class="notMonth marzo"><input class="input-dia" type="text" value="{MARZO}" readonly></td>
        <td class="notMonth abril"><input class="input-dia" type="text" value="{ABRIL}" readonly></td>
        <td class="notMonth mayo"><input class="input-dia" type="text" value="{MAYO}" readonly></td>
        <td class="notMonth junio"><input class="input-dia" type="text" value="{JUNIO}" readonly></td>
        <td class="notMonth julio"><input class="input-dia" type="text" value="{JULIO}" readonly></td>
        <td class="notMonth agosto"><input class="input-dia" type="text" value="{AGOSTO}" readonly></td>
        <td class="notMonth septiembre"><input class="input-dia" type="text" value="{SEPTIEMBRE}" readonly></td>
        <td class="notMonth octubre"><input class="input-dia" type="text" value="{OCTUBRE}" readonly></td>
        <td class="notMonth noviembre"><input class="input-dia" type="text" value="{NOVIEMBRE}" readonly></td>
        <td class="notMonth diciembre"><input class="input-dia" type="text" value="{DICIEMBRE}" readonly></td>
    </tr>
`;



export const defaultStyle = `
    <style>

    th.notMonth {
        background: #a8a6a6 !important;
        text-align: center;
    }

    th article {
        justify-content: center;
        text-align: center;
    }

    td.notMonth {
        background: #ebebeba3 !important;
    }

    td.currentMonth {
        background: rgba(206, 158, 235, 0.21) !important
    }

    td.total.mismatch {
        background-color: #fbc6c6ff !important;l
    }

    :host {
        font-family: Arial, sans-serif;
        --primary-color: rgb(166, 21, 227);
        --primary-hover: rgb(140, 18, 190);
        --border-color: #e5e7eb;
        --text-color: #374151;
        --text-secondary: #6b7280;
        --background-light: #f9fafb;
        --success-color: #10b981;
        --danger-color: #ef4444;
        --warning-color: #f59e0b;
    }

    .triple-table-header {
        justify-content: flex-start;
    }

    .infoTd {
        padding: 0.5rem;
        border: 1px solid var(--border-color);
        color: var(--text-color);        
    }

    .infoTd.total {
        background: #e5e1e1 !important;
        text-align: center;
    }

    .peticionFacturableLabel {
        display: inline-flex;
        align-items: center;
        padding: 6px 12px;
        border: 1px solid #d8b4fe;
        border-radius: 999px;
        background: linear-gradient(90deg, #faf5ff 0%, #f3e8ff 100%);
        color: #5b21b6;
        font-size: 13px;
        font-weight: 600;
        letter-spacing: 0.2px;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        box-shadow: 0 1px 2px rgba(91, 33, 182, 0.12);
    }

    .peticionFacturableLabel:empty::before {
        content: "Ninguna petición seleccionada";
    }

   .input-dia {
        width: 100%;
        border: none;
        background: transparent;
        text-align: center;
        font: inherit;
        outline: none;
    }

    .btn-search{
        background: rgb(166, 21, 227) !important;
        color: white;
        border: none;
        border-radius: 4px;
        width: 30px;
        height: 30px;
        margin-right: 10px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        transition: all 0.3s ease;
        flex-shrink: 0;
    }

    .btn-search:hover {
        background: rgb(140, 18, 190);
        transform: scale(1.05);
    }

    /* Disabled state for search buttons */
    .btn-search:disabled {
        background: #cccccc !important;
        color: #666666;
        cursor: not-allowed;
        transform: none;
        opacity: 0.8;
    }

    .btn-search:disabled:hover {
        background: #cccccc;
        transform: none;
    }


    .total-row td {
        position: sticky !important;
        bottom: -0.7rem !important;
        background: #e5e1e1 !important;
        color: rgb(0, 0, 0);
        padding: 0 !important;
        height: 3rem;
        vertical-align: middle;
        text-align: center;
        z-index: 10;
        border-left: 0.05rem solid #dee2e6 !important;
        border-right: 0.05rem solid #dee2e6 !important;
        border-bottom: 0.05rem solid #dee2e6 !important;
        box-shadow: 0 -1px 0 0 #dee2e6;
    }

    .total-row td .input-dia {
        padding: 0.3rem !important;
        margin: 0;
        height: 100%;
    }

    .total-row .tdColSpan {
        text-align: left !important;
    }

    .total-row td.notMonth {
      background: #d8d5d5 !important;
    }

    #ValoracionTable {
        min-width: 100%;
    }

    .ValoracionTable th:nth-child(1) {
        width: 17% !important;
    }

    .ValoracionTable th:nth-child(2) {
        width: 15% !important;
    }

    .ValoracionTable th:nth-child(3) {
        width: 12% !important;
    }

    .ValoracionTable th:nth-child(4) {
        width: 12% !important;
    }

    .ValoracionTable th:nth-child(5),
    .ValoracionTable th:nth-child(6),
    .ValoracionTable th:nth-child(7),
    .ValoracionTable th:nth-child(8),
    .ValoracionTable th:nth-child(9),
    .ValoracionTable th:nth-child(10),
    .ValoracionTable th:nth-child(11),
    .ValoracionTable th:nth-child(12),
    .ValoracionTable th:nth-child(13),
    .ValoracionTable th:nth-child(14),
    .ValoracionTable th:nth-child(15),
    .ValoracionTable th:nth-child(16),
    .ValoracionTable th:nth-child(17) {
        width: 8% !important;
    }

    .tdColSpan strong {
        margin-left: 3rem;
    }

    </style>
`;