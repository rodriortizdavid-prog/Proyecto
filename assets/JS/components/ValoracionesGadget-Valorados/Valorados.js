import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './ValoradosTemplate.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import {
    Export2Documents
} from '../Export2Documents/Export2Documents.js?v=20260220_1';


export class ValoradosGadget extends HTMLElementBase {

    petSelected = null;

    get table() {
        return this.shadowRoot.getElementById('componentesValoradosTable');
    }

    get tHead() {
        return this.table.tHead;
    }
    
    get tbody() {
        return this.shadowRoot.getElementById('tbodyComponentesValorados');
    }

    get export2ExcelComponent() {
        return document.getElementById('Export2ExcelSlot');
    }

    get loadingOverlay() {
        return this.shadowRoot.getElementById('loadingOverlay');
    }


    constructor() {
        super();
        this.attachShadow({ mode: "open" });
        this.loadTemplate();
    }

    connectedCallback() {
    }

    disconnectedCallback() {
    }

    async _fillComponentesSheet(export2ExcelComponent, sheetName) {
        const templateColNames = export2ExcelComponent.getWorksheetRowValues(sheetName, 2);

        const thElements = Array.from(this.table.querySelectorAll('th[data-excel-column-name]'));
        const excelNameToDataKey = {};
        const excelNameToType = {};
        thElements.forEach(th => {
            const excelColName = th.getAttribute('data-excel-column-name');
            excelNameToDataKey[excelColName] = th.textContent.trim();
            excelNameToType[excelColName] = (th.getAttribute('type') || '').toLowerCase();
        });

        const data = this.tableManager.getDataVisibleFromTable();

        const numCompKey = excelNameToDataKey['NUM_COMPONENTES'];
        data.forEach(rowData => {
            const excelRow = templateColNames.slice(1).map((colName, idx) => {
                if (idx === 0) return this.petSelected?.idPeticion ?? '';
                if (!colName) return '';
                if (colName === 'VERSION') {
                    const ver = parseInt(this.petSelected?.version, 10);
                    return isNaN(ver) ? (this.petSelected?.version ?? '') : ver;
                }
                const dataKey = excelNameToDataKey[colName];
                if (dataKey === undefined) return '';
                let value = rowData[dataKey] ?? '';
                // UNID_SERVICIO = mismo valor que NUM_COMPONENTES
                if (colName === 'UNID_SERVICIO') {
                    value = numCompKey ? (rowData[numCompKey] ?? '') : '';
                }
                if ((excelNameToType[colName] === 'numeric' || colName === 'UNID_SERVICIO') && value !== '') {
                    const num = Number(String(value).replace(',', '.'));
                    return isNaN(num) ? value : num;
                }
                return value;
            });
            export2ExcelComponent.addRowToWorksheet(sheetName, excelRow);
        });

        thElements.forEach(th => {
            const type = (th.getAttribute('type') || '').toLowerCase();
            if (type !== 'date' && type !== 'numeric') return;
            const excelColName = th.getAttribute('data-excel-column-name');
            const colIdx = templateColNames.indexOf(excelColName);
            if (colIdx <= 0) return;
            if (type === 'date') {
                export2ExcelComponent.changeColumnType(sheetName, colIdx, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                export2ExcelComponent.changeColumnType(sheetName, colIdx, '#,##0.00');
            }
        });

        const versionColIdx = templateColNames.indexOf('VERSION');
        if (versionColIdx > 0) {
            export2ExcelComponent.changeColumnType(sheetName, versionColIdx, '#,##0');
        }
    }

    changeStatusLoading() {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage("Cargando componentes valorados de la petición seleccionada...");
    }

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
        this.tableManager.showStatusMessage("Seleccione una petición para ver sus componentes valorados.");
    }

    async loadData() {
        this.tableManager.showStatusMessage("Cargando datos...");
    }

    async loadDataTable(petSelected, componentesValorados) {   
        this.petSelected = petSelected;     
        this.tableManager.showStatusMessage("Cargando componentes valorados de: <strong>" + petSelected.idPeticion + "</strong>");
        
        if (componentesValorados.length === 0) {
            this.tableManager.showStatusMessage("No se encontraron componentes valorados para la petición seleccionada.");
            return;
        }
        
        const parseNum = v => { const s = String(v ?? ''); return s.includes(',') ? Number(s.replace(/\./g, '').replace(',', '.')) : Number(s); };
        const fmtNum = v => v != null && v !== '' && !isNaN(parseNum(v)) ? parseNum(v).toFixed(2).replace('.', ',') : '';

        this.tableManager.emptyTableBody();
        this.tableManager.renderTableBody(
          componentesValorados,
          (rowData) => componentTemplate.rowTemplate.stringFormat({
                APLICACION: rowData['Aplicación'] ?? '',
                MODULO: rowData['Módulo'] ?? '',
                TECNOLOGIA: rowData['Tecnología'] ?? '',
                TIPO_COMPONENTE: rowData['Tipo Componente'] ?? '',
                COMPLEJIDAD: rowData['Complejidad'] ?? '',
                NUM_COMPONENTES: fmtNum(rowData['Número Componentes']),
                TIPO_ACCION: rowData['Tipo Acción'] ?? '',
                COMPLEJIDAD_ACCION: rowData['Complejidad Acción'] ?? '',
                UNID_SERVICIO: fmtNum(rowData['Número Componentes']),
                OBSERVACIONES: rowData['Observaciones'] ?? '',
                PUNTOS_VALOR: fmtNum(rowData['Puntos Valor']),
          }),
          (rowData) => ({
            'data-Aplicación': `${rowData['Aplicación'] ?? ''}`,
            'data-Módulo': `${rowData['Módulo'] ?? ''}`,
            'data-Tecnología': `${rowData['Tecnología'] ?? ''}`,
            'data-Tipo-Componente': `${rowData['Tipo Componente'] ?? ''}`,
            'data-Complejidad': `${rowData['Complejidad'] ?? ''}`,
        })
      );      

        this.tableManager.setToolTip();

    }
}

customElements.define("valorados-component", ValoradosGadget); 