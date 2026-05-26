import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './EquiposTemplate.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import {
    Export2Documents
} from '../Export2Documents/Export2Documents.js?v=20260220_1';


export class EquiposGadget extends HTMLElementBase {

    petSelected = null;

    get table() {
        return this.shadowRoot.getElementById('equiposTable');
    }

    get tbody() {
        return this.shadowRoot.getElementById('tbodyEquipos');
    }

    get export2ExcelComponent() {
        return document.getElementById('Export2ExcelSlot');
    }

    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
    }

    connectedCallback() {}

    disconnectedCallback() {}

    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.mainTemplate}
            ${componentTemplate.defaultStyle}
        `;

        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();
        this.loadData();
    }

    async dataLoaded() {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage("Seleccione una petición para ver el equipo.");
    }

    async loadData() {
        this.tableManager.showStatusMessage("Cargando datos...");
    }

    async _receiveExportToExcelEvent() {
        const sheetName = await this.export2ExcelComponent.loadFromTemplate(
            '../assets/Templates/GADGET - Carga Equipo.xlsx'
        );

        const templateColNames = this.export2ExcelComponent.getWorksheetRowValues(sheetName, 2);

        const thElements = Array.from(this.table.querySelectorAll('th[data-excel-column-name]'));
        const excelNameToDataKey = {};
        const excelNameToType = {};
        thElements.forEach(th => {
            const excelColName = th.getAttribute('data-excel-column-name');
            excelNameToDataKey[excelColName] = th.textContent.trim();
            excelNameToType[excelColName] = (th.getAttribute('type') || '').toLowerCase();
        });

        const data = this.tableManager.getDataVisibleFromTable();

        data.forEach(rowData => {
            const excelRow = templateColNames.slice(1).map((colName, idx) => {
                if (colName === 'ID_PETICION') return this.petSelected?.idPeticion ?? '';
                if (!colName) return '';
                const dataKey = excelNameToDataKey[colName];
                if (dataKey === undefined) return '';
                const value = rowData[dataKey] ?? '';
                if (excelNameToType[colName] === 'numeric' && value !== '') {
                    const num = Number(String(value).replace(',', '.'));
                    return isNaN(num) ? value : num;
                }
                return value;
            });
            this.export2ExcelComponent.addRowToWorksheet(sheetName, excelRow);
        });

        thElements.forEach(th => {
            const type = (th.getAttribute('type') || '').toLowerCase();
            if (type !== 'date' && type !== 'numeric') return;
            const excelColName = th.getAttribute('data-excel-column-name');
            const colIdx = templateColNames.indexOf(excelColName);
            if (colIdx <= 0) return;
            if (type === 'date') {
                this.export2ExcelComponent.changeColumnType(sheetName, colIdx, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.export2ExcelComponent.changeColumnType(sheetName, colIdx, '#,##0.00');
            }
        });

        await this.export2ExcelComponent.write('GADGET - Carga Equipo.xlsx');
    }

    changeStatusLoading() {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage("Cargando equipos de la petición seleccionada...");
    }

    async loadDataTable(petSelected, equiposData) {
        this.petSelected = petSelected;
        this.tableManager.emptyTableBody();

        if (!equiposData || equiposData.length === 0) {
            this.tableManager.showStatusMessage("No se encontraron datos de equipo para la petición seleccionada.");
            return;
        }

        this.tableManager.renderTableBody(
            equiposData,
            (rowData) => componentTemplate.rowTemplate.stringFormat({
                PROVEEDOR: rowData['Proveedor'] ?? '',
                NOMBRE_PERFIL: rowData['Nombre del Perfil'] ?? '',
                METODOLOGIA: rowData['Metodología'] ?? '',
                TIPO_PERFIL: rowData['Tipo Perfil'] ?? '',
                COMPONENTE_VALORADO: rowData['Componente Valorado'] ?? '',
                PORCENTAJE_ASIGNACION: rowData['Porcentaje de Asignación'] != null && rowData['Porcentaje de Asignación'] !== '' ? Number(String(rowData['Porcentaje de Asignación']).replace(',', '.')).toFixed(2).replace('.', ',') : '',
                COSTE: rowData['Coste'] != null && rowData['Coste'] !== '' ? Number(String(rowData['Coste']).replace(',', '.')).toFixed(2).replace('.', ',') : '',
                HORAS: rowData['Horas'] != null && rowData['Horas'] !== '' ? Number(String(rowData['Horas']).replace(',', '.')).toFixed(2).replace('.', ',') : '',
                ID_USUARIO: rowData['Id de usuario'] ?? ''
            }),
            () => ({})
        );

        this.tableManager.setToolTip();

    }
}

customElements.define("equipos-component", EquiposGadget);
