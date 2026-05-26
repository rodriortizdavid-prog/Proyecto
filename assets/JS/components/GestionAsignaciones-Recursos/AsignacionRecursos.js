import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './AsignacionRecursosTemplate.js?v=20260220_1';
import {
    GestionAsignacionRecursosData
} from './AsignacionRecursosData.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    sleep
} from '../Utils.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';


export class AsignacionRecursos extends HTMLElement {

    dataManager = new GestionAsignacionRecursosData();

    /** @type {TableManager} */
    tableManager;

    /** @type {NotyfService} */
    notyf = new NotyfService();

    get table() {
        return this.shadowRoot.getElementById("tablaRecursos");
    }

    get tableBody() {
        return this.shadowRoot.getElementById("tablaRecursoTbody");
    }

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    connectedCallback() {

    }

    async loadTemplate() {

        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentStyle}
            ${componentTemplate.mainTemplate}
        `;

        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();

    }

    async showStatusMessage() {
        this.tableManager.showStatusMessage('Obteniendo recursos...');
    }


    async getDataRecursos() {
        const json = await this.dataManager.getRecursos('cargarRecursos');
        this.renderTable(json.data);
    }

    async renderTable(data) {

        const filas = [];

        if (!data || data.length === 0) {
            this.tableManager.showStatusMessage("No hay recursos disponibles.");
            return;
        }

        for (let i = 0; i < data.length; i++) {
            const recurso = data[i];

            const rowHtml = componentTemplate.rowTemplate.stringFormat({
                equipo: recurso.EQU_DESC ?? '',
                celula: recurso.CEL_DESC ?? '',
                eid: recurso.RECUR_DESC ?? '',
                porcentaje: recurso.CELREC_PORCENTAJE ?? '',
                fecha_inicio: recurso.CELREC_DESDE ? moment(recurso.CELREC_DESDE.date).format("DD/MM/YYYY") : '',
                fecha_final: recurso.CELREC_HASTA ? moment(recurso.CELREC_HASTA.date).format("DD/MM/YYYY") : ''
            });

            const template = document.createElement('template');
            template.innerHTML = rowHtml;
            const tr = template.content.firstElementChild;

            filas.push(tr.outerHTML);
        }

        // Asignar todas las filas al tbody PRIMERO
        this.tableBody.innerHTML = filas.join('');

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this), 1);

    }

    clickRow(tr) {
    
    }

    AplicarBusqueda(searchTerm) {
        this.tableManager.filterBy(searchTerm);
    }

    ComprobarRecurso() {
        this.tableBody.querySelectorAll('tr').forEach(tr => {
            tr.style.display = 'table-row';
        });
    }

    ocultarRecursos() {
        this.tableBody.querySelectorAll('tr').forEach(tr => {
            tr.style.display = 'd-none';
        });
    }

    getRecursosDataVisibleFromTable() {
        return this.tableManager.getDataVisibleFromTable();
    }

    ordenarGrupoCelulaRecursos(equipo) {
        this.tableManager.resetSortFilter(1);
        this.tableBody.querySelectorAll('tr').forEach(tr => {
            // Verificar que la fila tenga suficientes columnas antes de acceder
            if (tr.children && tr.children.length > 1 && tr.children[1]) {
                let grupo = tr.children[1].textContent;
                if (grupo.trim() === equipo.trim()) {
                    tr.style.display = "table-row";
                } else {
                    tr.style.display = "none";
                }
            } else {
                // Si la fila no tiene la estructura esperada, ocultarla por defecto
                tr.style.display = "none";
            }
        });

        // Si no hay filas visibles, mostrar un mensaje
        const filasVisibles = Array.from(this.tableBody.querySelectorAll('tr')).filter(tr => tr.style.display === "table-row");
        if (filasVisibles.length === 0) {
            this.tableManager.showStatusMessage("No hay recursos disponibles para esta célula.");
        }
    }

    vaciarRecursos() {
        this.tableManager.emptyTableBody();
    }

    getRecursosDataVisibleFromTable() {
        return this.tableManager.getDataVisibleFromTable();
    }

    getHeadersForExcel() {
        const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        return headerCells.map(th => th.innerText.trim());
    }

    getColumnTypesForExcel() {
    const headerRow = this.table.tHead.rows[this.table.tHead.rows.length - 1];
    const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');    
    // Detectar tipos de columna desde el atributo "type" de cada <th>
    return headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());
}

}

customElements.define("asignacion-recursos-component", AsignacionRecursos);