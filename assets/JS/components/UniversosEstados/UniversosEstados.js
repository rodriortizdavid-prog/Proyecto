import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './UniversosEstadosTemplate.js?v=20260220_1';
import {
    UniversosData
} from './UniversosEstadosData.js?v=20260220_1';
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

export class UniversosEstados extends HTMLElement {

    dataManager = new UniversosData();
    $export2ExcelComponent = new Export2Excel();

    /** @type {NotyfService} */
    notyf = new NotyfService();


    get $estadoBTN() {
        return this.shadowRoot.getElementById('estadoBTN');
    }

    get $previsionBTN() {
        return this.shadowRoot.getElementById('previsionBTN');
    }

    get $spinnerEstado() {
        return this.shadowRoot.getElementById('spinnerEstado');
    }

    get $spinnerPrevisionEntrega() {
        return this.shadowRoot.getElementById('spinnerPrevisionEntrega');
    }

    get textEstadoBTN() {
        return this.shadowRoot.querySelector('.textEstado');
    }

    get textPrevisionBTN() {
        return this.shadowRoot.querySelector('.textPrevision');
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    connectedCallback() {
        this.$estadoBTN.addEventListener('click', this.downloadEstadoANS.bind(this));
        this.$previsionBTN.addEventListener('click', this.downloadPrevisionEntrega.bind(this));
    }


    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.componentStyle}
        `;

    this.notyf = new NotyfService();

    }

    // Agregar método helper para convertir fechas a objetos Date válidos para Excel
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

    async downloadEstadoANS() {

        this.textEstadoBTN.classList.add('d-none');
        this.$spinnerEstado.classList.remove('d-none');
        this.$spinnerEstado.style.display = 'inline-block';

        const json = await this.dataManager.getVisibilidadRolesMenus();

        if(json.code !== 200){
            this.notyf.error('Error al obtener los datos para la Previsión de Entregas.');
            this.$spinnerPrevisionEntrega.style.display = 'none';
            this.textPrevisionBTN.classList.remove('d-none');
            return;
        }

        let data = json.data;

        if (typeof this.$export2ExcelComponent.reset === 'function') {
            this.$export2ExcelComponent.reset();
        }

        let headersANS = ['Servicio', 'Codigo', 'Titulo', 'Nivel Agrupacion', 'Tipo Actividad', 'Estado Actual', 'Entrega Valoración y DEF planificada', 'Entrega Val. y DEF Real', 'Fecha Entrega TE Gadget', 'FEC ENT. IBD REAL', 'RESPONSABLE FINAL', 'RLS'];

        this.$export2ExcelComponent.addWorksheet('ESTADO ANS');
        this.$export2ExcelComponent.addRowToWorksheet('ESTADO ANS', headersANS);

        data.forEach(estado => {
            let row = [
                estado['SERVICIO'],
                estado['CODIGO'],
                estado['TITULO'],
                estado['NIVEL_AGRUPACION'],
                estado['TIPO_ACTIVIDAD'],
                estado['ESTADO_ACTUAL'],
                this.parseExcelDate(estado['FEC_ENT_FUNC_PLANIF']),
                this.parseExcelDate(estado['FEC_ENT_FUNC_REAL']),
                this.parseExcelDate(estado['FEC_ENTREGA_TE']),
                this.parseExcelDate(estado['FEC_ENT_IBERD_REAL']),
                estado['RESPONSABLE_FINAL'],
                estado['RESP3']
            ];
            this.$export2ExcelComponent.addRowToWorksheet('ESTADO ANS', row);
        });

        this.$export2ExcelComponent.changeColumnType('ESTADO ANS', 7, 'dd/mm/yyyy');
        this.$export2ExcelComponent.changeColumnType('ESTADO ANS', 8, 'dd/mm/yyyy');
        this.$export2ExcelComponent.changeColumnType('ESTADO ANS', 9, 'dd/mm/yyyy');
        this.$export2ExcelComponent.changeColumnType('ESTADO ANS', 10, 'dd/mm/yyyy');

        await this.$export2ExcelComponent.write('Estados ANS.xlsx');

        this.$spinnerEstado.style.display = 'none';
        this.textEstadoBTN.classList.remove('d-none');

        this.notyf.success('Descarga de Estados ANS completada con éxito.');
    }


    async downloadPrevisionEntrega() {

        this.textPrevisionBTN.classList.add('d-none');
        this.$spinnerPrevisionEntrega.classList.remove('d-none');
        this.$spinnerPrevisionEntrega.style.display = 'inline-block';

        const json = await this.dataManager.getVisibilidadRolesVentanas();

        if(json.code !== 200){
            this.notyf.error('Error al obtener los datos para la Previsión de Entregas.');
            this.$spinnerPrevisionEntrega.style.display = 'none';
            this.textPrevisionBTN.classList.remove('d-none');
            return;
        }

        const data = json.data;

        // Separa los datos por estado
        const categorias = {
            'KPI_PZ02': data.KPI_PZ02 || [],
            'ANS_DW01': data.ANS_DW01 || [],
            'ANS_RS01': data.ANS_RS01 || [],
            'ANS_AGILE': data.ANS_AGILE || [],
            'ANS_CW02': data.ANS_CW02 || [],
            'ANS_DC04': data.ANS_DC04 || [],
            'ANS_DC08': data.ANS_DC08 || []
        };

        // Reset del componente Export2Excel
        if (typeof this.$export2ExcelComponent.reset === 'function') {
            this.$export2ExcelComponent.reset();
        }

        // Crear hojas de trabajo para cada categoría
        Object.keys(categorias).forEach(categoria => {
            this.$export2ExcelComponent.addWorksheet(categoria);

            // Define las columnas base
            let headers = ['Codigo', 'Servicio', 'Nivel Agrupacion', 'Tipo Actividad', 'Estado Actual'];

            // Agrega columnas específicas según la categoría
            if (categoria === 'ANS_CW02') {
                headers.push('Entrega IBD a pruebas Planif.', 'Entrega IBD Real');
            } else if (categoria === 'KPI_PZ02') {
                headers.push('Entrega Valoracion y DEF planificada.', 'Entrega VAL y DEF Real');
            } else {
                headers.push('Fecha Entrega TE Gadget', 'Entrega IBD Real');
            }

            // Agrega las columnas restantes
            headers.push('Responsable Petición', 'RLS', 'Titulo');

            // Agrega la fila de encabezados
            this.$export2ExcelComponent.addRowToWorksheet(categoria, headers);

            // Agrega los datos
            categorias[categoria].forEach(item => {
                let row = [
                    item['CODIGO'],
                    item['SERVICIO'],
                    item['NIVEL_AGRUPACION'],
                    item['TIPO_ACTIVIDAD'],
                    item['ESTADO_ACTUAL']
                ];

                // Agrega las fechas específicas según la categoría
                if (categoria === 'ANS_CW02') {
                    row.push(
                        this.parseExcelDate(item['FEC_ENT_IBERD_PLANIF']),
                        this.parseExcelDate(item['FEC_ENT_IBERD_REAL'])
                    );
                } else if (categoria === 'KPI_PZ02') {
                    row.push(
                        this.parseExcelDate(item['FEC_ENT_FUNC_PLANIF']),
                        this.parseExcelDate(item['FEC_ENT_FUNC_REAL'])
                    );
                } else {
                    row.push(
                        this.parseExcelDate(item['FEC_ENTREGA_TE']),
                        this.parseExcelDate(item['FEC_ENT_IBERD_REAL'])
                    );
                }

                // Agrega las columnas restantes
                row.push(
                    item['RESPONSABLE_FINAL'],
                    item['RLS'],
                    item['TITULO']
                );

                this.$export2ExcelComponent.addRowToWorksheet(categoria, row);
            });

            // Aplica formato de fecha a las columnas correspondientes
            if (categoria === 'ANS_CW02') {
                this.$export2ExcelComponent.changeColumnType(categoria, 6, 'dd/mm/yyyy'); // FEC_ENT_IBERD_PLANIF
                this.$export2ExcelComponent.changeColumnType(categoria, 7, 'dd/mm/yyyy'); // FEC_ENT_IBERD_REAL
            } else if (categoria === 'KPI_PZ02') {
                this.$export2ExcelComponent.changeColumnType(categoria, 6, 'dd/mm/yyyy'); // FEC_ENT_FUNC_PLANIF
                this.$export2ExcelComponent.changeColumnType(categoria, 7, 'dd/mm/yyyy'); // FEC_ENT_FUNC_REAL
            } else {
                this.$export2ExcelComponent.changeColumnType(categoria, 6, 'dd/mm/yyyy'); // FEC_ENTREGA_TE
                this.$export2ExcelComponent.changeColumnType(categoria, 7, 'dd/mm/yyyy'); // FEC_ENT_IBERD_REAL
            }
        });

        // Descarga el archivo Excel
        await this.$export2ExcelComponent.write('Prevision de Entregas.xlsx');

        this.$spinnerPrevisionEntrega.style.display = 'none';
        this.textPrevisionBTN.classList.remove('d-none');

        this.notyf.success('Descarga de Previsión de Entregas completada con éxito.');
    }

}

customElements.define("universos-estados", UniversosEstados);