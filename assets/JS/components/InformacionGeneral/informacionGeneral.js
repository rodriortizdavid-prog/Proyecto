// 2025-12-05

import * as defaultTemplate from '../DefaultTemplate.js?v=20260220_1';
import * as componentTemplate from './informacionGeneralTemplate.js?v=20260220_1';
import {
    InformacionGeneralData
} from './informacionGeneralData.js?v=20260220_1';
import {
    ModalBajas
} from '../informacionGeneral-ModalBajas/modalBajas.js?v=20260220_1';
import {
    DetallesRecurso
} from '../InformacionGeneral-DetallesRecurso/detallesRecurso.js?v=20260220_1';
import {
    TableManager
} from '../TableManager.js?v=20260220_1';
import {
    SearchFilter
} from '../SearchFilter/SearchFilter.js?v=20260220_1';
import '../Utils.js?v=20260220_1';
import {
    HTMLElementBase
} from '../HTMLElementBase.js?v=20260220_1';
import {
    Export2Excel
} from '../Export2Excel/Export2Excel.js?v=20260220_1';
import {
    NotyfService
} from '../notyfService.js?v=20260220_1';

export class InformacionGeneral extends HTMLElementBase {

    dataManager = new InformacionGeneralData();
    componentType;
    PermisosVisibilidad;

    /**
     *@type {Export2Excel}
     */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    /**
     * @type {MySelect}
     */
    get $selectComponent() {
        return this.shadowRoot.querySelector('slot[name="selectComponent"]').assignedElements()[0];
    }

    /** @type {TableManager} */
    tableManager;

    // #region Getters for child components
    /**
     *@type {ModalBajas}
     */
    get $modalBajasComponent() {
        return this.shadowRoot.querySelector('slot[name="modalBajasComponent"]').assignedElements()[0];
    }

    /**
     *@type {DetallesRecurso}
     */
    get $detallesRecursoComponent() {
        return this.shadowRoot.querySelector('slot[name="detallesRecursoComponent"]').assignedElements()[0];
    }

    /** @type {SearchFilter} */
    get $searchFilterComponent() {
        return this.shadowRoot.querySelector('slot[name="searchComponent"]').assignedElements()[0];
    }

    /**
     *@type {Export2Excel}
     */
    get $export2ExcelComponent() {
        return document.getElementById("Export2ExcelSlot");
    }

    get $table() {
        return this.shadowRoot.getElementById("tablaDinamica");
    }

    get $tableHeaders() {
        return this.shadowRoot.querySelectorAll("#tablaDinamica thead th");
    }

    get $tableBody() {
        return this.shadowRoot.getElementById("myTable");
    }

    get VinfoRecursos1() {
        return this.shadowRoot.getElementById("VinfoRecursos1");
    }

    // #endregion

    // #region HTMLElement

    constructor() {
        super();

        this.attachShadow({
            mode: "open"
        });
        this.loadTemplate();
    }

    connectedCallback() {
        // Inicializar el TableManager después de que el componente esté conectado
        this.initializeComponents();
        this.loadData();

        document.addEventListener('cambioVista', this._cambioModo.bind(this));
        document.addEventListener('search-filter-keyup', this._filterTable.bind(this));
        document.addEventListener('export-to-excel', this._receiveExportToExcelEvent.bind(this));

    }
    //#region CAMBIO MODO
    _cambioModo(event) {
        this.componentType = event.detail.data;
        this.$searchFilterComponent.clearSearchs();
        this.loadData();
    }
    //#region FILTER TABLE
    _filterTable(event) {
        const filterText = event.detail;
        this.$detallesRecursoComponent.resetComponent();
        this.tableManager.deselectSelectedRow();
        this.tableManager.filterBy(filterText);
    }

