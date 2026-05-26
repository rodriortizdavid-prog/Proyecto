import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './forecastTemplate.js?v=20260220_1';
import {
    ForecastData
} from './forecastData.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';

export class ForeCast extends HTMLElement {

    dataManager = new ForecastData();
    $export2ExcelComponent = new Export2Excel();

    /** @type {NotyfService} */
    notyf = new NotyfService();

    get $forecastBTN() {
        return this.shadowRoot.getElementById('forecastBTN');
    }

    get $spinnerForecast() {
        return this.shadowRoot.getElementById('spinnerForecast');
    }

    get forecastText() {
        return this.shadowRoot.querySelector('.forecastText');
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    connectedCallback() {
        this.$forecastBTN.addEventListener('click', this.downloadForecast.bind(this));
    }

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;

        this.notyf = new NotyfService();
    }

    // Método helper para verificar si un valor es numérico
    isNumeric(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    }

    // Método helper para convertir fechas a objetos Date válidos para Excel
    parseExcelDate(dateValue) {
        if (!dateValue || dateValue === "null" || dateValue === "") {
            return null;
        }

        // Si ya es un objeto Date
        if (dateValue instanceof Date) {
            return dateValue;
        }

        // Si es un objeto con propiedad date
        if (typeof dateValue === 'object' && dateValue.date) {
            return new Date(dateValue.date);
        }

        // Si es una string con formato DD/MM/YYYY
        if (typeof dateValue === 'string' && dateValue.includes('/')) {
            const parts = dateValue.split('/');
            if (parts.length === 3) {
                // Crear fecha en formato YYYY-MM-DD para evitar problemas de zona horaria
                return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
            }
        }

        // Si es string ISO
        if (typeof dateValue === 'string') {
            return new Date(dateValue);
        }

        return null;
    }

    // Método para procesar el valor de las celdas
    processCellValue(cellValue, columnIndex) {
        if (cellValue === "" || cellValue === null || cellValue === undefined) {
            return "";
        }

        // Columnas de fecha: FECHA (0), FECHA INICIO (9), FECHA FIN (10)
        if (columnIndex === 0 || columnIndex === 9 || columnIndex === 10) {
            return this.parseExcelDate(cellValue);
        }

        // Si es numérico y no está vacío
        if (this.isNumeric(cellValue)) {
            return Number(cellValue);
        }

        return cellValue;
    }

    // Método para aplicar formato especial a columnas específicas
    applyColumnFormatting(cellValue, columnIndex) {
        // Columna L (índice 11) - agregar %
        if (columnIndex === 11) {
            return cellValue + '%';
        }

        // Columna M (índice 12) - formato porcentaje
        if (columnIndex === 12) {
            if (cellValue % 1 !== 0) {
                return (cellValue * 100).toFixed(2).replace('.', ',') + '%';
            } else {
                return cellValue * 100 + '%';
            }
        }

        return cellValue;
    }

    // Método para crear fórmulas de Excel
    createExcelFormulas(rowIndex, rowData) {
        const horasDias = 7.05;
        const formulas = {};

        // Columna P (índice 15) - HORAS TOTALES
        formulas[15] = {
            formula: `=(L${rowIndex}*O${rowIndex}*${horasDias}*--(N${rowIndex}))`,
            result: null
        };

        // Columna Q (índice 16) - PRECIO
        formulas[16] = {
            formula: `=(P${rowIndex}*E${rowIndex}*--(N${rowIndex}))`,
            result: null
        };

        // Columna R (índice 17) - DEDICACION FACTURABLES
        formulas[17] = {
            formula: `=(L${rowIndex}*--(N${rowIndex}))`,
            result: null
        };

        return formulas;
    }

