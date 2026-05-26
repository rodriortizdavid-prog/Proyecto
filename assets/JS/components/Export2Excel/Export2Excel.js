import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './Export2ExcelTemplate.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';

export class Export2Excel extends HTMLElement {

    #workbook;
    #worksheet;
    #unlockTimeoutPassed = false;
    #downloadFinished = false;
    inicioTimeout = 0;
    finTimeout = 0;

    get $buttonDescargaExcel() {
        return this.shadowRoot.getElementById("buttonDescargaExcel")
    }

    get $excelIcon() {
        return this.shadowRoot.getElementById("excelIcon")
    }

    get $spinnerIcon() {
        return this.shadowRoot.getElementById("spinnerIcon")
    }

    get $excelText() {
        return this.shadowRoot.querySelector(".excel-text")
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.render();
    }

    connectedCallback() {
        this.$buttonDescargaExcel.addEventListener('click', this._clickedButtonExport.bind(this));
    }

    _clickedButtonExport(e) {
        this.#unlockTimeoutPassed = false;
        this.#downloadFinished = false;

        this.$buttonDescargaExcel.disabled = true;
        this.$buttonDescargaExcel.classList.add("disabledExcel");
        this.$excelIcon.style.display = "none";
        this.$spinnerIcon.style.display = "block";


        this.inicioTimeout = performance.now();

        const event = new CustomEvent('export-to-excel', {
            detail: "",
            bubbles: true,
            composed: false,
        });
        document.dispatchEvent(event);
    }

    _enableButton() {
        this.$buttonDescargaExcel.disabled = false;
        this.$buttonDescargaExcel.classList.remove("disabledExcel");
        this.$excelIcon.style.display = "block";
        this.$spinnerIcon.style.display = "none";
    }


    render() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;
        // Asegurar que el spinner esté oculto al inicio
        this.$spinnerIcon.style.display = "none";
    }

    initWorkbook(hoja) {
        this.#workbook = new ExcelJS.Workbook();
        this.#worksheet = null;
    }

    changeColumnType(nombreHoja, columna, tipo) {
        const ws = this.#workbook.getWorksheet(nombreHoja);
        if (ws) {
            ws.getColumn(columna).numFmt = tipo;
        }
    }

    // Añade una hoja nueva
    addWorksheet(nombreHoja) {
        if (!this.#workbook) this.initWorkbook();
        if (!this.#workbook.getWorksheet(nombreHoja)) {
            this.#workbook.addWorksheet(nombreHoja);
        }
    }

    // Añade una fila a la hoja indicada
    addRowToWorksheet(nombreHoja, fila) {
        const ws = this.#workbook.getWorksheet(nombreHoja);
        if (ws) {
            ws.addRow(fila);
        }
    }

    createExcelRows(page, headers, data, columnTypes) {
        for (let i = 0; i < data.length; i++) {
            const consulta = data[i];
            const rowData = headers.map((header, idx) => {
                const value = consulta[header];
                if (columnTypes[idx] === 'numeric' && value != null && value !== '') {
                    const numValue = Number(String(value).replace(',', '.'));
                    return numValue;
                }
                // Convertir strings de fecha a objetos Date reales para Excel
                if (columnTypes[idx] === 'date') {
                    if (value != null && value !== '') {
                        let dateStr = value;

                        // Si viene como objeto PHP serializado {date, timezone_type, timezone}
                        if (typeof value === 'object' && value.date) {
                            dateStr = value.date;
                        }

                        const str = String(dateStr).trim();

                        // Formato DD/MM/YYYY
                        const partsSlash = str.split('/');
                        if (partsSlash.length === 3) {
                            const [day, month, year] = partsSlash.map(Number);
                            return new Date(year, month - 1, day, 12, 0, 0);
                        }

                        // Formato YYYY-MM-DD o YYYY-MM-DD HH:mm:ss.uuuuuu
                        const matchISO = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
                        if (matchISO) {
                            const [, year, month, day] = matchISO.map(Number);
                            return new Date(year, month - 1, day, 12, 0, 0);
                        }
                    }
                    return '';
                }
                return value ?? '';
            });
            this.addRowToWorksheet(page, rowData);
        }
    }

    async write(file) {
        await sleep(2500);
        this.#workbook.xlsx.writeBuffer().then(async data => {
            var blob = new Blob([data], {
                type: "application/octet-stream"
            });
            saveAs(blob, file);
            this.finTimeout = performance.now();
            const tiempo = this.finTimeout - this.inicioTimeout;

            // Si no han pasado 5 segundos desde el inicio del timeout, espera el tiempo restante
            const tiempoMinimo = 5000;
            if (tiempo < tiempoMinimo) {
                await sleep(tiempoMinimo - tiempo);
            }

            this._enableButton();
        });
    }

    reset() {
        this.#workbook = new ExcelJS.Workbook();
        this.#worksheet = null;
    }

    async loadFromTemplate(url) {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        this.#workbook = new ExcelJS.Workbook();
        await this.#workbook.xlsx.load(arrayBuffer);
        return this.#workbook.worksheets[0]?.name ?? null;
    }

    getWorksheetRowValues(sheetName, rowNumber) {
        const ws = this.#workbook.getWorksheet(sheetName);
        if (!ws) return [];
        return ws.getRow(rowNumber).values; // 1-indexed: index 0 = undefined, index 1 = col A
    }

    getWorksheetNames() {
        return this.#workbook?.worksheets.map(ws => ws.name) ?? [];
    }


    // Método para establecer ancho de columnas
    setColumnWidth(nombreHoja, width) {
        const ws = this.#workbook.getWorksheet(nombreHoja);
        if (ws) {
            ws.columns.forEach(column => {
                column.width = width;
            });
        }
    }

    // Método para agregar fórmulas a celdas específicas
    addFormulaToCell(nombreHoja, cellAddress, formula) {
        const ws = this.#workbook.getWorksheet(nombreHoja);
        if (ws) {
            ws.getCell(cellAddress).value = {
                formula: formula,
                result: null
            };
        }
    }


}

customElements.define("export-to-excel", Export2Excel);