    //#region EXPORT TO EXCEL
    async _receiveExportToExcelEvent(e) {
        const dataRecursos = this.tableManager.getDataVisibleFromTable();

        const CODES = dataRecursos.map(item => item.codigorecurso);
        let dataCelPerf = await this.$detallesRecursoComponent.getDataVisibleFromTable(CODES);

        let dataPerfiles = dataCelPerf.PERFILES;
        let dataCelulas = dataCelPerf.CELULAS;

        if (this.$export2ExcelComponent.initWorkbook) {
            this.$export2ExcelComponent.initWorkbook();
        }

        let page = 'Informacion General';
        this.$export2ExcelComponent.addWorksheet(page);
        const headerRow = this.$table.tHead.rows[this.$table.tHead.rows.length - 1];
        const headerCells = Array.from(headerRow.cells).filter(th => th.getAttribute('notExcel') !== 'true');
        const headers = headerCells.map(th => th.innerText.trim());

        // Detectar tipos de columna desde el atributo "type" de cada <th>
        const columnTypes = headerCells.map(th => (th.getAttribute('type') || '').toLowerCase());

        this.$export2ExcelComponent.addRowToWorksheet(page, headers);
        this.$export2ExcelComponent.createExcelRows(page, headers, dataRecursos, columnTypes);
       
        columnTypes.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, '#,##0.00');
            }
        });

        // Coger los headers y tipos de las tablas de detalles para Celulas y Perfiles
        let detallesHeadersTypes = this.$detallesRecursoComponent.getTableHeadersWithType();
        const header$TypeCelula = detallesHeadersTypes.CELULAS;
        const header$TypePerfil = detallesHeadersTypes.PERFILES;
        page = 'Celulas';
        this.$export2ExcelComponent.addWorksheet(page);
        
        const headersCelula = header$TypeCelula.headers;
        const columnTypesCelula = header$TypeCelula.columnTypes;
        
        this.$export2ExcelComponent.addRowToWorksheet(page, headersCelula);
        this.$export2ExcelComponent.createExcelRows(page, headersCelula, dataCelulas, columnTypesCelula);

        columnTypesCelula.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, '#,##0.00');
            }
        });


        // Añadir hoja de Perfiles
        page = 'Perfiles';
        this.$export2ExcelComponent.addWorksheet(page);
        const perfilHeaders = header$TypePerfil.headers;
        const columnTypesPerfil = header$TypePerfil.columnTypes;

        this.$export2ExcelComponent.addRowToWorksheet(page, perfilHeaders);
        this.$export2ExcelComponent.createExcelRows(page, perfilHeaders, dataPerfiles, columnTypesPerfil);

        columnTypesPerfil.forEach((type, idx) => {
            if (type === 'date') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, 'dd/mm/yyyy');
            } else if (type === 'numeric') {
                this.$export2ExcelComponent.changeColumnType(page, idx + 1, '#,##0.00');
            }
        });

        this.$export2ExcelComponent.write("Informacion_General/" + this.componentType + ".xlsx");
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

    // #endregion

    // #region Private Methods
    getPermisosVisibilidad() {
        // Generated by GitHub Copilot
        // Recuperar permisos de visibilidad desde localStorage de forma segura
        try {
            const permisos = localStorage.getItem('permisosVisibilidad');
            this.PermisosVisibilidad = permisos ? JSON.parse(permisos) : null;
        } catch (e) {
            this.PermisosVisibilidad = null;
        }
    }

    //#region TEMPLATE Y FECHA
    loadTemplate() {
        this.getPermisosVisibilidad();
        this.shadowRoot.innerHTML = `
        ${defaultTemplate.defaultStyle}
        ${componentTemplate.componentStyle}
        ${componentTemplate.mainTemplate}
      `;

        this.notyf = new NotyfService();
    }

    initializeComponents() {
        // Inicializar TableManager
        this.tableManager = new TableManager(this.$table);
    }

    //#region LOAD DATA
    async loadData() {

        if (this.componentType === 'Todos') {
            // Ocultar elementos con clase notTodos de toda la página
            const notTodosElements = document.querySelectorAll('.notTodos');
            notTodosElements.forEach(element => {
                element.style.display = 'none';
            });

            // También ocultar del shadow DOM si existe
            const shadowNotTodosElements = this.shadowRoot.querySelectorAll('.notTodos');
            shadowNotTodosElements.forEach(element => {
                element.style.display = 'none';
            });
        } else {
            // Mostrar elementos con clase notTodos cuando no sea 'Todos'
            const notTodosElements = document.querySelectorAll('.notTodos');
            notTodosElements.forEach(element => {
                element.style.display = '';
            });

            // También mostrar del shadow DOM si existe
            const shadowNotTodosElements = this.shadowRoot.querySelectorAll('.notTodos');
            shadowNotTodosElements.forEach(element => {
                element.style.display = '';
            });
        }

        this.$selectComponent.changeSelectMode(true);
        this.$detallesRecursoComponent.resetComponent();

        this.tableManager.emptyTableBody(); // Cambiar de (1) a (false) para forzar el reset completo

        if (!this.componentType) {
            this.componentType = 'Activos';
        }

        let mensaje = 'Cargando ' + (this.componentType === 'Todos' ? 'todos los recursos' : 'recursos ' + this.componentType) + '...';

        const row = defaultTemplate.statusTemplateRow.stringFormat({
            numeroColumnas: Array.from(this.$tableHeaders).filter(th => {
                const computedStyle = window.getComputedStyle(th);
                return computedStyle.display !== 'none';
            }).length,
            mensaje: mensaje
        });

        const template = document.createElement('template');
        template.innerHTML = row;
        this.$tableBody.appendChild(template.content.cloneNode(true));

        const response = await this.dataManager.obtenerRecursos(this.componentType);
        this.renderData(response.data.table ? response.data.table : response.data);

    }

    //#region RENDER DATA
    renderData(recursos) {

        // Limpiar tabla
        this.tableManager.emptyTableBody(); // Cambiar de (1) a (false) para forzar el reset completo

        if (recursos.length === 0) {
            this.tableManager.showStatusMessage('No hay recursos para mostrar');
            return;
        }

        recursos.forEach(recurso => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="notTodos"><button type="button" class="btn botonEspecial modalBajasBtn btn-sm" data-recurcod="${recurso.RECUR_COD}" data-recurname="${recurso.RECUR_DESC}"><img src="../assets/IMG/iconPersonaEngranaje.png" class="imgBtn imgReducida" alt="Imagen Boton"></button></td>
                <td>${recurso.INFRE_ID_ACCENTURE || ''}</td>
                <td>${recurso.RECUR_DESC || ''}</td>
                <td>${recurso.CATEG_ACC_DESC || ''}</td>
                <td>${recurso.INFRE_EXPED_IBD || ''}</td>
                <td>${recurso.CENTR_DESC || ''}</td>
                <td>${recurso.RESPONSABLE || ''}</td>
                <td>${recurso.RLS || ''}</td>
                <td>${recurso.EMPRE_DESC || ''}</td>
                <td>${recurso.BONIFICADO || ''}</td>
                <td>${this.formatDate(recurso.FECHA_ALTA)}</td>
                <td>${this.formatDate(recurso.BAJA_RECURSO)}</td>
                <td>${this.formatDate(recurso.RECUR_FEC_IBD_ALTA)}</td>
                <td>${this.formatDate(recurso.RECUR_FEC_IBD_BAJA)}</td>
                <td>${recurso.CELULA || ''}</td>
                <td>${recurso.ACTIVO || ''}</td>
                <td>${recurso.ES_RLS || ''}</td>
                <td>${recurso.ES_COMPLETO || ''}</td>
            `;
            row.setAttribute('codigoRecurso', recurso.RECUR_COD);
            row.setAttribute('nombreRecurso', recurso.RECUR_DESC);
            row.setAttribute('fechaAlta', recurso.FECHA_ALTA);
            row.setAttribute('fechaBaja', recurso.BAJA_RECURSO);
            this.$tableBody.appendChild(row);
        });

        if (this.componentType === 'Todos') {
            // Ocultar elementos con clase notTodos de toda la página
            const notTodosElements = document.querySelectorAll('.notTodos');
            notTodosElements.forEach(element => {
                element.style.display = 'none';
            });

            // También ocultar del shadow DOM si existe
            const shadowNotTodosElements = this.shadowRoot.querySelectorAll('.notTodos');
            shadowNotTodosElements.forEach(element => {
                element.style.display = 'none';
            });
        } else {
            // Mostrar elementos con clase notTodos cuando no sea 'Todos'
            const notTodosElements = document.querySelectorAll('.notTodos');
            notTodosElements.forEach(element => {
                element.style.display = '';
            });

            const modalBajasBtns = this.shadowRoot.querySelectorAll('.modalBajasBtn');
            modalBajasBtns.forEach(btn => {
                btn.addEventListener('click', this._openModalBajas.bind(this));
            });

            // También mostrar del shadow DOM si existe
            const shadowNotTodosElements = this.shadowRoot.querySelectorAll('.notTodos');
            shadowNotTodosElements.forEach(element => {
                element.style.display = '';
            });
        }

        this.tableManager.updateSelectRowCallback(this.clickRow.bind(this));

        // Actualizar la visibilidad de filas de estado
        this.tableManager.updateStatusRowVisibility();
        this.$selectComponent.changeSelectMode(false);
        this.initTippyButtons();
        this.tableManager.setToolTip();
    }

    initTippyButtons() {
        // Busca los botones dentro del shadowRoot y aplica Tippy
        const modalBajasBtn = this.shadowRoot.querySelectorAll('.modalBajasBtn');
        [...modalBajasBtn].forEach(btn => {
            tippy(btn, {
                flip: true,
                theme: 'custom-tooltip',
                content: 'Bajas',
                placement: 'auto',
                trigger: 'mouseenter',
                maxWidth: '650px',
            });
        });
    }

    //#region CLICK ROW
    clickRow(row) {
        const codigoRecurso = row.getAttribute('codigoRecurso');
        // Fechas de alta y baja
        let fechaAlta = row.getAttribute('fechaAlta');
        let fechaBaja = row.getAttribute('fechaBaja');

        // En caso de que la fecha de baja esté vacía, se le asigna un valor por defecto
        fechaBaja = fechaBaja === "" || null || "null" ? "31/12/9999" : fechaBaja;
        // Parsear las fechas a formato Date
        let fechaAltaDate = this.parseDate(fechaAlta);
        let fechaBajaDate = this.parseDate(fechaBaja);

        // Crear un Map con las fechas
        let fechas = new Map();
        fechas.set("fecha_alta", fechaAltaDate);
        fechas.set("fecha_baja", fechaBajaDate);

        this.$detallesRecursoComponent.loadDetallesRecurso(codigoRecurso, fechas, this.componentType);
    }

    formatDate(dateObj) {
        if (!dateObj) return '';
        const d = new Date(dateObj.date || dateObj);
        const day = String(d.getDate()).padStart(2, '0');
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const year = d.getFullYear();
        return `${day}/${month}/${year}`;
    }


    parseDate(dateString) {
        if (!dateString || dateString === "null") {
            return null;
        }

        // Si es formato ISO (contiene 'T' o termina en 'Z')
        if (dateString.includes('T') || dateString.endsWith('Z')) {
            let date = new Date(dateString);
            date.setHours(0, 0, 0, 0);
            return date;
        }

        // Si es formato DD/MM/YYYY
        let parts = dateString.split("/");
        if (parts.length === 3) {
            let date = new Date(parts[2] + "-" + parts[1] + "-" + parts[0]);
            date.setHours(0, 0, 0, 0);
            return date;
        }

        return null;
    }

    _openModalBajas(event) {
        const button = event.currentTarget;
        const recursoCod = button.getAttribute('data-recurcod');
        const recursoName = button.getAttribute('data-recurname');

        this.$modalBajasComponent.showModal(recursoCod, recursoName);
    }


    // #endregion
}

customElements.define('informacion-general-component', InformacionGeneral);