    async downloadForecast() {
        this.forecastText.classList.add('d-none');
        this.$spinnerForecast.classList.remove('d-none');
        this.$spinnerForecast.style.display = 'inline-block';

        const json = await this.dataManager.getVisibilidadRolesMenus();

        if (json.code !== 200) {
            this.notyf.error('Error al obtener los datos para el Forecast.');
            this.$spinnerForecast.style.display = 'none';
            this.forecastText.classList.remove('d-none');
            return;
        }

        let data = json.data;

        if (typeof this.$export2ExcelComponent.reset === 'function') {
            this.$export2ExcelComponent.reset();
        }

        let headersForecast = ['FECHA', 'NOMBRE', 'EID', 'ROLE', 'TARIFA', 'ASIGNACION', 'EQUIPO', 'NEGOCIO',
            'RESPONSABLE EQUIPO', 'FECHA INICIO', 'FECHA FIN', 'DEDICACION', 'DEDICACION ASIGNACION', 'ASIGNACION REPARTO',
            'NUMERO DIAS', 'HORAS TOTALES', 'PRECIO', 'DEDICACION FACTURABLES'
        ];

        this.$export2ExcelComponent.addWorksheet('FORECAST');
        this.$export2ExcelComponent.addRowToWorksheet('FORECAST', headersForecast);

        // Procesar cada fila de datos
        data.forEach((rowData, rowIndex) => {
            const actualRowIndex = rowIndex + 2; // +2 porque Excel empieza en 1 y tenemos header
            
            if (typeof rowData === 'object') {
                const processedRow = [];
                const cellValues = Object.values(rowData);
                
                // Procesar cada celda normalmente (sin fórmulas aún)
                cellValues.forEach((cellValue, columnIndex) => {
                    let processedValue = this.processCellValue(cellValue, columnIndex);
                    
                    // Aplicar formato especial para columnas específicas
                    if (columnIndex === 11) { // Columna L (DEDICACION)
                        processedValue = processedValue + '%';
                    } else if (columnIndex === 12) { // Columna M (DEDICACION ASIGNACION)
                        if (processedValue % 1 !== 0) {
                            processedValue = (processedValue * 100).toFixed(2).replace('.', ',') + '%';
                        } else {
                            processedValue = processedValue * 100 + '%';
                        }
                    }
                    
                    processedRow.push(processedValue);
                });

                // Agregar columnas vacías para las fórmulas (P, Q, R)
                while (processedRow.length < 18) {
                    processedRow.push('');
                }

                // Agregar la fila al worksheet
                this.$export2ExcelComponent.addRowToWorksheet('FORECAST', processedRow);
            }
        });

        // Aplicar las fórmulas después de agregar todas las filas
        this.applyFormulasToWorksheet('FORECAST', data.length + 2);

        // Configurar tipo de columnas de fecha
        this.$export2ExcelComponent.changeColumnType('FORECAST', 'A', 'dd/mm/yyyy'); // FECHA
        this.$export2ExcelComponent.changeColumnType('FORECAST', 'J', 'dd/mm/yyyy'); // FECHA INICIO
        this.$export2ExcelComponent.changeColumnType('FORECAST', 'K', 'dd/mm/yyyy'); // FECHA FIN

        // Configurar ancho de columnas
        this.$export2ExcelComponent.setColumnWidth('FORECAST', 15);

        await this.$export2ExcelComponent.write('Informes - Forecast.xlsx');

        this.$spinnerForecast.style.display = 'none';
        this.forecastText.classList.remove('d-none');

        this.notyf.success('Descarga de Forecast completada con éxito.');
    }

    // Método para aplicar fórmulas al worksheet
    applyFormulasToWorksheet(worksheetName, totalRows) {
        const horasDias = 7.05;
        
        // Aplicar fórmulas desde la fila 2 hasta la última fila con datos
        for (let row = 2; row <= totalRows; row++) {
            // HORAS TOTALES (Columna P - índice 16)
            this.$export2ExcelComponent.addFormulaToCell(worksheetName, `P${row}`, 
                `=IFERROR(IF(L${row}="",0,L${row})*IF(O${row}="",0,O${row})*${horasDias}*IF(N${row}="",0,--(N${row})),0)`);
            
            // PRECIO (Columna Q - índice 17)
            this.$export2ExcelComponent.addFormulaToCell(worksheetName, `Q${row}`, 
                `=IFERROR(IF(P${row}="",0,P${row})*IF(E${row}="",0,E${row})*IF(N${row}="",0,--(N${row})),0)`);
            
            // DEDICACION FACTURABLES (Columna R - índice 18)
            this.$export2ExcelComponent.addFormulaToCell(worksheetName, `R${row}`, 
                `=IFERROR(IF(L${row}="",0,L${row})*IF(N${row}="",0,--(N${row})),0)`);
        }
    }

}

customElements.define("fore-cast-component", ForeCast);