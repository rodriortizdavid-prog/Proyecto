import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './revisionRetenesTemplate.js?v=20260220_1';
import {
    revisionRetenesData
} from './revisionRetenesData.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    log
} from '../Logger.js?v=20260220_1';
import {
    SearchFilter
} from '../SearchFilter/SearchFilter.js?v=20260220_1';


export class RevisionRetenes extends HTMLElement {

    dataManager = new revisionRetenesData();

    /** @type {SearchFilter} */
    get $searchFilterComponent() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }

    get table() {
        return this.shadowRoot.getElementById('tablaRevisionDisponibilidades');
    }

    get tableBody() {
        return this.shadowRoot.getElementById('tbodyDisponibilidades');
    }

    get btnRevisar() {
        return this.shadowRoot.getElementById('btnRevisar');
    }

    get periodo() {
        return this.shadowRoot.getElementById('periodo');
    }

    constructor() {
        super();
        this.attachShadow({
            mode: 'open'
        });
        this.loadTemplate();
    }

    async connectedCallback() {
        this.btnRevisar.addEventListener('click', () => this.getData());
        document.addEventListener('search-filter-keyup', this._filterTable.bind(this));
    }

    //#region FILTER TABLE
    _filterTable(event) {
        const filterText = event.detail;
        this.tableManager.deselectSelectedRow();
        this.tableManager.filterBy(filterText);
    }

    //#region LOAD TEMPLATE
    loadTemplate() {
        this.shadowRoot.innerHTML = `
            ${defaultTemplate.defaultStyle}
            ${componentTemplate.componentTemplate}
            ${componentTemplate.componentStyles}
        `;

        this.tableManager = new TableManager(this.table);
        this.notyf = new NotyfService();

        this.getData();
    }

    //#region GET DATA
    async getData() {
        this.tableManager.emptyTableBody();
        this.tableManager.showStatusMessage('Cargando datos...');

        try {
            const json = await this.dataManager.getRevision();
            console.log("🚀 ~ RevisionRetenes ~ getData ~ json:", json)
            this.renderTable(json.data);
        } catch (error) {
            this.tableManager.emptyTableBody();
            this.tableManager.showStatusMessage('Error al cargar los datos');
            console.error('Error:', error);
        }
    }

    //#region RENDER TABLE
    renderTable(data) {

        this.tableManager.emptyTableBody();
        if (data === 3) {
            this.tableManager.showStatusMessage('El periodo de Revisión de Retenes esta cerrado. No se pueden revisar retenes.');
            return;
        }

        if (data.length === 0) {
            this.tableManager.showStatusMessage('No hay datos disponibles');
            return;
        }

        let date = new Date();
        let month = date.toLocaleString('es-ES', { month: 'long' });
        this.periodo.innerHTML = 'Periodo: ' + month.toUpperCase();

        // Separamos los datos de ALMA y REGISTRO
        let datosAlma = data.filter(dato => dato.ORIGEN == 'ALMA');
        let datosRegistro = data.filter(dato => dato.ORIGEN == 'RETEN');
        // Ordenamos los datos por fecha
        data.sort((a, b) => {
            return new Date(a.FECHA.date) - new Date(b.FECHA.date);
        });

        // Usamos un Set para almacenar claves únicas
        let uniqueRows = new Set();
        data.forEach(dato => {
            // Cogemos el nombre y la fecha
            let nombre = dato.RECURSO;
            let fecha = new Date(dato.FECHA.date).toISOString();

            // Creamos una clave única para cada fila
            let rowKey = `${nombre}-${fecha}`;
            // Verificamos si esta clave ya ha sido agregada
            if (uniqueRows.has(rowKey)) {
                return; // Si ya existe, salta a la siguiente iteración
            }
            // Si no existe, agregamos la clave al Set
            uniqueRows.add(rowKey);
            // Cogemos el dato de registro
            let registro = datosRegistro.find(datoRegistro =>
                datoRegistro.RECURSO == nombre &&
                new Date(datoRegistro.FECHA.date).toISOString() == fecha);
            // Cogemos el dato de alma
            let alma = datosAlma.find(datoAlma =>
                datoAlma.RECURSO == nombre &&
                new Date(datoAlma.FECHA.date).toISOString() == fecha);
            // Formateamos la fecha
            let fechaReten = dato.FECHA.date.split(" ")[0];
            fechaReten = fechaReten.split("-").reverse().join("/");
            // Código de disponibilidad
            let codigoDisponibilidad = registro ? registro.CODIGO_DISPONIBILIDAD : '';
            // Añadimos un cero a la izquierda si la longitud es 3
            if (alma && alma.HORAS_ACTUACION && alma.HORAS_ACTUACION.length == 3) {
                alma.HORAS_ACTUACION = '0' + alma.HORAS_ACTUACION;
            }
            // Añadimos un cero a la izquierda si la longitud es 3
            if (registro && registro.HORAS_ACTUACION && registro.HORAS_ACTUACION.length == 3) {
                registro.HORAS_ACTUACION = '0' + registro.HORAS_ACTUACION;
            }

            // Renderizamos la fila
            let datosRevision = this.renderTemplateRevision(alma, registro, fechaReten, codigoDisponibilidad);
            let rowHTML = document.createElement('tr');
            rowHTML.innerHTML = componentTemplate.rowTemplate.stringFormat({
                recurso: nombre,
                eid: dato.EID,
                datosRevision: datosRevision
            });
            // Añadimos la fila a la tabla
            this.tableBody.appendChild(rowHTML);
        });

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));
    }
    //#region CLICK ROW
    clickRow(rowElement) {

    }

    //#region RENDER TEMPLATES REVISION
    renderTemplateRevision(alma, registro, fechaReten, codigoDisponibilidad) {
        return componentTemplate.templateRevision.stringFormat({
            fechaReten: alma ? fechaReten : '',
            codigoActuacion: alma ? alma.CODIGO_ACTUACION : '',
            horasActuacion: alma ? alma.HORAS_ACTUACION : '',
            fechaRegistro: registro ? fechaReten : '',
            codigoActuacionRegistro: registro ? registro.CODIGO_ACTUACION : '',
            horasRegistro: registro ? registro.HORAS_ACTUACION : '',
            codigoDisponibilidad: codigoDisponibilidad
        });
    }

}

customElements.define("revision-retenes", RevisionRetenes);